import Link from "next/link";

const STEPS = [
  ["Find your record", "Enter your registration or matric number. Your name, programme, department and faculty are filled in for you."],
  ["Choose and pay", "Pick a statement of result or a transcript, say where it should go, and pay online."],
  ["We send it", "The Records Unit confirms your payment, then prepares the document and sends it."],
];

export default function Home() {
  return (
    <>
      <h1 className="max-w-2xl text-3xl font-semibold tracking-tight text-navy sm:text-4xl">
        Request your postgraduate result or transcript
      </h1>
      <p className="mt-3 max-w-2xl text-muted">
        For graduates of the College of Postgraduate Studies, Nnamdi Azikiwe University. All you need is your
        registration or matric number and a way to pay.
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        <Link href="/request" className="btn-primary px-6 py-3">Start a request</Link>
        <Link href="/track" className="btn-outline px-6 py-3">Track a request</Link>
      </div>
      <ol className="mt-12 grid gap-4 sm:grid-cols-3">
        {STEPS.map(([title, text], i) => (
          <li key={title} className="card p-5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full bg-brand-soft text-sm font-semibold text-brand">{i + 1}</span>
            <h2 className="mt-3 font-semibold text-navy">{title}</h2>
            <p className="mt-1 text-sm text-muted">{text}</p>
          </li>
        ))}
      </ol>
      <p className="mt-6 text-sm text-muted">
        A request is submitted only when its payment is complete. Nothing is prepared before then.
      </p>
    </>
  );
}
