import express, { type NextFunction, type Request, type Response } from 'express';
import {
  ALL_API_KEY_SCOPES,
  createApiKey,
  isValidScopeList,
  listApiKeys,
  revokeApiKey,
  verifyApiKey,
  type ApiKeyScope,
} from './apiKeys.ts';
import { processChatMessage, type ChatTurn } from './chatEngine.ts';
import { getLiveStats } from './liveStats.ts';
import { getRecentTraces } from './observability.ts';
import { getCacheSize } from './router.ts';
import {
  CHAT_TOKEN_TTL_MS,
  checkOriginAllowed,
  checkRateLimit,
  formatClearVerifiedSessionCookie,
  formatVerifiedSessionCookie,
  getPublicTurnstileSiteKey,
  hasForbiddenClientSecretField,
  isHttpsRequest,
  issueSessionToken,
  isTurnstileEnforced,
  revokeSession,
  VERIFIED_COOKIE_TTL_MS,
  verifyAdminPasscode,
  verifySessionFromCookie,
  verifySessionToken,
  verifyTurnstileToken,
  type AuthSession,
} from './security.ts';
import { assertStartupSecretsConfigured } from './startupCheck.ts';
import { lookupOrderTool, MCP_TOOLS, resolveRefundApproval } from './tools.ts';

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress ?? 'unknown';
}

function rejectRateLimit(
  res: Response,
  retryAfterSec = 60,
  message = 'Too many requests. Please wait a moment.'
): void {
  res.setHeader('Retry-After', String(retryAfterSec));
  res.status(429).json({ error: message });
}

function verifyCookieCsrf(req: Request): boolean {
  const customHeader = req.headers['x-requested-with'];
  if (customHeader === 'portfolio-assistant') return true;

  const origin = req.headers.origin;
  if (origin) {
    return checkOriginAllowed(origin, req.headers.host, req.headers['x-forwarded-host']).allowed;
  }
  return false;
}

type PrivilegedAuthResult =
  | { ok: true; session: AuthSession; authType: 'cookie' | 'api_key' }
  | { ok: false; status: 401 | 403; error: string };

/**
 * Authorizes privileged endpoints (order lookups, traces, refund approvals, API key admin)
 * using either:
 *   1. An explicit server-to-server X-API-Key with the required scope, OR
 *   2. An HttpOnly SameSite=Strict verified support_admin cookie session.
 */
function authorizePrivilegedRequest(
  req: Request,
  requiredScope: ApiKeyScope,
  requireCsrfForCookieMutation = false
): PrivilegedAuthResult {
  const rawApiKey = req.headers['x-api-key'];
  if (typeof rawApiKey === 'string' && rawApiKey.trim().length > 0) {
    const check = verifyApiKey(rawApiKey, requiredScope);
    if (!check.ok || !check.record) {
      if (check.reason === 'missing_scope') {
        return {
          ok: false,
          status: 403,
          error: `API key missing required scope "${requiredScope}".`,
        };
      }
      return { ok: false, status: 401, error: 'Invalid, expired, or revoked API key.' };
    }
    const now = Date.now();
    return {
      ok: true,
      authType: 'api_key',
      session: {
        sessionId: `key_${check.record.keyId}`,
        role: 'support_admin',
        issuedAt: now,
        expiresAt: check.record.expiresAt,
        source: 'api_key',
      },
    };
  }

  const cookieSession = verifySessionFromCookie(req.headers.cookie);
  if (cookieSession) {
    if (cookieSession.role !== 'support_admin') {
      return { ok: false, status: 403, error: 'Verified support session required.' };
    }
    if (requireCsrfForCookieMutation && !verifyCookieCsrf(req)) {
      return { ok: false, status: 403, error: 'Missing required CSRF confirmation header.' };
    }
    return { ok: true, authType: 'cookie', session: cookieSession };
  }

  // Explicitly deny plain visitor Bearer tokens attempting privileged operations
  const bearerSession = verifySessionToken(req.headers.authorization);
  if (bearerSession) {
    return {
      ok: false,
      status: 403,
      error: 'Verified HttpOnly support session required for this action.',
    };
  }

  return { ok: false, status: 401, error: 'Authentication required.' };
}

