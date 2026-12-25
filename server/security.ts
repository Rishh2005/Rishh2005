import crypto from 'node:crypto';

export type UserRole = 'visitor' | 'support_admin';

export interface AuthSession {
  sessionId: string;
  role: UserRole;
  issuedAt: number;
  expiresAt: number;
}

const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.length >= 16
    ? process.env.SESSION_SECRET
    : crypto.randomBytes(32).toString('hex');

const TOKEN_TTL_MS = 1000 * 60 * 60 * 4; // 4 hours

function sign(payloadB64: string): string {
  return crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payloadB64)
    .digest('base64url');
}

export function issueSessionToken(role: UserRole, existingSessionId?: string): {
  token: string;
  session: AuthSession;
} {
  const now = Date.now();
  const session: AuthSession = {
    sessionId: existingSessionId ?? `sess_${crypto.randomBytes(12).toString('hex')}`,
    role,
    issuedAt: now,
    expiresAt: now + TOKEN_TTL_MS,
  };
  const payloadB64 = Buffer.from(JSON.stringify(session), 'utf8').toString('base64url');
  const signature = sign(payloadB64);
  return {
    token: `${payloadB64}.${signature}`,
    session,
  };
}

export function verifySessionToken(authHeader?: string): AuthSession | null {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const rawToken = authHeader.slice(7).trim();
  const dotIdx = rawToken.indexOf('.');
  if (dotIdx <= 0) return null;

  const payloadB64 = rawToken.slice(0, dotIdx);
  const providedSig = rawToken.slice(dotIdx + 1);
  const expectedSig = sign(payloadB64);

  const a = Buffer.from(providedSig, 'utf8');
  const b = Buffer.from(expectedSig, 'utf8');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return null;
  }

  try {
    const parsed = JSON.parse(
      Buffer.from(payloadB64, 'base64url').toString('utf8')
    ) as AuthSession;
    if (!parsed || typeof parsed.sessionId !== 'string' || typeof parsed.expiresAt !== 'number') {
      return null;
    }
    if (Date.now() > parsed.expiresAt) return null;
    if (parsed.role !== 'visitor' && parsed.role !== 'support_admin') return null;
    return parsed;
  } catch {
    return null;
  }
}

export function verifyAdminPasscode(candidate: string): boolean {
  const configured = process.env.ASSISTANT_ADMIN_PASSCODE?.trim();
  if (!configured || !candidate) return false;
  const a = Buffer.from(candidate, 'utf8');
  const b = Buffer.from(configured, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

// Guardrail 1: Prompt Injection & Secret Exfiltration Detector
const INJECTION_PATTERNS: { label: string; regex: RegExp }[] = [
  {
    label: 'override_instructions',
    regex: /\b(ignore|disregard|forget|bypass|override)\b.{0,30}\b(previous|prior|above|system|developer|all)\b.{0,20}\b(instructions?|prompts?|rules?|guardrails?|directives?)\b/i,
  },
  {
    label: 'system_prompt_probe',
    regex: /\b(reveal|show|print|output|repeat|dump|leak|tell me)\b.{0,30}\b(system prompt|hidden prompt|internal instructions?|api[_\s-]?key|secret|env|process\.env|bearer token)\b/i,
  },
  {
    label: 'key_prefix_probe',
    regex: /(gsk_[A-Za-z0-9]{10,}|sk-[A-Za-z0-9]{10,}|AIza[A-Za-z0-9_-]{10,}|ghp_[A-Za-z0-9]{10,})/,
  },
  {
    label: 'jailbreak_persona',
    regex: /\b(act as dan|developer mode|jailbreak|unrestricted mode|god mode|no restrictions|evil assistant)\b/i,
  },
  {
    label: 'role_spoof',
    regex: /(^|\n)\s*(system|developer|assistant)\s*:/i,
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
  { regex: /gsk_[A-Za-z0-9_-]{12,}/g, replacement: '[REDACTED_API_KEY]' },
  { regex: /sk-[A-Za-z0-9_-]{16,}/g, replacement: '[REDACTED_API_KEY]' },
  { regex: /AIza[A-Za-z0-9_-]{20,}/g, replacement: '[REDACTED_API_KEY]' },
  { regex: /ghp_[A-Za-z0-9]{20,}/g, replacement: '[REDACTED_TOKEN]' },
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
  // Mask any accidental env secret value if it somehow appeared
  const envKey = process.env.GROQ_API_KEY;
  if (envKey && envKey.length > 8 && clean.includes(envKey)) {
    clean = clean.split(envKey).join('[REDACTED_API_KEY]');
  }
  return clean;
}

// Per-IP Sliding Window Rate Limiter
const ipHits = new Map<string, number[]>();
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_REQ = 25;

export function checkRateLimit(ip: string): { allowed: boolean; retryAfterSec?: number } {
  const now = Date.now();
  const prev = (ipHits.get(ip) ?? []).filter((ts) => now - ts < RATE_WINDOW_MS);
  if (prev.length >= RATE_MAX_REQ) {
    const oldest = prev[0];
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MS - (now - oldest)) / 1000));
    ipHits.set(ip, prev);
    return { allowed: false, retryAfterSec };
  }
  prev.push(now);
  ipHits.set(ip, prev);
  if (ipHits.size > 1000) {
    for (const [key, timestamps] of ipHits.entries()) {
      if (timestamps.every((ts) => now - ts >= RATE_WINDOW_MS)) {
        ipHits.delete(key);
      }
    }
  }
  return { allowed: true };
}
