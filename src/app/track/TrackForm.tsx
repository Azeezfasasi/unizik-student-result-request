'use client';

import { useActionState } from 'react';
import { Alert } from '@/components/ui';
import { track } from '../actions';

export function TrackForm() {
  const [error, action, pending] = useActionState(track, null);
  return (
    <form action={action} className="card space-y-4 p-5 sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label className="label" htmlFor="requestNo">Request number</label>
          <input id="requestNo" name="requestNo" required autoComplete="off" placeholder="REQ-26-8F3K9Q2M" className="input font-mono uppercase" />
        </div>
        <button className="btn-primary" disabled={pending}>{pending ? 'Looking…' : 'Track'}</button>
      </div>
      {error && <Alert tone="danger">{error}</Alert>}
    </form>
  );
}
