'use server';

import { redirect } from 'next/navigation';
import { refresh } from 'next/cache';
import { api, ApiError, normaliseRequestNo, type StudentInfo } from '@/lib/api';

export type Result<T> = { ok: true; data: T } | { ok: false; message: string };

async function attempt<T>(fn: () => Promise<T>): Promise<Result<T>> {
  try {
    return { ok: true, data: await fn() };
  } catch (e) {
    if (e instanceof ApiError) return { ok: false, message: e.message };
    throw e;
  }
}

export async function lookup(matricNo: string) {
  return attempt(() => api<StudentInfo>('/lookup', { matricNo: String(matricNo) }));
}

const FIELDS = ['matricNo', 'recordId', 'kind', 'email', 'phone', 'purpose', 'recipientName', 'recipientAddress', 'recipientEmail'] as const;

/** Everything is checked, and the fee worked out, by the repository: nothing here is trusted. */
export async function submitRequest(fd: FormData) {
  const body = Object.fromEntries(FIELDS.map((k) => [k, String(fd.get(k) ?? '')]));
  return attempt(() => api<{ requestNo: string; checkoutUrl: string | null }>('', body));
}

export async function payRequest(requestNo: string) {
  const no = normaliseRequestNo(String(requestNo));
  if (!no) return { ok: false as const, message: 'That is not a request number.' };
  return attempt(async () => {
    const data = await api<{ checkoutUrl: string | null }>(`/${no}/pay`, {});
    if (!data.checkoutUrl) refresh(); // already paid: show it
    return data;
  });
}

export async function recheckPayment(reference: string) {
  return attempt(async () => {
    const data = await api<{ status: string }>('/confirm', { reference: String(reference) });
    refresh();
    return data;
  });
}

export async function track(_: string | null, fd: FormData): Promise<string | null> {
  const no = normaliseRequestNo(String(fd.get('requestNo') ?? ''));
  if (!no) return 'Enter the request number from your email, for example REQ-26-8F3K9Q2M.';
  redirect(`/request/${no}`);
}
