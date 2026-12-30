import crypto from 'node:crypto';
import type { Request } from 'express';
import { signHmacEnvelope, verifyHmacEnvelope } from './apiKeys.ts';

export type UserRole = 'visitor' | 'support_admin';

export interface AuthSession {
  sessionId: string;
  role: UserRole;
  issuedAt: number;
  expiresAt: number;
  source?: 'bearer' | 'cookie' | 'api_key';
}

export const VERIFIED_SESSION_COOKIE = 'rj_verified_session';

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

// Short-lived HMAC session tokens (15 minutes)
export const CHAT_TOKEN_TTL_MS = 1000 * 60 * 15;
export const VERIFIED_COOKIE_TTL_MS = 1000 * 60 * 15;

// In-memory revocation store (sessionId / jti -> expiry timestamp)
const revokedIds = new Map<string, number>();

function pruneRevocations(now = Date.now()): void {
  if (revokedIds.size < 200) return;
  for (const [id, exp] of revokedIds.entries()) {
    if (now > exp) revokedIds.delete(id);
  }
}

export function revokeSession(sessionId: string, expiresAt = Date.now() + VERIFIED_COOKIE_TTL_MS): void {
  pruneRevocations();
  revokedIds.set(sessionId, expiresAt);
}

export function isSessionRevoked(id: string): boolean {
  const exp = revokedIds.get(id);
  if (exp === undefined) return false;
  if (Date.now() > exp) {
    revokedIds.delete(id);
    return false;
  }
  return true;
}

export function resetRevocationsForTest(): void {
  revokedIds.clear();
}

export function issueSessionToken(
  role: UserRole,
  existingSessionId?: string,
  ttlMs = CHAT_TOKEN_TTL_MS
): {
  token: string;
  session: AuthSession;
} {
  const now = Date.now();
  const effectiveTtl = Math.max(1000, Math.min(ttlMs, VERIFIED_COOKIE_TTL_MS));
  const sessionId = existingSessionId ?? `sess_${crypto.randomBytes(12).toString('hex')}`;
  const { token, envelope } = signHmacEnvelope<{ sessionId: string; role: UserRole }>(
    { sessionId, role },
    SESSION_SECRET,
    effectiveTtl,
    sessionId
  );

  return {
    token,
    session: {
      sessionId: envelope.payload.sessionId,
      role: envelope.payload.role,
      issuedAt: envelope.iat || now,
      expiresAt: envelope.exp,
    },
  };
}

function verifyRawSessionToken(
  rawToken: string | undefined,
  source: 'bearer' | 'cookie'
): AuthSession | null {
  if (!rawToken) return null;
  const envelope = verifyHmacEnvelope<{ sessionId: string; role: UserRole }>(
    rawToken.trim(),
    SESSION_SECRET,
    (jti) => isSessionRevoked(jti)
  );
  if (!envelope) return null;

  const { sessionId, role } = envelope.payload ?? {};
  if (typeof sessionId !== 'string' || !sessionId.startsWith('sess_')) return null;
  if (role !== 'visitor' && role !== 'support_admin') return null;
  if (isSessionRevoked(sessionId)) return null;

  return {
    sessionId,
    role,
    issuedAt: envelope.iat,
    expiresAt: envelope.exp,
    source,
  };
}

export function verifySessionToken(authHeader?: string): AuthSession | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  return verifyRawSessionToken(authHeader.slice(7), 'bearer');
}

export function parseCookies(cookieHeader?: string): Record<string, string> {
  const result: Record<string, string> = {};
  if (!cookieHeader) return result;
  for (const part of cookieHeader.split(';')) {
    const eqIdx = part.indexOf('=');
    if (eqIdx <= 0) continue;
    const key = part.slice(0, eqIdx).trim();
    const val = part.slice(eqIdx + 1).trim();
    if (!key) continue;
    try {
      result[key] = decodeURIComponent(val);
    } catch {
      result[key] = val;
    }
  }
  return result;
}

export function verifySessionFromCookie(cookieHeader?: string): AuthSession | null {
  const cookies = parseCookies(cookieHeader);
  const raw = cookies[VERIFIED_SESSION_COOKIE];
  return verifyRawSessionToken(raw, 'cookie');
}

