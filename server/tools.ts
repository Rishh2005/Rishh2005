import crypto from 'node:crypto';
import type { AuthSession } from './security.ts';

export interface OrderRecord {
  orderId: string;
  item: string;
  amountUsd: number;
  status: 'pending' | 'in_progress' | 'completed' | 'refund_pending' | 'refunded';
  ownerSessionId: string;
  createdAt: string;
}

export interface TicketRecord {
  ticketId: string;
  subject: string;
  summary: string;
  status: 'open' | 'in_review' | 'resolved';
  ownerSessionId: string;
  createdAt: string;
}

export interface PendingApproval {
  approvalId: string;
  action: 'request_refund';
  orderId: string;
  reason: string;
  amountUsd: number;
  ownerSessionId: string;
  status: 'awaiting_approval' | 'approved' | 'rejected';
  createdAt: number;
  expiresAt: number;
}

// MCP-compatible tool definitions
export const MCP_TOOLS = [
  {
    name: 'lookup_order',
    description: 'Check the status of a client order or commission by order ID (e.g., ORD-1042).',
    permission: 'owner_or_admin',
    requiresHumanApproval: false,
    inputSchema: {
      type: 'object',
      properties: {
        orderId: { type: 'string', description: 'Order identifier such as ORD-1042' },
      },
      required: ['orderId'],
    },
  },
  {
    name: 'create_ticket',
    description: 'Create a collaboration inquiry or support ticket for Rishabh Jain.',
    permission: 'visitor',
    requiresHumanApproval: false,
    inputSchema: {
      type: 'object',
      properties: {
        subject: { type: 'string', description: 'Short subject line' },
        summary: { type: 'string', description: 'Sanitized message summary' },
      },
      required: ['subject', 'summary'],
    },
  },
  {
    name: 'request_refund',
    description: 'Queue a refund request for an eligible order. Always requires permission and explicit human approval.',
    permission: 'support_admin',
    requiresHumanApproval: true,
    inputSchema: {
      type: 'object',
      properties: {
        orderId: { type: 'string', description: 'Order identifier such as ORD-1042' },
        reason: { type: 'string', description: 'Short reason for the refund request' },
      },
      required: ['orderId', 'reason'],
    },
  },
];

// Parameterized in-memory store (safe demo records — zero real user PII)
const orders = new Map<string, OrderRecord>([
  [
    'ORD-1042',
    {
      orderId: 'ORD-1042',
      item: 'GenAI RAG Prototype Sprint',
      amountUsd: 450,
      status: 'completed',
      ownerSessionId: 'system_demo',
      createdAt: '2026-11-12',
    },
  ],
  [
    'ORD-1088',
    {
      orderId: 'ORD-1088',
      item: 'Full-Stack Portfolio Deployment',
      amountUsd: 300,
      status: 'in_progress',
      ownerSessionId: 'system_demo',
      createdAt: '2026-12-08',
    },
  ],
]);

const tickets = new Map<string, TicketRecord>();
const pendingApprovals = new Map<string, PendingApproval>();
const APPROVAL_TTL_MS = 1000 * 60 * 15;

export function lookupOrderTool(
  orderIdRaw: string,
  session: AuthSession
): { ok: boolean; status: number; message: string; order?: Omit<OrderRecord, 'ownerSessionId'> } {
  const orderId = orderIdRaw.trim().toUpperCase();
  if (!/^ORD-\d{3,6}$/.test(orderId)) {
    return { ok: false, status: 400, message: 'Please provide a valid order ID (for example, ORD-1042).' };
  }

  const record = orders.get(orderId);
  if (!record) {
    return { ok: false, status: 404, message: `No order found matching ${orderId}.` };
  }

  const isAllowed =
    session.role === 'support_admin' ||
    record.ownerSessionId === session.sessionId;

  if (!isAllowed) {
    return {
      ok: false,
      status: 403,
      message: `Access denied: verifying details for ${orderId} requires authorized support access. Please sign in with support access or create a support ticket.`,
    };
  }

  return {
    ok: true,
    status: 200,
    message: `Order ${record.orderId} (${record.item}) is currently "${record.status.replace('_', ' ')}".`,
    order: {
      orderId: record.orderId,
      item: record.item,
      amountUsd: record.amountUsd,
      status: record.status,
      createdAt: record.createdAt,
    },
  };
}

