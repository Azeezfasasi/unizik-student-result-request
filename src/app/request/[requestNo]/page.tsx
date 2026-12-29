import { Suspense } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { api, ApiError, normaliseRequestNo, type RequestInfo, type RequestStatus } from '@/lib/api';
import { Alert, Amounts, Details, Loading, PageTitle } from '@/components/ui';
import { PayButton, PrintButton, RecheckButton } from './buttons';

export const metadata: Metadata = { title: 'Your request', robots: { index: false }, referrer: 'no-referrer' };

export default function RequestStatusPage({ params }: PageProps<'/request/[requestNo]'>) {
  return <Suspense fallback={<Loading />}><Status params={params} /></Suspense>;
}

const when = (d: string | null) => (d ? new Date(d).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Lagos' }) : null);

const HEADLINE: Record<RequestStatus, [string, string]> = {
  AWAITING_PAYMENT: ['Payment needed', 'This request is not submitted until it is paid for.'],
  PAID: ['Request submitted', 'Your payment is confirmed and the Records Unit has your request.'],
  CONFIRMED: ['Being prepared', 'The Records Unit has checked your payment and is preparing your document.'],
  ISSUED: ['Ready to send', 'Your document has been prepared and is about to be sent.'],
  SENT: ['Sent', 'Your document has been sent.'],
  DECLINED: ['Not completed', 'The Records Unit could not complete this request.'],
};

async function Status({ params }: Pick<PageProps<'/request/[requestNo]'>, 'params'>) {
  const no = normaliseRequestNo((await params).requestNo);
  let r: RequestInfo;
  try {
    if (!no) throw new ApiError('No request was found with this number.', 404);
    r = await api<RequestInfo>(`/${no}`);
  } catch (e) {
    if (!(e instanceof ApiError)) throw e;
    return <><PageTitle title="Your request" /><Alert tone="warning">{e.message} <Link href="/track" className="link">Try another number</Link></Alert></>;
  }
  const [title, text] = HEADLINE[r.status];
  const steps: [string, string | null][] = [['Paid', when(r.paidAt)], ['Payment checked', when(r.confirmedAt)], ['Sent', when(r.sentAt)]];
  const p = r.payment, paid = p?.status === 'successful';

  return (
    <>
      <PageTitle title={title}>{text}</PageTitle>
      <div className="space-y-6">
        <section className="card p-5 sm:p-6">
          <p className="text-xs font-medium tracking-wide text-muted uppercase">Request number</p>
          <p className="font-mono text-xl font-semibold text-navy">{r.requestNo}</p>
          <p className="mb-6 text-xs text-muted print:hidden">Keep this number. You need it to track the request.</p>

          {r.status === 'AWAITING_PAYMENT' && (
            <div className="mb-6 space-y-4 print:hidden">
              {p?.status === 'pending' && !p.needsReview && (
                <><Alert tone="warning">Your last payment has not been confirmed yet. If you were debited, check again in a few minutes instead of paying twice.</Alert><RecheckButton reference={p.reference} /></>
              )}
              {p?.needsReview && <Alert tone="warning">A payment for this request needs to be checked by the Records Unit. Please contact them with your request number and do not pay again.</Alert>}
              {(p?.status === 'failed' || p?.status === 'abandoned') && <Alert tone="danger">Your last payment did not go through.</Alert>}
              {p?.status === 'reversed' && <Alert tone="danger">Your payment was reversed, so this request is unpaid again.</Alert>}
              {!p?.needsReview && (r.toPay ? <><Amounts label={r.document} {...r.toPay} /><PayButton requestNo={r.requestNo} total={r.toPay.total} /></>
                : <Alert tone="warning">Payment is not available at the moment. Please try again later.</Alert>)}
            </div>
          )}
          {r.status === 'DECLINED' && <div className="mb-6"><Alert tone="danger">{r.declinedReason} Contact the CPGS Records Unit about your payment.</Alert></div>}
          {['PAID', 'CONFIRMED', 'ISSUED', 'SENT'].includes(r.status) && (
            <ol className="mb-6 grid gap-2 sm:grid-cols-3 print:hidden">
              {steps.map(([label, at]) => (
                <li key={label} className={`rounded-md px-3 py-2 text-sm ${at ? 'bg-accent-soft text-accent' : 'bg-slate-100 text-slate-600'}`}>
                  <b className="block">{at ? '✓ ' : ''}{label}</b><span className="text-xs">{at ?? 'Waiting'}</span>
                </li>
              ))}
            </ol>
          )}

          <Details items={[
            ['Name', r.name], ['Matric number', r.matricNo], ['Document', r.document], ['Programme', r.programme],
            ['Department', r.department], ['Faculty', r.faculty || '—'], ['Addressed to', r.recipientName], ['Sent to', r.deliverTo.join(', ')],
          ]} />
        </section>

        {paid && p && (
          <section className="card space-y-4 p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3"><h2 className="font-semibold text-navy">Payment receipt</h2><PrintButton /></div>
            <Amounts label={r.document} amount={p.amount} charges={p.charges} total={p.total} />
            <Details items={[['Payment reference', <span key="r" className="font-mono">{p.reference}</span>], ['Paid', when(p.paidAt) ?? '—']]} />
          </section>
        )}
      </div>
    </>
  );
}
