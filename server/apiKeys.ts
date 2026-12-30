import crypto from 'node:crypto';

export type ApiKeyScope =
  | 'chat:read'
  | 'orders:read'
  | 'refunds:approve'
  | 'traces:read'
  | 'keys:manage';

export const ALL_API_KEY_SCOPES: readonly ApiKeyScope[] = [
  'chat:read',
  'orders:read',
  'refunds:approve',
  'traces:read',
  'keys:manage',
] as const;

export interface ApiKeyMetadata {
  keyId: string;
  prefix: string;
  label: string;
  scopes: ApiKeyScope[];
  createdAt: number;
  expiresAt: number;
  revokedAt: number | null;
  lastUsedAt: number | null;
}

interface StoredApiKey extends ApiKeyMetadata {
  salt: string;
  secretHash: string;
}

export interface CreateApiKeyOptions {
  label: string;
  scopes: ApiKeyScope[];
  ttlMs?: number;
  prefix?: string;
}

export interface VerifyApiKeyResult {
  ok: boolean;
  reason?:
    | 'missing'
    | 'invalid_format'
    | 'not_found'
    | 'revoked'
    | 'expired'
    | 'invalid_secret'
    | 'missing_scope';
  record?: ApiKeyMetadata;
}

const DEFAULT_PREFIX = 'rj_live_';
const DEFAULT_TTL_MS = 1000 * 60 * 60 * 24 * 30; // 30 days
const MAX_TTL_MS = 1000 * 60 * 60 * 24 * 365; // 1 year
const SCRYPT_KEYLEN = 64;
const PREFIX_REGEX = /^[a-z]{2,8}_[a-z]{2,8}_$/;
const KEY_ID_REGEX = /^[a-f0-9]{12}$/;

// In-memory store holding hashed secrets only (never plaintext API keys).
const apiKeyStore = new Map<string, StoredApiKey>();

function hashSecret(secret: string, salt: string): string {
  return crypto.scryptSync(secret, salt, SCRYPT_KEYLEN).toString('hex');
}

function toMetadata(record: StoredApiKey): ApiKeyMetadata {
  return {
    keyId: record.keyId,
    prefix: record.prefix,
    label: record.label,
    scopes: [...record.scopes],
    createdAt: record.createdAt,
    expiresAt: record.expiresAt,
    revokedAt: record.revokedAt,
    lastUsedAt: record.lastUsedAt,
  };
}

function normalizeScopes(rawScopes: unknown): ApiKeyScope[] {
  if (!Array.isArray(rawScopes)) return [];
  const allowed = new Set<string>(ALL_API_KEY_SCOPES);
  const unique = new Set<ApiKeyScope>();
  for (const item of rawScopes) {
    if (typeof item === 'string' && allowed.has(item)) {
      unique.add(item as ApiKeyScope);
    }
  }
  return Array.from(unique);
}

/**
 * Generates a scoped, expiring server-to-server API key.
 * Plaintext `rawKey` is returned exactly once and never persisted or logged.
 */
export function createApiKey(options: CreateApiKeyOptions): {
  rawKey: string;
  record: ApiKeyMetadata;
} {
  const label = options.label.trim().slice(0, 64);
  if (!label) {
    throw new Error('API key label is required.');
  }

  const scopes = normalizeScopes(options.scopes);
  if (scopes.length === 0) {
    throw new Error('At least one valid API key scope is required.');
  }

  const prefix = options.prefix ?? DEFAULT_PREFIX;
  if (!PREFIX_REGEX.test(prefix) || prefix.startsWith('gsk_')) {
    throw new Error('Invalid API key prefix.');
  }

  const rawTtl = options.ttlMs ?? DEFAULT_TTL_MS;
  const ttlMs = Math.max(1000, Math.min(rawTtl, MAX_TTL_MS));
  const now = Date.now();

  const keyId = crypto.randomBytes(6).toString('hex');
  const secret = crypto.randomBytes(32).toString('base64url');
  const salt = crypto.randomBytes(16).toString('hex');
  const secretHash = hashSecret(secret, salt);

  const stored: StoredApiKey = {
    keyId,
    prefix,
    label,
    scopes,
    createdAt: now,
    expiresAt: now + ttlMs,
    revokedAt: null,
    lastUsedAt: null,
    salt,
    secretHash,
  };

  apiKeyStore.set(keyId, stored);
  return {
    rawKey: `${prefix}${keyId}.${secret}`,
    record: toMetadata(stored),
  };
}