export function createTicketTool(
  subject: string,
  summary: string,
  session: AuthSession
): { ok: boolean; ticket: Omit<TicketRecord, 'ownerSessionId'> } {
  const ticketId = `RJ-${crypto.randomInt(1000, 9999)}`;
  const record: TicketRecord = {
    ticketId,
    subject: subject.slice(0, 80),
    summary: summary.slice(0, 400),
    status: 'open',
    ownerSessionId: session.sessionId,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  tickets.set(ticketId, record);
  return {
    ok: true,
    ticket: {
      ticketId: record.ticketId,
      subject: record.subject,
      summary: record.summary,
      status: record.status,
      createdAt: record.createdAt,
    },
  };
}

export function queueRefundApprovalTool(
  orderIdRaw: string,
  reason: string,
  session: AuthSession
): {
  ok: boolean;
  status: number;
  message: string;
  approval?: Omit<PendingApproval, 'ownerSessionId'>;
} {
  if (session.role !== 'support_admin') {
    return {
      ok: false,
      status: 403,
      message:
        'Refund requests require authorized support permission and human approval. Please unlock support access or open a support ticket so Rishabh can review it safely.',
    };
  }

  const orderId = orderIdRaw.trim().toUpperCase();
  const record = orders.get(orderId);
  if (!record) {
    return {
      ok: false,
      status: 404,
      message: `No order found matching ${orderId}.`,
    };
  }

  if (record.status === 'refunded') {
    return {
      ok: false,
      status: 409,
      message: `Order ${orderId} has already been refunded.`,
    };
  }

  const approvalId = `APR-${crypto.randomBytes(4).toString('hex').toUpperCase()}`;
  const now = Date.now();
  const approval: PendingApproval = {
    approvalId,
    action: 'request_refund',
    orderId: record.orderId,
    reason: reason.slice(0, 200),
    amountUsd: record.amountUsd,
    ownerSessionId: session.sessionId,
    status: 'awaiting_approval',
    createdAt: now,
    expiresAt: now + APPROVAL_TTL_MS,
  };
  pendingApprovals.set(approvalId, approval);

  return {
    ok: true,
    status: 202,
    message: `Human approval required before refunding ${record.orderId} ($${record.amountUsd}). Please confirm or cancel below.`,
    approval: {
      approvalId: approval.approvalId,
      action: approval.action,
      orderId: approval.orderId,
      reason: approval.reason,
      amountUsd: approval.amountUsd,
      status: approval.status,
      createdAt: approval.createdAt,
      expiresAt: approval.expiresAt,
    },
  };
}

export function resolveRefundApproval(
  approvalId: string,
  decision: 'approve' | 'reject',
  session: AuthSession
): { ok: boolean; status: number; message: string } {
  if (session.role !== 'support_admin') {
    return {
      ok: false,
      status: 403,
      message: 'Support permission is required to approve or reject refund actions.',
    };
  }

  const approval = pendingApprovals.get(approvalId);
  if (!approval) {
    return { ok: false, status: 404, message: 'Approval request not found.' };
  }
  if (approval.ownerSessionId !== session.sessionId) {
    return { ok: false, status: 403, message: 'Approval request belongs to a different session.' };
  }
  if (Date.now() > approval.expiresAt) {
    pendingApprovals.delete(approvalId);
    return { ok: false, status: 410, message: 'Approval request expired. Please initiate a new request.' };
  }
  if (approval.status !== 'awaiting_approval') {
    return { ok: false, status: 409, message: `Approval request was already ${approval.status}.` };
  }

  if (decision === 'reject') {
    approval.status = 'rejected';
    return {
      ok: true,
      status: 200,
      message: `Refund request ${approval.approvalId} for ${approval.orderId} was cancelled. No changes were made.`,
    };
  }

  const order = orders.get(approval.orderId);
  if (!order) {
    return { ok: false, status: 404, message: 'Associated order no longer exists.' };
  }

  approval.status = 'approved';
  order.status = 'refund_pending';
  return {
    ok: true,
    status: 200,
    message: `Approved! Refund for ${order.orderId} ($${order.amountUsd}) is now queued as "refund pending".`,
  };
}

export function getTicketForSession(ticketId: string, session: AuthSession): TicketRecord | null {
  const record = tickets.get(ticketId.toUpperCase());
  if (!record) return null;
  if (session.role === 'support_admin' || record.ownerSessionId === session.sessionId) {
    return record;
  }
  return null;
}

export function listTicketsForSession(session: AuthSession): Omit<TicketRecord, 'ownerSessionId'>[] {
  const results: Omit<TicketRecord, 'ownerSessionId'>[] = [];
  for (const record of tickets.values()) {
    if (session.role === 'support_admin' || record.ownerSessionId === session.sessionId) {
      results.push({
        ticketId: record.ticketId,
        subject: record.subject,
        summary: record.summary,
        status: record.status,
        createdAt: record.createdAt,
      });
    }
  }
  return results.slice(-5).reverse();
}
