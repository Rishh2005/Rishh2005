import { useEffect, useRef, useState, type FormEvent } from 'react';
import { animate } from 'animejs';
import {
  ArrowUpRight,
  Check,
  Lock,
  LogOut,
  MessageSquare,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { answerFromPortfolioOffline } from '../data/chatFallback';

interface ChatSource {
  id: string;
  title: string;
  url?: string;
}

interface PendingApprovalUI {
  approvalId: string;
  orderId: string;
  amountUsd: number;
  reason: string;
  status: string;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  sources?: ChatSource[];
  guardrailNote?: string;
  approval?: PendingApprovalUI;
}

const STARTER_PROMPTS = [
  'Summarize all 6 internships',
  'Which live projects are deployed?',
  'GSSoC 2026 rank & tech stack',
  'Create ticket to hire Rishabh',
];

const INITIAL_MESSAGE: ChatMessage = {
  id: 'welcome',
  role: 'assistant',
  content:
    "Hi! I'm Rishabh Jain's assistant. Ask about his internships, GSSoC '26 Top 2 rank, live apps, tech stack, education — or open a support ticket.",
};

function isSafeUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' || parsed.protocol === 'mailto:';
  } catch {
    return false;
  }
}

function renderInlineFormatting(segment: string, keyPrefix: string) {
  // Safely render **bold** and `code` tokens using pure React nodes (zero raw HTML).
  const tokens = segment.split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return tokens.map((tok, idx) => {
    if (tok.startsWith('**') && tok.endsWith('**') && tok.length > 4) {
      return (
        <strong key={`${keyPrefix}-b-${idx}`} className="font-semibold text-inherit">
          {tok.slice(2, -2)}
        </strong>
      );
    }
    if (tok.startsWith('`') && tok.endsWith('`') && tok.length > 2) {
      return (
        <code
          key={`${keyPrefix}-c-${idx}`}
          className="rounded bg-[#0D1117]/70 px-1 py-0.5 font-mono text-[12px] text-[#56D364]"
        >
          {tok.slice(1, -1)}
        </code>
      );
    }
    return <span key={`${keyPrefix}-t-${idx}`}>{tok}</span>;
  });
}