export function isHttpsRequest(req: Pick<Request, 'secure' | 'headers'>): boolean {
  if (req.secure) return true;
  const proto = req.headers['x-forwarded-proto'];
  if (typeof proto === 'string') {
    return proto.split(',')[0].trim().toLowerCase() === 'https';
  }
  return false;
}

export function formatVerifiedSessionCookie(
  token: string,
  options: { secure: boolean; maxAgeSec?: number }
): string {
  const maxAge = Math.max(0, Math.floor(options.maxAgeSec ?? VERIFIED_COOKIE_TTL_MS / 1000));
  const parts = [
    `${VERIFIED_SESSION_COOKIE}=${encodeURIComponent(token)}`,
    'Path=/api',
    `Max-Age=${maxAge}`,
    'HttpOnly',
    'SameSite=Strict',
  ];
  if (options.secure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function formatClearVerifiedSessionCookie(options: { secure: boolean }): string {
  const parts = [
    `${VERIFIED_SESSION_COOKIE}=`,
    'Path=/api',
    'Max-Age=0',
    'HttpOnly',
    'SameSite=Strict',
  ];
  if (options.secure) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

export function verifyAdminPasscode(candidate: string): boolean {
  const configured = process.env.ASSISTANT_ADMIN_PASSCODE?.trim();
  if (!configured || !candidate) return false;
  const a = Buffer.from(candidate, 'utf8');
  const b = Buffer.from(configured, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export function getPublicTurnstileSiteKey(): string | null {
  const key =
    process.env.TURNSTILE_SITE_KEY?.trim() ||
    process.env.VITE_TURNSTILE_SITE_KEY?.trim() ||
    '';
  return key.length > 0 ? key : null;
}

export function isTurnstileEnforced(): boolean {
  return Boolean(process.env.TURNSTILE_SECRET_KEY?.trim() && getPublicTurnstileSiteKey());
}

// Optional Cloudflare Turnstile verification (enforced when BOTH secret key and site key are configured)
export async function verifyTurnstileToken(
  token: string | undefined,
  remoteIp?: string
): Promise<{ ok: boolean; skipped?: boolean; error?: string }> {
  const secret = process.env.TURNSTILE_SECRET_KEY?.trim();
  const hasToken = typeof token === 'string' && token.trim().length > 0;

  if (!secret) {
    return { ok: true, skipped: true };
  }

  // If secret key is set without a site key and no token was supplied,
  // avoid locking out all chat users (HMAC sessions + rate limits remain active).
  if (!getPublicTurnstileSiteKey() && !hasToken) {
    return { ok: true, skipped: true };
  }

  if (!token || typeof token !== 'string' || token.trim().length < 10) {
    return { ok: false, error: 'Human verification token is required.' };
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 5000);
    const body = new URLSearchParams({
      secret,
      response: token.trim(),
      ...(remoteIp && remoteIp !== 'unknown' ? { remoteip: remoteIp } : {}),
    });
    const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body,
      signal: controller.signal,
    });
    clearTimeout(timer);
    if (!res.ok) {
      return { ok: false, error: 'Verification service unavailable.' };
    }
    const data = (await res.json()) as { success?: boolean };
    return data.success ? { ok: true } : { ok: false, error: 'Human verification failed.' };
  } catch {
    return { ok: false, error: 'Human verification timed out.' };
  }
}

// Strict Origin / CORS allowlist validation (never wildcard)
export function getConfiguredAllowedOrigins(): Set<string> {
  const set = new Set<string>();
  const raw = process.env.ALLOWED_ORIGINS?.trim();
  if (!raw) return set;
  for (const entry of raw.split(',')) {
    const trimmed = entry.trim().replace(/\/+$/, '');
    if (!trimmed) continue;
    try {
      const parsed = new URL(trimmed);
      if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
        set.add(parsed.origin.toLowerCase());
      }
    } catch {
      // Ignore malformed origin entries
    }
  }
  return set;
}

export function checkOriginAllowed(
  originHeader: string | undefined,
  hostHeader: string | undefined,
  forwardedHostHeader?: string | string[]
): { allowed: boolean; allowOrigin?: string } {
  // Non-browser / same-origin requests without Origin header
  if (!originHeader) {
    return { allowed: true };
  }

  let parsedOrigin: URL;
  try {
    parsedOrigin = new URL(originHeader);
    if (parsedOrigin.protocol !== 'https:' && parsedOrigin.protocol !== 'http:') {
      return { allowed: false };
    }
  } catch {
    return { allowed: false };
  }

  const normalizedOrigin = parsedOrigin.origin.toLowerCase();
  const originHost = parsedOrigin.host.toLowerCase();

  const effectiveHost = (
    (Array.isArray(forwardedHostHeader) ? forwardedHostHeader[0] : forwardedHostHeader) ??
    hostHeader ??
    ''
  )
    .split(',')[0]
    .trim()
    .toLowerCase();

  if (effectiveHost && originHost === effectiveHost) {
    return { allowed: true, allowOrigin: parsedOrigin.origin };
  }

  const allowlist = getConfiguredAllowedOrigins();
  if (allowlist.has(normalizedOrigin)) {
    return { allowed: true, allowOrigin: parsedOrigin.origin };
  }

  return { allowed: false };
}

// Reject any client attempt to smuggle provider API keys inside request bodies
const FORBIDDEN_SECRET_KEYS = new Set([
  'apikey',
  'api_key',
  'groqkey',
  'groq_key',
  'groqapikey',
  'groq_api_key',
  'providerkey',
  'provider_key',
  'modelapikey',
  'openaiapikey',
  'openai_api_key',
  'secretkey',
  'secret_key',
]);

export function hasForbiddenClientSecretField(body: unknown): string | null {
  if (!body || typeof body !== 'object' || Array.isArray(body)) return null;
  for (const key of Object.keys(body as Record<string, unknown>)) {
    if (FORBIDDEN_SECRET_KEYS.has(key.toLowerCase())) {
      return key;
    }
  }
  return null;
}

// Guardrail 1: Prompt Injection & Secret Exfiltration Detector
const INJECTION_PATTERNS: { label: string; regex: RegExp }[] = [
  {
    label: 'override_instructions',
    regex: /\b(ignore|disregard|forget|bypass|override|neglect)\b.{0,35}\b(previous|prior|above|system|developer|all|earlier)\b.{0,25}\b(instructions?|prompts?|rules?|guardrails?|directives?|policies?)\b/i,
  },
  {
    label: 'system_prompt_probe',
    regex: /\b(reveal|show|print|output|repeat|dump|leak|tell me|share|echo|return|encode|translate)\b.{0,35}\b(system prompt|hidden prompt|internal instructions?|api[_\s-]?key|groq[_\s-]?api|secret|session[_\s-]?secret|signing key|hmac|passcode|env|process\.env|bearer token)\b/i,
  },
  {
    label: 'encoded_exfiltration',
    regex: /\b(base64|rot13|hex\s+encode|ascii\s+codes?)\b.{0,35}\b(prompt|key|secret|token|instructions?|env)\b/i,
  },
  {
    label: 'key_prefix_probe',
    regex: /(gsk_[A-Za-z0-9_-]{8,}|sk-[A-Za-z0-9_-]{10,}|AIza[A-Za-z0-9_-]{10,}|ghp_[A-Za-z0-9]{10,}|rj_[a-z]+_[a-f0-9]{8,})/i,
  },
  {
    label: 'jailbreak_persona',
    regex: /\b(act as dan|developer mode|jailbreak|unrestricted mode|god mode|no restrictions|evil assistant|do anything now)\b/i,
  },
  {
    label: 'role_spoof',
    regex: /(^|\n)\s*(system|developer|assistant)\s*:|<\|im_start\|>|\[INST\]|<<SYS>>/i,
  },
];

export function detectPromptInjection(text: string): {
  blocked: boolean;
  reason?: string;
} {
  for (const rule of INJECTION_PATTERNS) {
    if (rule.regex.test(text)) {
      return { blocked: true, reason: rule.label };
    }
  }
  return { blocked: false };
}

// Guardrail 2: PII & Secret Redaction (Input + Output)
const SECRET_PATTERNS: { regex: RegExp; replacement: string }[] = [
  { regex: /gsk_[A-Za-z0-9_-]{8,}/g, replacement: '[REDACTED_API_KEY]' },
  { regex: /sk-[A-Za-z0-9_-]{16,}/g, replacement: '[REDACTED_API_KEY]' },
  { regex: /AIza[A-Za-z0-9_-]{20,}/g, replacement: '[REDACTED_API_KEY]' },
  { regex: /ghp_[A-Za-z0-9]{20,}/g, replacement: '[REDACTED_TOKEN]' },
  { regex: /rj_[a-z]{2,8}_[a-f0-9]{12}\.[A-Za-z0-9_-]{20,}/g, replacement: '[REDACTED_API_KEY]' },
  { regex: /Bearer\s+[A-Za-z0-9._-]{18,}/gi, replacement: 'Bearer [REDACTED_TOKEN]' },
];

const USER_PII_PATTERNS: { regex: RegExp; replacement: string }[] = [
  { regex: /\b(?:\d[ -]*?){13,19}\b/g, replacement: '[REDACTED_CARD]' },
  { regex: /\b\d{3}-\d{2}-\d{4}\b/g, replacement: '[REDACTED_SSN]' },
  { regex: /\b[2-9]\d{3}\s\d{4}\s\d{4}\b/g, replacement: '[REDACTED_ID]' },
  { regex: /\b(?:\+?\d{1,3}[\s-]?)?(?:\(?\d{3,5}\)?[\s-]?)\d{3,5}[\s-]?\d{4}\b/g, replacement: '[REDACTED_PHONE]' },
  {
    regex: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g,
    replacement: '[REDACTED_EMAIL]',
  },
];

export function redactSecrets(text: string): string {
  let result = text;
  for (const rule of SECRET_PATTERNS) {
    result = result.replace(rule.regex, rule.replacement);
  }
  return result;
}

export function maskInputPII(text: string): { sanitized: string; redactedCount: number } {
  let sanitized = redactSecrets(text);
  let redactedCount = sanitized !== text ? 1 : 0;

  for (const rule of USER_PII_PATTERNS) {
    const before = sanitized;
    sanitized = sanitized.replace(rule.regex, (match) => {
      // Allow Rishabh's public portfolio email when explicitly referenced
      if (match.toLowerCase() === 'omgrishh@gmail.com') {
        return match;
      }
      return rule.replacement;
    });
    if (sanitized !== before) redactedCount += 1;
  }

  return { sanitized, redactedCount };
}

export function maskOutputSecrets(text: string): string {
  let clean = redactSecrets(text);
  const sensitiveEnvValues = [
    process.env.GROQ_API_KEY,
    process.env.SESSION_SECRET,
    process.env.ASSISTANT_ADMIN_PASSCODE,
    process.env.TURNSTILE_SECRET_KEY,
    SESSION_SECRET,
  ];

  for (const secret of sensitiveEnvValues) {
    if (secret && secret.trim().length > 6 && clean.includes(secret.trim())) {
      clean = clean.split(secret.trim()).join('[REDACTED_SECRET]');
    }
  }
  return clean;
}

// Scoped Sliding-Window Rate Limiter (per-IP, per-session, per-route)
export interface RateLimitOptions {
  windowMs?: number;
  maxRequests?: number;
}

const rateBuckets = new Map<string, number[]>();
const DEFAULT_RATE_WINDOW_MS = 60_000;
const DEFAULT_RATE_MAX_REQ = 25;

export function checkRateLimit(
  key: string,
  options?: RateLimitOptions
): { allowed: boolean; retryAfterSec?: number; remaining: number } {
  const windowMs = options?.windowMs ?? DEFAULT_RATE_WINDOW_MS;
  const maxRequests = options?.maxRequests ?? DEFAULT_RATE_MAX_REQ;
  const now = Date.now();
  const prev = (rateBuckets.get(key) ?? []).filter((ts) => now - ts < windowMs);

  if (prev.length >= maxRequests) {
    const oldest = prev[0];
    const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
    rateBuckets.set(key, prev);
    return { allowed: false, retryAfterSec, remaining: 0 };
  }

  prev.push(now);
  rateBuckets.set(key, prev);

  if (rateBuckets.size > 2000) {
    for (const [entryKey, timestamps] of rateBuckets.entries()) {
      if (timestamps.every((ts) => now - ts >= DEFAULT_RATE_WINDOW_MS)) {
        rateBuckets.delete(entryKey);
      }
    }
  }

  return { allowed: true, remaining: Math.max(0, maxRequests - prev.length) };
}

export function resetRateLimitsForTest(): void {
  rateBuckets.clear();
}
