import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express, { type Request, type Response } from 'express';
import { processChatMessage, type ChatTurn } from './server/chatEngine.ts';
import { getRecentTraces } from './server/observability.ts';
import { getCacheSize } from './server/router.ts';
import {
  checkRateLimit,
  issueSessionToken,
  verifyAdminPasscode,
  verifySessionToken,
} from './server/security.ts';
import { MCP_TOOLS, resolveRefundApproval } from './server/tools.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const isProduction = process.env.NODE_ENV === 'production';
const PORT = Number(process.env.PORT ?? 3000);

const app = express();
app.set('trust proxy', 1);
app.disable('x-powered-by');
app.use(express.json({ limit: '64kb' }));

// Security response headers (keep iframe compatibility in AI Studio preview)
app.use((_req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

function getClientIp(req: Request): string {
  const fwd = req.headers['x-forwarded-for'];
  if (typeof fwd === 'string' && fwd.length > 0) {
    return fwd.split(',')[0].trim();
  }
  return req.socket.remoteAddress ?? 'unknown';
}

// Health / MCP manifest (never exposes secrets or keys)
app.get('/api/chat/tools', (_req: Request, res: Response) => {
  res.json({
    tools: MCP_TOOLS,
    cacheEntries: getCacheSize(),
    groqConfigured: Boolean(process.env.GROQ_API_KEY?.trim()),
    adminUnlockAvailable: Boolean(process.env.ASSISTANT_ADMIN_PASSCODE?.trim()),
  });
});

// Issue scoped Bearer session token (visitor by default; support_admin only with valid env passcode)
app.post('/api/chat/session', (req: Request, res: Response) => {
  const rate = checkRateLimit(getClientIp(req));
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec ?? 60));
    res.status(429).json({ error: 'Too many requests. Please wait a moment.' });
    return;
  }

  const passcode =
    typeof req.body?.passcode === 'string' ? req.body.passcode.trim() : '';

  if (passcode.length > 0) {
    if (!verifyAdminPasscode(passcode)) {
      res.status(401).json({
        error: process.env.ASSISTANT_ADMIN_PASSCODE?.trim()
          ? 'Invalid support passcode.'
          : 'Support passcode is not configured on the server.',
      });
      return;
    }
    const existing = verifySessionToken(req.headers.authorization);
    const issued = issueSessionToken('support_admin', existing?.sessionId);
    res.json({
      token: issued.token,
      role: issued.session.role,
      expiresAt: issued.session.expiresAt,
    });
    return;
  }

  const issued = issueSessionToken('visitor');
  res.json({
    token: issued.token,
    role: issued.session.role,
    expiresAt: issued.session.expiresAt,
  });
});

// Main 8-layer chat endpoint
app.post('/api/chat', async (req: Request, res: Response) => {
  const rate = checkRateLimit(getClientIp(req));
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec ?? 60));
    res.status(429).json({ error: 'Too many messages. Please wait a moment and try again.' });
    return;
  }

  const message =
    typeof req.body?.message === 'string' ? req.body.message.trim() : '';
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

  const verified = verifySessionToken(req.headers.authorization);
  const session = verified ?? issueSessionToken('visitor').session;

  try {
    const result = await processChatMessage({ message, history, session });
    res.json({
      ...result,
      role: session.role,
      ...(verified ? {} : { sessionToken: issueSessionToken('visitor', session.sessionId).token }),
    });
  } catch {
    res.status(500).json({ error: 'Unable to process your message right now.' });
  }
});

// Explicit human-approval endpoint for sensitive refund mutations
app.post('/api/chat/approve', (req: Request, res: Response) => {
  const rate = checkRateLimit(getClientIp(req));
  if (!rate.allowed) {
    res.setHeader('Retry-After', String(rate.retryAfterSec ?? 60));
    res.status(429).json({ error: 'Too many requests.' });
    return;
  }

  if (req.headers['x-requested-with'] !== 'portfolio-assistant') {
    res.status(403).json({ error: 'Missing required confirmation header.' });
    return;
  }

  const session = verifySessionToken(req.headers.authorization);
  if (!session) {
    res.status(401).json({ error: 'Valid session token is required.' });
    return;
  }

  const approvalId =
    typeof req.body?.approvalId === 'string' ? req.body.approvalId.trim() : '';
  const decision = req.body?.decision === 'approve' ? 'approve' : req.body?.decision === 'reject' ? 'reject' : null;

  if (!approvalId || !decision) {
    res.status(400).json({ error: 'approvalId and decision ("approve" | "reject") are required.' });
    return;
  }

  const outcome = resolveRefundApproval(approvalId, decision, session);
  res.status(outcome.status).json(outcome);
});

// Protected observability trace endpoint (support_admin only)
app.get('/api/chat/traces', (req: Request, res: Response) => {
  const session = verifySessionToken(req.headers.authorization);
  if (!session || session.role !== 'support_admin') {
    res.status(403).json({ error: 'Support access required to view traces.' });
    return;
  }
  res.json({ traces: getRecentTraces(30) });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.use((req: Request, res: Response) => {
      if (req.path.startsWith('/api/')) {
        res.status(404).json({ error: 'Not found' });
        return;
      }
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
