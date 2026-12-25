import crypto from 'node:crypto';
import type { RouteTier } from './router.ts';

export interface TraceEvent {
  traceId: string;
  timestamp: string;
  tier: RouteTier;
  model: string;
  ragDocIds: string[];
  cacheHit: boolean;
  guardrailBlocked: boolean;
  redactedCount: number;
  toolUsed: string | null;
  latencyMs: number;
  status: 'ok' | 'blocked' | 'denied' | 'approval_required' | 'error';
}

const MAX_TRACES = 100;
const traces: TraceEvent[] = [];

export function recordTrace(
  input: Omit<TraceEvent, 'traceId' | 'timestamp'>
): TraceEvent {
  const event: TraceEvent = {
    traceId: `tr_${crypto.randomBytes(6).toString('hex')}`,
    timestamp: new Date().toISOString(),
    ...input,
  };
  traces.unshift(event);
  if (traces.length > MAX_TRACES) {
    traces.length = MAX_TRACES;
  }
  return event;
}

export function getRecentTraces(limit = 30): TraceEvent[] {
  return traces.slice(0, Math.min(limit, MAX_TRACES));
}
