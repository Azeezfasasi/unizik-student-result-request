import type { ReactNode } from 'react';

export function Alert({ tone = 'brand', children }: { tone?: 'brand' | 'success' | 'warning' | 'danger'; children: ReactNode }) {
  const cls = {
    brand: 'border-brand/30 bg-brand-soft text-navy', success: 'border-accent/30 bg-accent-soft text-accent',
    warning: 'border-amber-300 bg-amber-50 text-amber-900', danger: 'border-red-300 bg-red-50 text-red-800',
  }[tone];
  return <div role={tone === 'danger' ? 'alert' : 'status'} className={`rounded-md border px-4 py-3 text-sm ${cls}`}>{children}</div>;
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6">
      <h1 className="text-2xl font-semibold tracking-tight text-navy">{title}</h1>
      {children && <p className="mt-1 text-sm text-muted">{children}</p>}
    </div>
  );
}

export function Details({ items }: { items: [string, ReactNode][] }) {
  return (
    <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
      {items.map(([k, v]) => (
        <div key={k}><dt className="text-xs font-medium tracking-wide text-muted uppercase">{k}</dt><dd className="mt-1 text-sm break-words">{v}</dd></div>
      ))}
    </dl>
  );
}

export function Amounts({ label, amount, charges, total }: { label: string; amount: string; charges: string | null; total: string }) {
  return (
    <table className="table rounded-md border border-line">
      <tbody>
        <tr><td>{label}</td><td className="text-right tabular-nums">{amount}</td></tr>
        {charges && <tr><td className="text-muted">Payment processing charge</td><td className="text-right tabular-nums">{charges}</td></tr>}
        <tr className="bg-brand-soft font-semibold text-navy"><td>Total</td><td className="text-right tabular-nums">{total}</td></tr>
      </tbody>
    </table>
  );
}

export const Loading = () => (
  <div className="card h-72 animate-pulse bg-slate-100" aria-busy="true" aria-label="Loading" />
);
