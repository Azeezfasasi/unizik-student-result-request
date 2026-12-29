import 'server-only';
import { headers } from 'next/headers';
import { connection } from 'next/server';

/** An error whose message is safe to show to the student. */
export class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

export type DocumentOption = { kind: string; label: string } & (
  | { available: true; amount: string; charges: string | null; total: string }
  | { available: false; reason: string });

export type StudentRecord = { id: string; programme: string; degree: string; department: string; faculty: string; session: string; ready: boolean };
export type StudentInfo = { matricNo: string; surname: string; otherNames: string; records: StudentRecord[] };

export type RequestStatus = 'AWAITING_PAYMENT' | 'PAID' | 'CONFIRMED' | 'ISSUED' | 'SENT' | 'DECLINED';
export type RequestInfo = {
  requestNo: string; document: string; status: RequestStatus; matricNo: string; name: string;
  programme: string; department: string; faculty: string; session: string; recipientName: string; deliverTo: string[];
  createdAt: string; paidAt: string | null; confirmedAt: string | null; sentAt: string | null; declinedReason: string | null;
  payment: { reference: string; status: string; gateway: string; amount: string; charges: string | null; total: string; paidAt: string | null; needsReview: boolean } | null;
  toPay: { amount: string; charges: string | null; total: string } | null;
};

const UNAVAILABLE = 'The service is not available right now. Please try again in a few minutes.';

/**
 * Calls the CPGS Results Repository from this server. The API key stays here, and the student's
 * address goes along so limits apply to each student rather than to the whole site.
 */
export async function api<T>(path: string, body?: unknown): Promise<T> {
  // Only for a real visit: never while a page is being prefetched.
  await connection();
  const h = await headers();
  const ip = h.get('x-real-ip') ?? h.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'local';
  const base = process.env.CPGS_API_URL?.replace(/\/+$/, ''), key = process.env.CPGS_API_KEY;
  if (!base || !key) {
    console.error('[api] CPGS_API_URL and CPGS_API_KEY must be set');
    throw new ApiError(UNAVAILABLE, 503);
  }
  let res: Response;
  try {
    res = await fetch(`${base}/api/v1/student-requests${path}`, {
      method: body === undefined ? 'GET' : 'POST',
      headers: { authorization: `Bearer ${key}`, 'x-student-ip': ip, ...(body === undefined ? {} : { 'content-type': 'application/json' }) },
      body: body === undefined ? undefined : JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(40_000),
    });
  } catch (e) {
    console.error('[api] unreachable', path, e);
    throw new ApiError(UNAVAILABLE, 503);
  }
  const json = (await res.json().catch(() => null)) as { data?: T; error?: { message?: string } } | null;
  if (!res.ok || !json?.data) {
    // 401/403 are this site's own set-up problem, not something the student can fix.
    const ours = res.status === 401 || res.status === 403 || res.status >= 500 || !json?.error?.message;
    if (ours) console.error('[api] error', res.status, path, json?.error?.message);
    throw new ApiError(ours ? UNAVAILABLE : json!.error!.message!, res.status);
  }
  return json.data;
}

/** "REQ-26-8F3K9Q2M" from however it was typed, or null. */
export function normaliseRequestNo(input: string) {
  const m = input.toUpperCase().replace(/[^A-Z0-9]/g, '').match(/^REQ(\d{2})([A-Z0-9]{8})$/);
  return m ? `REQ-${m[1]}-${m[2]}` : null;
}
