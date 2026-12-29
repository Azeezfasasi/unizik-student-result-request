'use client';

import { useState, useTransition } from 'react';
import { Alert } from '@/components/ui';
import { payRequest, recheckPayment } from '../../actions';

export function PayButton({ requestNo, total }: { requestNo: string; total: string }) {
  const [error, setError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [pending, start] = useTransition();
  const pay = () => start(async () => {
    setError(null);
    const r = await payRequest(requestNo);
    if (!r.ok) setError(r.message);
    else if (r.data.checkoutUrl) { setLeaving(true); window.location.assign(r.data.checkoutUrl); }
  });
  return (
    <div className="space-y-3">
      <button type="button" className="btn-accent" onClick={pay} disabled={pending || leaving}>{pending || leaving ? 'Opening the payment page…' : `Pay ${total}`}</button>
      {error && <Alert tone="danger">{error}</Alert>}
    </div>
  );
}

export function RecheckButton({ reference }: { reference: string }) {
  const [message, setMessage] = useState<string | null>(null);
  const [pending, start] = useTransition();
  const check = () => start(async () => {
    const r = await recheckPayment(reference);
    setMessage(!r.ok ? r.message : r.data.status === 'pending' ? 'Not confirmed yet. It is also checked automatically.' : null);
  });
  return (
    <div className="flex flex-wrap items-center gap-3">
      <button type="button" className="btn-outline" onClick={check} disabled={pending}>{pending ? 'Checking…' : 'Check my payment'}</button>
      {message && <span role="status" className="text-sm text-muted">{message}</span>}
    </div>
  );
}

export const PrintButton = () => <button type="button" className="btn-outline print:hidden" onClick={() => window.print()}>Print</button>;
