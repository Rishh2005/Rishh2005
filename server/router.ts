import crypto from 'node:crypto';

export type RouteTier = 'easy' | 'hard';

export interface RouteDecision {
  tier: RouteTier;
  model: string;
  fallbackModel: string;
  reason: string;
}

const SMALL_MODEL = 'llama-3.1-8b-instant';
const BIG_MODEL = 'llama-3.3-70b-versatile';

const HARD_SIGNALS =
  /\b(compare|architecture|design|explain in detail|deep dive|trade-?off|why did|how did|summarize all|all internships|all projects|walk me through|evaluate|roadmap|recommend|refund|order|ticket|status|strategy|workflow|pipeline|kubernetes|multi-agent|langgraph|fhir)\b/i;

export function routeModel(query: string, hasToolIntent = false): RouteDecision {
  const trimmed = query.trim();
  const wordCount = trimmed.split(/\s+/).filter(Boolean).length;

  if (hasToolIntent) {
    return {
      tier: 'hard',
      model: BIG_MODEL,
      fallbackModel: SMALL_MODEL,
      reason: 'tool_reasoning',
    };
  }

  if (wordCount > 22 || HARD_SIGNALS.test(trimmed) || (trimmed.match(/\?/g)?.length ?? 0) > 1) {
    return {
      tier: 'hard',
      model: BIG_MODEL,
      fallbackModel: SMALL_MODEL,
      reason: 'complex_synthesis',
    };
  }

  return {
    tier: 'easy',
    model: SMALL_MODEL,
    fallbackModel: BIG_MODEL,
    reason: 'fast_lookup',
  };
}

// Layer 6: TTL + bounded LRU Cache for repeated grounded answers
interface CachedAnswer {
  reply: string;
  sources: { id: string; title: string; url?: string }[];
  model: string;
  tier: RouteTier;
  expiresAt: number;
}

const CACHE_TTL_MS = 1000 * 60 * 15; // 15 minutes
const CACHE_MAX_ENTRIES = 200;
const responseCache = new Map<string, CachedAnswer>();

export function buildCacheKey(query: string, docIds: string[], tier: RouteTier): string {
  const normalized = query
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  const payload = `${tier}|${docIds.join(',')}|${normalized}`;
  return crypto.createHash('sha256').update(payload).digest('hex');
}

export function getCachedResponse(key: string): CachedAnswer | null {
  const entry = responseCache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    responseCache.delete(key);
    return null;
  }
  // Refresh insertion order for simple LRU behavior
  responseCache.delete(key);
  responseCache.set(key, entry);
  return entry;
}

export function setCachedResponse(
  key: string,
  value: Omit<CachedAnswer, 'expiresAt'>
): void {
  if (responseCache.size >= CACHE_MAX_ENTRIES) {
    const oldestKey = responseCache.keys().next().value;
    if (oldestKey) {
      responseCache.delete(oldestKey);
    }
  }
  responseCache.set(key, {
    ...value,
    expiresAt: Date.now() + CACHE_TTL_MS,
  });
}

export function clearResponseCache(): void {
  responseCache.clear();
}

export function getCacheSize(): number {
  return responseCache.size;
}
