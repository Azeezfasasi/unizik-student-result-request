import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { api, ApiError } from '@/lib/api';
import { Alert, Loading, PageTitle } from '@/components/ui';

export const metadata: Metadata = { title: 'Confirming your payment', robots: { index: false } };

/** Where the gateway sends the student back. The gateway itself is asked about the payment; nothing in the address is trusted. */
export default function CallbackPage({ searchParams }: PageProps<'/payment/callback'>) {
  return (
    <>
      <PageTitle title="Confirming your payment" />
      <Suspense fallback={<Loading />}><Confirm searchParams={searchParams} /></Suspense>
    </>
  );
}

async function Confirm({ searchParams }: Pick<PageProps<'/payment/callback'>, 'searchParams'>) {
  const { ref } = await searchParams;
  // Some gateways add "?x=…" even when the address already has a query, gluing it onto ref.
  const reference = String((Array.isArray(ref) ? ref[0] : ref) ?? '').split('?')[0];
  let requestNo: string;
  try {
    ({ requestNo } = await api<{ requestNo: string }>('/confirm', { reference }));
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    return (
      <Alert tone="warning">
        {e.message} If you paid, your payment will be checked again automatically. You can also <Link href="/track" className="link">track your request</Link>.
      </Alert>
    );
  }
  redirect(`/request/${requestNo}`);
}