export function createApiApp(options?: { strictMissingKey?: boolean }): express.Express {
  // Always abort if any gsk_ key pattern appears in client/public/dist files.
  // In serverless deployments without STRICT_GROQ_KEY=true, warn loudly and serve grounded fallback.
  assertStartupSecretsConfigured({
    strictMissingKey:
      options?.strictMissingKey ??
      ((process.env.NODE_ENV === 'production' && !process.env.VERCEL) ||
        process.env.STRICT_GROQ_KEY === 'true'),
  });

  if (process.env.TURNSTILE_SECRET_KEY?.trim() && !getPublicTurnstileSiteKey()) {
    console.warn(
      '[SECURITY WARN] TURNSTILE_SECRET_KEY is set without TURNSTILE_SITE_KEY / VITE_TURNSTILE_SITE_KEY. ' +
        'Turnstile widget verification is paused so chat remains usable; HMAC sessions and rate limiting remain active.'
    );
  }

  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Security response headers (keep iframe compatibility in AI Studio preview)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'no-referrer');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  // Strict Origin / CORS enforcement on all /api/* endpoints (never wildcard)
  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    const origin = req.headers.origin;
    const check = checkOriginAllowed(origin, req.headers.host, req.headers['x-forwarded-host']);

    if (!check.allowed) {
      res.status(403).json({ error: 'Origin not allowed.' });
      return;
    }

    if (check.allowOrigin) {
      res.setHeader('Access-Control-Allow-Origin', check.allowOrigin);
      res.setHeader('Vary', 'Origin');
      res.setHeader('Access-Control-Allow-Credentials', 'true');
      res.setHeader(
        'Access-Control-Allow-Headers',
        'Content-Type, Authorization, X-Requested-With, X-API-Key'
      );
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, DELETE, OPTIONS');
    }

    if (req.method === 'OPTIONS') {
      res.status(204).end();
      return;
    }

    next();
  });

  // Tight payload limits
  const chatJsonParser = express.json({ limit: '8kb', strict: true });
  const defaultJsonParser = express.json({ limit: '16kb', strict: true });

  app.use('/api/chat', chatJsonParser);
  app.use('/api/admin', defaultJsonParser);
  app.use('/api', defaultJsonParser);

  // Return clean JSON errors for oversized or malformed payloads (never leak stack traces)
  app.use(
    (
      err: Error & { type?: string; status?: number },
      _req: Request,
      res: Response,
      next: NextFunction
    ) => {
      if (err && err.type === 'entity.too.large') {
        res.status(413).json({ error: 'Request payload is too large.' });
        return;
      }
      if (err && err instanceof SyntaxError && err.status === 400) {
        res.status(400).json({ error: 'Malformed JSON payload.' });
        return;
      }
      next(err);
    }
  );

  // Live synced GitHub + LeetCode stats (cached 5m server-side, zero user-supplied URLs)
  app.get('/api/stats/live', async (req: Request, res: Response) => {
    const rate = checkRateLimit(`stats:ip:${getClientIp(req)}`, {
      maxRequests: 30,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      rejectRateLimit(res, rate.retryAfterSec);
      return;
    }

    try {
      const force = req.query.refresh === '1';
      const stats = await getLiveStats(force);
      res.setHeader('Cache-Control', 'public, max-age=120');
      res.json(stats);
    } catch {
      res.status(502).json({ error: 'Unable to fetch live stats right now.' });
    }
  });

  // Public MCP manifest (never exposes secrets, keys, or key metadata)
  app.get('/api/chat/tools', (_req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    res.json({
      tools: MCP_TOOLS,
      cacheEntries: getCacheSize(),
      groqConfigured: Boolean(process.env.GROQ_API_KEY?.trim()),
      adminUnlockAvailable: Boolean(process.env.ASSISTANT_ADMIN_PASSCODE?.trim()),
      turnstileRequired: isTurnstileEnforced(),
      turnstileSiteKey: isTurnstileEnforced() ? getPublicTurnstileSiteKey() : null,
      tokenTtlSec: Math.floor(CHAT_TOKEN_TTL_MS / 1000),
    });
  });

  // Current session status check (reads verified HttpOnly cookie; never exposes secret tokens)
  app.get('/api/chat/session/status', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const cookieSession = verifySessionFromCookie(req.headers.cookie);
    if (cookieSession && cookieSession.role === 'support_admin') {
      res.json({
        role: 'support_admin',
        verifiedCookie: true,
        expiresAt: cookieSession.expiresAt,
      });
      return;
    }
    res.json({ role: 'visitor', verifiedCookie: false });
  });

  // Issue short-lived HMAC visitor token OR HttpOnly SameSite=Strict verified support cookie
  app.post('/api/chat/session', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const ip = getClientIp(req);

    const secretField = hasForbiddenClientSecretField(req.body);
    if (secretField) {
      res.status(400).json({ error: 'Provider API keys must never be sent from the client.' });
      return;
    }

    const rate = checkRateLimit(`session:ip:${ip}`, { maxRequests: 15, windowMs: 60_000 });
    if (!rate.allowed) {
      rejectRateLimit(res, rate.retryAfterSec);
      return;
    }

    const passcode = typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';

    if (passcode.length > 0) {
      // Tight brute-force rate limit for passcode verification attempts
      const authRate = checkRateLimit(`auth:ip:${ip}`, { maxRequests: 5, windowMs: 60_000 });
      if (!authRate.allowed) {
        rejectRateLimit(
          res,
          authRate.retryAfterSec,
          'Too many verification attempts. Please wait a minute.'
        );
        return;
      }

      if (!verifyAdminPasscode(passcode)) {
        res.status(401).json({
          error: process.env.ASSISTANT_ADMIN_PASSCODE?.trim()
            ? 'Invalid support passcode.'
            : 'Support passcode is not configured on the server.',
        });
        return;
      }

      const existingBearer = verifySessionToken(req.headers.authorization);
      const issued = issueSessionToken(
        'support_admin',
        existingBearer?.sessionId,
        VERIFIED_COOKIE_TTL_MS
      );

      res.setHeader(
        'Set-Cookie',
        formatVerifiedSessionCookie(issued.token, {
          secure: isHttpsRequest(req),
          maxAgeSec: Math.floor(VERIFIED_COOKIE_TTL_MS / 1000),
        })
      );
      // Do NOT return the privileged admin token in JSON so browser JS cannot read it.
      res.json({
        role: 'support_admin',
        verifiedVia: 'cookie',
        expiresAt: issued.session.expiresAt,
      });
      return;
    }

    // Optional Turnstile verification for new visitor chat sessions
    const turnstileToken =
      typeof req.body?.turnstileToken === 'string' ? req.body.turnstileToken : undefined;
    const humanCheck = await verifyTurnstileToken(turnstileToken, ip);
    if (!humanCheck.ok) {
      res.status(403).json({ error: humanCheck.error ?? 'Human verification failed.' });
      return;
    }

    const issued = issueSessionToken('visitor', undefined, CHAT_TOKEN_TTL_MS);
    res.json({
      token: issued.token,
      role: issued.session.role,
      expiresAt: issued.session.expiresAt,
    });
  });

  // End & revoke active session (clears HttpOnly verified cookie)
  app.post('/api/chat/logout', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const cookieSession = verifySessionFromCookie(req.headers.cookie);
    const bearerSession = verifySessionToken(req.headers.authorization);

    if (cookieSession) {
      if (!verifyCookieCsrf(req)) {
        res.status(403).json({ error: 'Missing required CSRF confirmation header.' });
        return;
      }
      revokeSession(cookieSession.sessionId, cookieSession.expiresAt);
    }
    if (bearerSession) {
      revokeSession(bearerSession.sessionId, bearerSession.expiresAt);
    }

    res.setHeader('Set-Cookie', formatClearVerifiedSessionCookie({ secure: isHttpsRequest(req) }));
    res.json({ ok: true });
  });

  // Main hardened 8-layer chat endpoint
  app.post('/api/chat', async (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const ip = getClientIp(req);

    const ipRate = checkRateLimit(`chat:ip:${ip}`, { maxRequests: 20, windowMs: 60_000 });
    if (!ipRate.allowed) {
      rejectRateLimit(
        res,
        ipRate.retryAfterSec,
        'Too many messages from your network. Please wait a moment.'
      );
      return;
    }

    const secretField = hasForbiddenClientSecretField(req.body);
    if (secretField) {
      res.status(400).json({ error: 'Provider API keys must never be sent from the client.' });
      return;
    }

    // Require a valid short-lived HMAC token (Bearer) OR verified HttpOnly cookie
    const cookieSession = verifySessionFromCookie(req.headers.cookie);
    const bearerSession = verifySessionToken(req.headers.authorization);

    let session: AuthSession | null = null;
    if (cookieSession && cookieSession.role === 'support_admin') {
      session = cookieSession;
    } else if (bearerSession && bearerSession.role === 'visitor') {
      // Enforce visitor-only scope on Bearer tokens; admin privileges require HttpOnly cookie
      session = bearerSession;
    } else if (cookieSession) {
      session = cookieSession;
    }

    if (!session) {
      res.status(401).json({ error: 'Valid short-lived session token is required.' });
      return;
    }

    const sessionRate = checkRateLimit(`chat:sess:${session.sessionId}`, {
      maxRequests: 12,
      windowMs: 60_000,
    });
    if (!sessionRate.allowed) {
      rejectRateLimit(
        res,
        sessionRate.retryAfterSec,
        'Too many messages in this session. Please wait a moment.'
      );
      return;
    }

    const message = typeof req.body?.message === 'string' ? req.body.message.trim() : '';
    if (!message) {
      res.status(400).json({ error: 'Message is required.' });
      return;
    }
    if (message.length > 1000) {
      res.status(400).json({ error: 'Message is too long (max 1,000 characters).' });
      return;
    }

    const rawHistory = Array.isArray(req.body?.history) ? req.body.history : [];
    const history: ChatTurn[] = rawHistory
      .slice(-6)
      .filter(
        (item: unknown): item is ChatTurn =>
          Boolean(item) &&
          typeof item === 'object' &&
          ((item as ChatTurn).role === 'user' || (item as ChatTurn).role === 'assistant') &&
          typeof (item as ChatTurn).content === 'string'
      )
      .map((item: ChatTurn) => ({
        role: item.role,
        content: item.content.slice(0, 600),
      }));

    try {
      const result = await processChatMessage({ message, history, session });
      res.json({
        ...result,
        role: session.role,
      });
    } catch {
      res.status(500).json({ error: 'Unable to process your message right now.' });
    }
  });

  // Explicit human-approval endpoint (requires HttpOnly support cookie + CSRF OR scoped API key)
  app.post('/api/chat/approve', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const ip = getClientIp(req);

    const ipRate = checkRateLimit(`approve:ip:${ip}`, { maxRequests: 10, windowMs: 60_000 });
    if (!ipRate.allowed) {
      rejectRateLimit(res, ipRate.retryAfterSec);
      return;
    }

    const auth = authorizePrivilegedRequest(req, 'refunds:approve', true);
    if (!auth.ok) {
      res.status(auth.status).json({ error: auth.error });
      return;
    }

    const sessionRate = checkRateLimit(`approve:sess:${auth.session.sessionId}`, {
      maxRequests: 10,
      windowMs: 60_000,
    });
    if (!sessionRate.allowed) {
      rejectRateLimit(res, sessionRate.retryAfterSec);
      return;
    }

    const approvalId = typeof req.body?.approvalId === 'string' ? req.body.approvalId.trim() : '';
    const decision =
      req.body?.decision === 'approve'
        ? 'approve'
        : req.body?.decision === 'reject'
          ? 'reject'
          : null;

    if (!approvalId || !decision) {
      res.status(400).json({ error: 'approvalId and decision ("approve" | "reject") are required.' });
      return;
    }

    const outcome = resolveRefundApproval(approvalId, decision, auth.session);
    res.status(outcome.status).json(outcome);
  });

  // Protected order lookup endpoint (requires HttpOnly support cookie OR API key with orders:read)
  app.get('/api/orders/:orderId', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const rate = checkRateLimit(`orders:ip:${getClientIp(req)}`, {
      maxRequests: 20,
      windowMs: 60_000,
    });
    if (!rate.allowed) {
      rejectRateLimit(res, rate.retryAfterSec);
      return;
    }

    const auth = authorizePrivilegedRequest(req, 'orders:read', false);
    if (!auth.ok) {
      res.status(auth.status).json({ error: auth.error });
      return;
    }

    const orderId = String(req.params.orderId ?? '');
    const result = lookupOrderTool(orderId, auth.session);
    res.status(result.status).json(result);
  });

  // Protected observability trace endpoint (requires HttpOnly support cookie OR API key with traces:read)
  app.get('/api/chat/traces', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const auth = authorizePrivilegedRequest(req, 'traces:read', false);
    if (!auth.ok) {
      res.status(auth.status).json({ error: auth.error });
      return;
    }
    res.json({ traces: getRecentTraces(30) });
  });

  // Server-to-server / admin API key management (metadata only; plaintext returned once on creation)
  app.get('/api/admin/keys', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const auth = authorizePrivilegedRequest(req, 'keys:manage', false);
    if (!auth.ok) {
      res.status(auth.status).json({ error: auth.error });
      return;
    }
    res.json({ keys: listApiKeys(), availableScopes: ALL_API_KEY_SCOPES });
  });

  app.post('/api/admin/keys', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const auth = authorizePrivilegedRequest(req, 'keys:manage', true);
    if (!auth.ok) {
      res.status(auth.status).json({ error: auth.error });
      return;
    }

    const label = typeof req.body?.label === 'string' ? req.body.label.trim() : '';
    const scopes = req.body?.scopes;
    const ttlHoursRaw = typeof req.body?.ttlHours === 'number' ? req.body.ttlHours : 24 * 30;
    const ttlMs = Math.max(1, Math.min(ttlHoursRaw, 24 * 365)) * 60 * 60 * 1000;

    if (!label) {
      res.status(400).json({ error: 'A descriptive label is required.' });
      return;
    }
    if (!isValidScopeList(scopes)) {
      res.status(400).json({ error: 'Provide a non-empty array of valid scopes.' });
      return;
    }

    try {
      const created = createApiKey({ label, scopes, ttlMs });
      res.status(201).json(created);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Unable to create API key.',
      });
    }
  });

  app.delete('/api/admin/keys/:keyId', (req: Request, res: Response) => {
    res.setHeader('Cache-Control', 'no-store');
    const auth = authorizePrivilegedRequest(req, 'keys:manage', true);
    if (!auth.ok) {
      res.status(auth.status).json({ error: auth.error });
      return;
    }

    const keyId = String(req.params.keyId ?? '');
    const revoked = revokeApiKey(keyId);
    if (!revoked) {
      res.status(404).json({ error: 'API key not found.' });
      return;
    }
    res.json({ ok: true, keyId });
  });

  return app;
}