function parseRawApiKey(
  rawKey: string
): { prefix: string; keyId: string; secret: string } | null {
  const trimmed = rawKey.trim();
  const dotIdx = trimmed.indexOf('.');
  if (dotIdx <= 0 || dotIdx === trimmed.length - 1) return null;

  const head = trimmed.slice(0, dotIdx);
  const secret = trimmed.slice(dotIdx + 1);
  if (secret.length < 24 || secret.length > 128) return null;

  const lastUnderscore = head.lastIndexOf('_');
  if (lastUnderscore <= 0) return null;

  const prefix = head.slice(0, lastUnderscore + 1);
  const keyId = head.slice(lastUnderscore + 1);
  if (!PREFIX_REGEX.test(prefix) || !KEY_ID_REGEX.test(keyId)) return null;

  return { prefix, keyId, secret };
}

/**
 * Verifies a server-to-server API key using constant-time scrypt hash comparison,
 * enforcing prefix match, expiration, revocation status, and optional scope.
 */
export function verifyApiKey(
  rawKey: string | undefined,
  requiredScope?: ApiKeyScope
): VerifyApiKeyResult {
  if (!rawKey || !rawKey.trim()) {
    return { ok: false, reason: 'missing' };
  }

  const parsed = parseRawApiKey(rawKey);
  if (!parsed) {
    return { ok: false, reason: 'invalid_format' };
  }

  const record = apiKeyStore.get(parsed.keyId);
  if (!record || record.prefix !== parsed.prefix) {
    return { ok: false, reason: 'not_found' };
  }

  if (record.revokedAt !== null) {
    return { ok: false, reason: 'revoked' };
  }

  const now = Date.now();
  if (now > record.expiresAt) {
    return { ok: false, reason: 'expired' };
  }

  const candidateHash = Buffer.from(hashSecret(parsed.secret, record.salt), 'hex');
  const storedHash = Buffer.from(record.secretHash, 'hex');
  if (
    candidateHash.length !== storedHash.length ||
    !crypto.timingSafeEqual(candidateHash, storedHash)
  ) {
    return { ok: false, reason: 'invalid_secret' };
  }

  if (requiredScope && !record.scopes.includes(requiredScope)) {
    return { ok: false, reason: 'missing_scope' };
  }

  record.lastUsedAt = now;
  return { ok: true, record: toMetadata(record) };
}

export function revokeApiKey(keyId: string): boolean {
  const record = apiKeyStore.get(keyId);
  if (!record) return false;
  if (record.revokedAt === null) {
    record.revokedAt = Date.now();
  }
  return true;
}

export function listApiKeys(): ApiKeyMetadata[] {
  return Array.from(apiKeyStore.values())
    .map(toMetadata)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function resetApiKeysForTest(): void {
  apiKeyStore.clear();
}

export function isValidScopeList(rawScopes: unknown): rawScopes is ApiKeyScope[] {
  return Array.isArray(rawScopes) && normalizeScopes(rawScopes).length === rawScopes.length && rawScopes.length > 0;
}

// Reusable short-lived HMAC-SHA256 signing & verification helpers
export interface SignedEnvelope<T> {
  payload: T;
  iat: number;
  exp: number;
  jti: string;
}

export function signHmacEnvelope<T>(
  payload: T,
  secret: string,
  ttlMs: number,
  jti?: string
): { token: string; envelope: SignedEnvelope<T> } {
  const now = Date.now();
  const envelope: SignedEnvelope<T> = {
    payload,
    iat: now,
    exp: now + Math.max(1000, ttlMs),
    jti: jti ?? `jti_${crypto.randomBytes(12).toString('hex')}`,
  };
  const bodyB64 = Buffer.from(JSON.stringify(envelope), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', secret)
    .update(bodyB64)
    .digest('base64url');
  return {
    token: `${bodyB64}.${sig}`,
    envelope,
  };
}

export function verifyHmacEnvelope<T>(
  token: string,
  secret: string,
  isRevoked?: (jti: string) => boolean
): SignedEnvelope<T> | null {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0 || dotIdx === token.length - 1) return null;

  const bodyB64 = token.slice(0, dotIdx);
  const providedSig = token.slice(dotIdx + 1);
  const expectedSig = crypto
    .createHmac('sha256', secret)
    .update(bodyB64)
    .digest('base64url');

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(bodyB64, 'base64url').toString('utf8')
    ) as SignedEnvelope<T>;
    if (
      !parsed ||
      typeof parsed.jti !== 'string' ||
      typeof parsed.exp !== 'number' ||
      typeof parsed.iat !== 'number'
    ) {
      return null;
    }
    if (Date.now() > parsed.exp) return null;
    if (isRevoked && isRevoked(parsed.jti)) return null;
    return parsed;
  } catch {
    return null;
  }
}