function SafeMessageText({ text }: { text: string }) {
  // Split safely around https:// URLs or omgrishh@gmail.com without raw HTML injection
  const parts = text.split(/(https?:\/\/[^\s)]+|omgrishh@gmail\.com)/g);
  return (
    <span className="whitespace-pre-wrap break-words">
      {parts.map((part, index) => {
        if (/^https?:\/\//.test(part)) {
          const cleanUrl = part.replace(/[.,;!?]+$/, '');
          const trailing = part.slice(cleanUrl.length);
          if (isSafeUrl(cleanUrl)) {
            return (
              <span key={index}>
                <a
                  href={cleanUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-[#39D353]/60 underline-offset-2 text-[#56D364] hover:text-[#39D353]"
                >
                  {cleanUrl.replace(/^https?:\/\//, '')}
                </a>
                {trailing}
              </span>
            );
          }
        }
        if (part === 'omgrishh@gmail.com') {
          return (
            <a
              key={index}
              href="mailto:omgrishh@gmail.com"
              className="underline decoration-[#39D353]/60 underline-offset-2 text-[#56D364] hover:text-[#39D353]"
            >
              {part}
            </a>
          );
        }
        return <span key={index}>{renderInlineFormatting(part, String(index))}</span>;
      })}
    </span>
  );
}

export function PortfolioChatbot() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [sessionToken, setSessionToken] = useState<string | null>(null);
  const [tokenExpiresAt, setTokenExpiresAt] = useState<number>(0);
  const [role, setRole] = useState<'visitor' | 'support_admin'>('visitor');
  const [adminUnlockAvailable, setAdminUnlockAvailable] = useState<boolean>(true);
  const [turnstileSiteKey, setTurnstileSiteKey] = useState<string | null>(null);
  const [turnstileToken, setTurnstileToken] = useState<string | null>(null);
  const [showUnlock, setShowUnlock] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [unlockError, setUnlockError] = useState('');
  const [unlockLoading, setUnlockLoading] = useState(false);
  const [approvalBusyId, setApprovalBusyId] = useState<string | null>(null);

  const panelRef = useRef<HTMLDivElement>(null);
  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const turnstileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending, open]);

  useEffect(() => {
    if (!open) return;

    const panel = panelRef.current;
    if (panel && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const anim = animate(panel, {
        opacity: [0, 1],
        translateY: [18, 0],
        scale: [0.96, 1],
        duration: 280,
        ease: 'outExpo',
      });
      return () => {
        anim.revert();
      };
    }
    return undefined;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const focusTimer = window.setTimeout(() => inputRef.current?.focus(), 140);

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setOpen(false);
      }
    }
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) {
      setUnlockError('');
      return;
    }
    let active = true;
    fetch('/api/chat/session/status', {
      credentials: 'same-origin',
      headers: { 'X-Requested-With': 'portfolio-assistant' },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { role?: 'visitor' | 'support_admin'; verifiedCookie?: boolean } | null) => {
        if (!active || !data) return;
        setRole(data.verifiedCookie && data.role === 'support_admin' ? 'support_admin' : 'visitor');
      })
      .catch(() => {
        // Ignore transient status probe failures
      });

    fetch('/api/chat/tools', { credentials: 'same-origin' })
      .then((res) => (res.ok ? res.json() : null))
      .then(
        (
          data: {
            adminUnlockAvailable?: boolean;
            turnstileRequired?: boolean;
            turnstileSiteKey?: string | null;
          } | null
        ) => {
          if (!active || !data) return;
          if (typeof data.adminUnlockAvailable === 'boolean') {
            setAdminUnlockAvailable(data.adminUnlockAvailable);
          }
          setTurnstileSiteKey(data.turnstileRequired && data.turnstileSiteKey ? data.turnstileSiteKey : null);
        }
      )
      .catch(() => {
        // Ignore transient config probe failures
      });

    return () => {
      active = false;
    };
  }, [open]);

  useEffect(() => {
    if (!open || !turnstileSiteKey || sessionToken || !turnstileRef.current) return;
    const container = turnstileRef.current;
    let widgetId: string | null = null;
    let cancelled = false;

    const renderWidget = () => {
      const api = (
        window as unknown as {
          turnstile?: {
            render: (el: HTMLElement, opts: Record<string, unknown>) => string;
            remove: (id: string) => void;
          };
        }
      ).turnstile;
      if (!api || cancelled || !container) return;
      try {
        container.replaceChildren();
        widgetId = api.render(container, {
          sitekey: turnstileSiteKey,
          theme: 'dark',
          callback: (token: string) => setTurnstileToken(token),
          'expired-callback': () => setTurnstileToken(null),
          'error-callback': () => setTurnstileToken(null),
        });
      } catch {
        setTurnstileToken(null);
      }
    };

    const handleScriptError = () => {
      if (!cancelled) {
        setTurnstileToken(null);
      }
    };

    const existing = document.querySelector<HTMLScriptElement>(
      'script[src^="https://challenges.cloudflare.com/turnstile/"]'
    );
    const scriptEl =
      existing ??
      (() => {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.crossOrigin = 'anonymous';
        script.addEventListener('error', handleScriptError, { once: true });
        document.head.appendChild(script);
        return script;
      })();

    if ((window as unknown as { turnstile?: unknown }).turnstile) {
      renderWidget();
    } else {
      scriptEl.addEventListener('load', renderWidget, { once: true });
      scriptEl.addEventListener('error', handleScriptError, { once: true });
    }

    return () => {
      cancelled = true;
      scriptEl.removeEventListener('load', renderWidget);
      scriptEl.removeEventListener('error', handleScriptError);
      const api = (window as unknown as { turnstile?: { remove: (id: string) => void } }).turnstile;
      if (api && widgetId) {
        try {
          api.remove(widgetId);
        } catch {
          // Ignore unmount cleanup errors
        }
      }
    };
  }, [open, turnstileSiteKey, sessionToken]);

  async function readJsonSafely<T>(res: Response): Promise<T | null> {
    const contentType = res.headers.get('content-type') ?? '';
    if (!contentType.toLowerCase().includes('application/json')) {
      return null;
    }
    try {
      return (await res.json()) as T;
    } catch {
      return null;
    }
  }

  async function ensureSession(
    forceRefresh = false
  ): Promise<{ token: string | null; error?: string; apiUnavailable?: boolean }> {
    if (!forceRefresh && sessionToken && tokenExpiresAt > Date.now() + 30_000) {
      return { token: sessionToken };
    }
    try {
      const payload: Record<string, string> = {};
      if (turnstileSiteKey && turnstileToken) {
        payload.turnstileToken = turnstileToken;
      }
      const res = await fetch('/api/chat/session', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'portfolio-assistant',
        },
        body: JSON.stringify(payload),
      });
      const data = await readJsonSafely<{
        token?: string;
        role?: 'visitor' | 'support_admin';
        expiresAt?: number;
        error?: string;
      }>(res);

      // Static deployments return 404/405 or plain text/HTML when /api/* is absent.
      if (res.status === 404 || res.status === 405 || !data) {
        return { token: null, apiUnavailable: true };
      }

      if (!res.ok || !data.token) {
        return {
          token: null,
          error: data.error ?? 'Could not start a chat session right now.',
        };
      }
      setSessionToken(data.token);
      setTokenExpiresAt(data.expiresAt ?? Date.now() + 1000 * 60 * 14);
      setTurnstileToken(null);
      if (data.role === 'visitor' && role !== 'support_admin') {
        setRole('visitor');
      }
      return { token: data.token };
    } catch {
      return { token: null, apiUnavailable: true };
    }
  }

  async function postChatRequest(
    trimmed: string,
    nextHistory: { role: 'user' | 'assistant'; content: string }[],
    token: string | null
  ) {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Requested-With': 'portfolio-assistant',
    };
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    return fetch('/api/chat', {
      method: 'POST',
      credentials: 'same-origin',
      headers,
      body: JSON.stringify({ message: trimmed, history: nextHistory }),
    });
  }

  async function sendMessage(rawText: string) {
    const trimmed = rawText.trim();
    if (!trimmed || sending) return;

    const userMsg: ChatMessage = {
      id: `u_${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextHistory = [...messages, userMsg]
      .filter((m) => m.id !== 'welcome')
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      let sessionResult = await ensureSession(false);
      if (sessionResult.apiUnavailable && role !== 'support_admin') {
        const offline = answerFromPortfolioOffline(trimmed);
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            content: offline.reply,
            sources: offline.sources,
            guardrailNote: offline.guardrailNote,
          },
        ]);
        return;
      }

      if (!sessionResult.token && role !== 'support_admin') {
        setMessages((prev) => [
          ...prev,
          {
            id: `e_${Date.now()}`,
            role: 'assistant',
            content:
              sessionResult.error ??
              'Unable to start a chat session. Please refresh and try again.',
          },
        ]);
        return;
      }

      let res = await postChatRequest(trimmed, nextHistory, sessionResult.token);

      // Refresh expired short-lived HMAC session token once cleanly
      if (res.status === 401 && role !== 'support_admin') {
        sessionResult = await ensureSession(true);
        if (sessionResult.apiUnavailable) {
          const offline = answerFromPortfolioOffline(trimmed);
          setMessages((prev) => [
            ...prev,
            {
              id: `a_${Date.now()}`,
              role: 'assistant',
              content: offline.reply,
              sources: offline.sources,
              guardrailNote: offline.guardrailNote,
            },
          ]);
          return;
        }
        if (sessionResult.token) {
          res = await postChatRequest(trimmed, nextHistory, sessionResult.token);
        } else if (sessionResult.error) {
          setMessages((prev) => [
            ...prev,
            {
              id: `e_${Date.now()}`,
              role: 'assistant',
              content: sessionResult.error!,
            },
          ]);
          return;
        }
      }

      const data = await readJsonSafely<{
        reply?: string;
        error?: string;
        sources?: ChatSource[];
        guardrailNote?: string;
        role?: 'visitor' | 'support_admin';
        toolResult?: {
          approval?: PendingApprovalUI;
        };
      }>(res);

      if (res.status === 404 || res.status === 405 || !data) {
        const offline = answerFromPortfolioOffline(trimmed);
        setMessages((prev) => [
          ...prev,
          {
            id: `a_${Date.now()}`,
            role: 'assistant',
            content: offline.reply,
            sources: offline.sources,
            guardrailNote: offline.guardrailNote,
          },
        ]);
        return;
      }

      if (data.role) {
        setRole(data.role);
      }

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e_${Date.now()}`,
            role: 'assistant',
            content: data.error ?? 'Unable to reach the assistant right now. Please try again.',
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: data.reply ?? 'No response generated.',
          sources: data.sources,
          guardrailNote: data.guardrailNote,
          approval: data.toolResult?.approval,
        },
      ]);
    } catch {
      const offline = answerFromPortfolioOffline(trimmed);
      setMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          content: offline.reply,
          sources: offline.sources,
          guardrailNote: offline.guardrailNote,
        },
      ]);
    } finally {
      setSending(false);
      window.setTimeout(() => inputRef.current?.focus(), 60);
    }
  }

  async function handleApproval(approvalId: string, decision: 'approve' | 'reject') {
    if (role !== 'support_admin' || approvalBusyId) return;
    setApprovalBusyId(approvalId);
    try {
      const res = await fetch('/api/chat/approve', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'portfolio-assistant',
        },
        body: JSON.stringify({ approvalId, decision }),
      });
      const data = await readJsonSafely<{ ok?: boolean; message?: string; error?: string }>(res);

      setMessages((prev) =>
        prev.map((msg) =>
          msg.approval?.approvalId === approvalId
            ? {
                ...msg,
                approval: {
                  ...msg.approval,
                  status: decision === 'approve' && res.ok ? 'approved' : decision === 'reject' && res.ok ? 'rejected' : msg.approval.status,
                },
              }
            : msg
        )
      );

      setMessages((prev) => [
        ...prev,
        {
          id: `ap_${Date.now()}`,
          role: 'assistant',
          content: data?.message ?? data?.error ?? 'Approval server is unavailable on this host.',
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `ap_err_${Date.now()}`,
          role: 'assistant',
          content: 'Could not reach the server to record your decision.',
        },
      ]);
    } finally {
      setApprovalBusyId(null);
    }
  }

  async function handleUnlockSupport(event: FormEvent) {
    event.preventDefault();
    if (!passcode.trim() || unlockLoading) return;
    setUnlockLoading(true);
    setUnlockError('');
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
        'X-Requested-With': 'portfolio-assistant',
      };
      if (sessionToken) {
        headers.Authorization = `Bearer ${sessionToken}`;
      }
      const res = await fetch('/api/chat/session', {
        method: 'POST',
        credentials: 'same-origin',
        headers,
        body: JSON.stringify({ passcode: passcode.trim() }),
      });
      const data = await readJsonSafely<{
        role?: 'visitor' | 'support_admin';
        verifiedVia?: string;
        error?: string;
      }>(res);
      if (res.status === 404 || res.status === 405 || !data) {
        setUnlockError('Support verification requires the live API server (deploy api/index.ts on Vercel).');
        return;
      }
      if (!res.ok || data.role !== 'support_admin') {
        setUnlockError(data.error ?? 'Verification failed.');
        return;
      }
      setRole('support_admin');
      setPasscode('');
      setShowUnlock(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `auth_${Date.now()}`,
          role: 'assistant',
          content:
            'Support access verified in an HttpOnly session cookie. Order lookups and human-approved refund requests are now enabled.',
        },
      ]);
    } catch {
      setUnlockError('Unable to verify passcode right now.');
    } finally {
      setUnlockLoading(false);
    }
  }

  async function handleLogoutSupport() {
    try {
      await fetch('/api/chat/logout', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'X-Requested-With': 'portfolio-assistant' },
      });
    } catch {
      // Clear local UI state regardless
    }
    setRole('visitor');
    setSessionToken(null);
    setTokenExpiresAt(0);
    setMessages((prev) => [
      ...prev,
      {
        id: `logout_${Date.now()}`,
        role: 'assistant',
        content: 'Support session ended and revoked.',
      },
    ]);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleReset() {
    setMessages([INITIAL_MESSAGE]);
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Rishabh's portfolio assistant"
          data-cursor="Ask"
          className="btn-offset fixed right-4 bottom-4 z-[65] inline-flex h-13 items-center gap-2.5 rounded-full border border-[#26A641] bg-[#26A641] px-4.5 text-sm font-semibold text-[#0D1117] shadow-[0_12px_36px_-10px_rgba(57,211,83,0.55)] hover:border-[#39D353] hover:bg-[#39D353] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#39D353] sm:right-6 sm:bottom-6"
        >
          <MessageSquare className="h-4.5 w-4.5" aria-hidden="true" />
          <span className="whitespace-nowrap">Ask RJ</span>
        </button>
      )}

      {open && (
        <div
          ref={panelRef}
          role="dialog"
          aria-label="Rishabh Jain portfolio assistant"
          className="fixed inset-x-3 bottom-3 z-[95] flex h-[min(82dvh,600px)] flex-col overflow-hidden rounded-2xl border border-[#30363D] bg-[#0D1117] shadow-[0_28px_80px_-20px_rgba(0,0,0,0.85)] sm:inset-x-auto sm:right-6 sm:bottom-6 sm:h-[580px] sm:w-[400px]"
        >
          <div className="flex items-center justify-between gap-2 border-b border-[#21262D] bg-[#161B22] px-4 py-3">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-[#E6EDF3] truncate">
                Rishh Assistant
              </p>
              <p className="font-mono text-[11px] text-[#8B949E] truncate">
                {role === 'support_admin'
                  ? 'Support access active'
                  : 'Grounded portfolio assistant'}
              </p>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              {role === 'support_admin' ? (
                <button
                  type="button"
                  onClick={() => void handleLogoutSupport()}
                  aria-label="Sign out of support access"
                  title="End support session"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#26A641]/60 bg-[#0E4429] text-[#39D353] transition-colors hover:border-[#39D353]"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setShowUnlock((prev) => !prev);
                    setUnlockError('');
                  }}
                  aria-label="Support access verification"
                  title="Unlock support access"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-transparent text-[#8B949E] transition-colors hover:border-[#30363D] hover:text-[#E6EDF3]"
                >
                  <Lock className="h-4 w-4" aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                onClick={handleReset}
                aria-label="Clear conversation"
                title="Clear conversation"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8B949E] transition-colors hover:bg-[#21262D] hover:text-[#E6EDF3]"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close assistant"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-[#8B949E] transition-colors hover:bg-[#21262D] hover:text-[#E6EDF3]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          {showUnlock && role !== 'support_admin' && (
            <form
              onSubmit={handleUnlockSupport}
              className="border-b border-[#21262D] bg-[#0B0F14] px-4 py-3 space-y-2"
            >
              <label
                htmlFor="support-passcode"
                className="block font-mono text-[11px] text-[#8B949E]"
              >
                Support passcode (for order lookups &amp; refund approvals)
              </label>
              {adminUnlockAvailable ? (
                <div className="flex items-center gap-2">
                  <input
                    id="support-passcode"
                    type="password"
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    placeholder="Enter passcode"
                    autoComplete="off"
                    className="min-h-[36px] flex-1 rounded-lg border border-[#30363D] bg-[#161B22] px-3 text-xs text-[#E6EDF3] placeholder:text-[#6E7681] focus:border-[#39D353] focus:outline-none"
                  />
                  <button
                    type="submit"
                    disabled={unlockLoading || !passcode.trim()}
                    className="min-h-[36px] rounded-lg bg-[#26A641] px-3 text-xs font-semibold text-[#0D1117] whitespace-nowrap disabled:opacity-50 hover:bg-[#39D353]"
                  >
                    {unlockLoading ? 'Checking…' : 'Verify'}
                  </button>
                </div>
              ) : (
                <p className="text-[11px] text-[#8B949E]">
                  Support passcode is not configured on this server. Set ASSISTANT_ADMIN_PASSCODE to enable verified support access.
                </p>
              )}
              {unlockError && (
                <p className="text-[11px] text-[#F87171]">{unlockError}</p>
              )}
            </form>
          )}

          {turnstileSiteKey && !sessionToken && role !== 'support_admin' && (
            <div className="flex justify-center border-b border-[#21262D] bg-[#0B0F14] px-3 py-2">
              <div ref={turnstileRef} />
            </div>
          )}

          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3.5">
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${
                  msg.role === 'user' ? 'items-end' : 'items-start'
                }`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed ${
                    msg.role === 'user'
                      ? 'bg-[#26A641] text-[#0D1117] font-medium'
                      : 'border border-[#21262D] bg-[#161B22] text-[#E6EDF3]'
                  }`}
                >
                  <SafeMessageText text={msg.content} />
                </div>

                {msg.guardrailNote && (
                  <p className="mt-1 font-mono text-[10px] text-[#8B949E]">
                    {msg.guardrailNote}
                  </p>
                )}

                {msg.approval && (
                  <div className="mt-2 w-[88%] rounded-xl border border-[#26A641]/60 bg-[#0E4429]/45 p-3 space-y-2.5">
                    <div className="space-y-0.5">
                      <p className="font-mono text-[11px] font-medium text-[#39D353]">
                        Approval required · {msg.approval.orderId}
                      </p>
                      <p className="text-xs text-[#C2E0CE]">
                        Refund amount: ${msg.approval.amountUsd}
                      </p>
                    </div>

                    {msg.approval.status === 'awaiting_approval' ? (
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={approvalBusyId === msg.approval.approvalId}
                          onClick={() => void handleApproval(msg.approval!.approvalId, 'approve')}
                          className="inline-flex min-h-[34px] items-center gap-1 rounded-lg bg-[#26A641] px-3 text-xs font-semibold text-[#0D1117] hover:bg-[#39D353] disabled:opacity-50"
                        >
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                          Approve
                        </button>
                        <button
                          type="button"
                          disabled={approvalBusyId === msg.approval.approvalId}
                          onClick={() => void handleApproval(msg.approval!.approvalId, 'reject')}
                          className="inline-flex min-h-[34px] items-center rounded-lg border border-[#30363D] bg-[#0D1117] px-3 text-xs font-medium text-[#C9D1D9] hover:border-[#8B949E] disabled:opacity-50"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <p className="font-mono text-[11px] text-[#E6EDF3]">
                        Status: {msg.approval.status}
                      </p>
                    )}
                  </div>
                )}

                {msg.sources && msg.sources.length > 0 && (
                  <div className="mt-1.5 flex max-w-[88%] flex-wrap items-center gap-x-2.5 gap-y-1 text-[10px] text-[#8B949E]">
                    {msg.sources.slice(0, 2).map((source) =>
                      source.url && isSafeUrl(source.url) ? (
                        <a
                          key={source.id}
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-0.5 hover:text-[#39D353]"
                        >
                          <span>{source.title}</span>
                          <ArrowUpRight className="h-2.5 w-2.5" aria-hidden="true" />
                        </a>
                      ) : (
                        <span key={source.id}>{source.title}</span>
                      )
                    )}
                  </div>
                )}
              </div>
            ))}

            {sending && (
              <div className="flex items-start">
                <div className="rounded-2xl border border-[#21262D] bg-[#161B22] px-3.5 py-2.5 text-xs text-[#8B949E]">
                  Thinking…
                </div>
              </div>
            )}

            {messages.length === 1 && !sending && (
              <div className="flex flex-wrap gap-1.5 pt-2">
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => void sendMessage(prompt)}
                    className="rounded-lg border border-[#21262D] bg-[#161B22] px-2.5 py-1.5 text-left text-xs text-[#C9D1D9] transition-colors hover:border-[#26A641] hover:text-[#E6EDF3]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            )}

            <div ref={endRef} />
          </div>

          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-[#21262D] bg-[#161B22] px-3 py-3"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(event) => setInput(event.target.value)}
              maxLength={1000}
              placeholder="Ask about Rishabh or create a ticket…"
              aria-label="Message Rishabh's assistant"
              className="min-h-[40px] flex-1 rounded-xl border border-[#30363D] bg-[#0D1117] px-3 text-sm text-[#E6EDF3] placeholder:text-[#6E7681] focus:border-[#39D353] focus:outline-none"
            />
            <button
              type="submit"
              disabled={sending || !input.trim()}
              aria-label="Send message"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#26A641] text-[#0D1117] transition-colors hover:bg-[#39D353] disabled:opacity-45"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
