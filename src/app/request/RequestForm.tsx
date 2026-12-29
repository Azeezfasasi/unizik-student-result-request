'use client';

import { useState, useTransition, type FormEvent, type InputHTMLAttributes } from 'react';
import type { DocumentOption, StudentInfo } from '@/lib/api';
import { Alert, Amounts, Details } from '@/components/ui';
import { lookup, submitRequest } from '../actions';

const STEPS = ['Your record', 'Document and delivery', 'Review and pay'];

export function RequestForm({ documents }: { documents: DocumentOption[] }) {
  const [step, setStep] = useState(0);
  const [student, setStudent] = useState<StudentInfo | null>(null);
  const [recordId, setRecordId] = useState('');
  const [kind, setKind] = useState('');
  const [filled, setFilled] = useState<FormData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  const [pending, start] = useTransition();

  const record = student?.records.find((r) => r.id === recordId);
  const doc = documents.find((d) => d.kind === kind);
  const transcript = kind === 'TRANSCRIPT';
  const value = (k: string) => String(filled?.get(k) ?? '');

  const find = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const matricNo = String(new FormData(e.currentTarget).get('matricNo'));
    setError(null);
    start(async () => {
      const r = await lookup(matricNo);
      if (!r.ok) { setStudent(null); setError(r.message); return; }
      setStudent(r.data);
      setRecordId(r.data.records.find((x) => x.ready)?.id ?? '');
    });
  };

  const pay = () => {
    if (!filled || !student) return;
    filled.set('matricNo', student.matricNo);
    filled.set('recordId', recordId);
    setError(null);
    start(async () => {
      const r = await submitRequest(filled);
      if (!r.ok) { setError(r.message); return; }
      setLeaving(true);
      // Without a checkout address the request is saved; its page offers the payment again.
      window.location.assign(r.data.checkoutUrl ?? `/request/${r.data.requestNo}`);
    });
  };

  return (
    <div className="card p-5 sm:p-6">
      <ol className="mb-6 grid grid-cols-3 gap-2 text-xs">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? 'step' : undefined}
            className={`rounded-md px-3 py-2 font-medium ${i === step ? 'bg-brand text-white' : i < step ? 'bg-accent-soft text-accent' : 'bg-slate-100 text-slate-600'}`}>
            {i + 1}. {s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <>
          <form onSubmit={find} className="flex flex-col gap-3 sm:flex-row sm:items-end">
            <div className="flex-1">
              <label className="label" htmlFor="matricNo">Registration or matric number</label>
              <input id="matricNo" name="matricNo" required minLength={4} maxLength={30} autoComplete="off" defaultValue={student?.matricNo} placeholder="e.g. 2019247001" className="input uppercase" />
            </div>
            <button className="btn-primary" disabled={pending}>{pending ? 'Searching…' : 'Find my record'}</button>
          </form>
          {student && (
            <div className="mt-6 space-y-5 border-t border-line pt-6">
              <Details items={[['Name', <b key="n">{student.surname.toUpperCase()}, {student.otherNames}</b>], ['Matric number', student.matricNo]]} />
              <fieldset className="space-y-3">
                <legend className="label">{student.records.length > 1 ? 'Choose the programme' : 'Programme'}</legend>
                {student.records.map((r) => (
                  <label key={r.id} className={`flex gap-3 rounded-md border p-4 ${r.id === recordId ? 'border-brand bg-brand-soft' : 'border-line'} ${r.ready ? 'cursor-pointer' : 'opacity-70'}`}>
                    <input type="radio" name="record" checked={r.id === recordId} disabled={!r.ready} onChange={() => setRecordId(r.id)} className="mt-1 accent-brand" />
                    <span className="text-sm">
                      <b className="block text-navy">{r.programme}</b>
                      <span className="block">Department of {r.department}</span>
                      <span className="block text-muted">{[r.faculty, r.session].filter(Boolean).join(' · ')}</span>
                      {!r.ready && <span className="mt-1 block text-amber-800">This result is not final yet, so it cannot be requested. Contact the CPGS Records Unit.</span>}
                    </span>
                  </label>
                ))}
              </fieldset>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" className="btn-primary" disabled={!recordId} onClick={() => { setError(null); setStep(1); }}>This is me, continue</button>
                <span className="text-xs text-muted">Something wrong? Contact the Records Unit before you pay.</span>
              </div>
            </div>
          )}
        </>
      )}

      {step === 1 && (
        <form onSubmit={(e) => { e.preventDefault(); setFilled(new FormData(e.currentTarget)); setError(null); setStep(2); }} className="space-y-6">
          <fieldset>
            <legend className="label">What do you need?</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {documents.map((d) => (
                <label key={d.kind} className={`flex gap-3 rounded-md border p-4 text-sm ${d.kind === kind ? 'border-brand bg-brand-soft' : 'border-line'} ${d.available ? 'cursor-pointer' : 'opacity-70'}`}>
                  <input type="radio" name="kind" value={d.kind} required disabled={!d.available} checked={d.kind === kind} onChange={() => setKind(d.kind)} className="mt-0.5 accent-brand" />
                  <span><b className="block text-navy">{d.label}</b><span className="text-muted">{d.available ? d.amount : d.reason}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="grid gap-4 sm:grid-cols-2">
            <legend className="label">Your contact details</legend>
            <Field label="Email" name="email" type="email" autoComplete="email" required defaultValue={value('email')} hint="Your receipt and updates go here." />
            <Field label="Phone" name="phone" type="tel" autoComplete="tel" required defaultValue={value('phone')} placeholder="08031234567" pattern="\+?[0-9 \-]{7,20}" title="Digits only, for example 08031234567" />
          </fieldset>
          {kind && (
            <fieldset key={kind} className="grid gap-4 sm:grid-cols-2">
              <legend className="label">{transcript ? 'Where should the transcript go?' : 'Who is it for?'}</legend>
              <p className="text-sm text-muted sm:col-span-2">
                {transcript ? 'Transcripts are confidential and are sent straight to the receiving institution, not to you.'
                  : 'It is sent to your email. Fill these in only if it should be addressed or also sent to someone else.'}
              </p>
              <Field label={transcript ? 'Institution or organization' : 'Addressed to (optional)'} name="recipientName" required={transcript} minLength={3} maxLength={200} defaultValue={value('recipientName')} placeholder={transcript ? 'e.g. University of Lagos, Admissions Office' : 'Your own name if left blank'} />
              <Field label={transcript ? 'Institution’s email' : 'Also send to (optional)'} name="recipientEmail" type="email" required={transcript} defaultValue={value('recipientEmail')} />
              {transcript && <div className="sm:col-span-2"><label className="label" htmlFor="recipientAddress">Institution’s address (optional)</label><textarea id="recipientAddress" name="recipientAddress" rows={2} maxLength={400} defaultValue={value('recipientAddress')} className="input" /></div>}
              <div className="sm:col-span-2"><Field label="Purpose (optional)" name="purpose" maxLength={200} defaultValue={value('purpose')} placeholder="e.g. Employment, further studies" /></div>
            </fieldset>
          )}
          <div className="flex justify-between">
            <button type="button" className="btn-outline" onClick={() => setStep(0)}>Back</button>
            <button className="btn-primary">Continue</button>
          </div>
        </form>
      )}

      {step === 2 && student && record && doc?.available && (
        <div className="space-y-6">
          <Details items={[
            ['Name', `${student.surname.toUpperCase()}, ${student.otherNames}`], ['Matric number', student.matricNo],
            ['Programme', record.programme], ['Department', record.department], ['Document', doc.label], ['Email', value('email')],
            ['Addressed to', value('recipientName') || 'You'], ['Sent to', transcript ? value('recipientEmail') : [value('email'), value('recipientEmail')].filter(Boolean).join(', ')],
          ]} />
          <Amounts label={doc.label} amount={doc.amount} charges={doc.charges} total={doc.total} />
          <p className="text-sm text-muted">You will be taken to a secure payment page. Your request is submitted when the payment is confirmed.</p>
          <div className="flex justify-between">
            <button type="button" className="btn-outline" disabled={pending || leaving} onClick={() => setStep(1)}>Back</button>
            <button type="button" className="btn-accent" disabled={pending || leaving} onClick={pay}>{pending || leaving ? 'Opening the payment page…' : `Pay ${doc.total}`}</button>
          </div>
        </div>
      )}

      {error && <div className="mt-5"><Alert tone="danger">{error}</Alert></div>}
    </div>
  );
}

function Field({ label, name, hint, ...rest }: { label: string; name: string; hint?: string } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="label" htmlFor={name}>{label}</label>
      <input id={name} name={name} className="input" {...rest} />
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}
