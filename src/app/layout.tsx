import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Image from "next/image";
import Link from "next/link";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: { default: "Request a result or transcript · UNIZIK CPGS", template: "%s · UNIZIK CPGS" },
  description:
    "Request and pay for a statement of result or academic transcript from the College of Postgraduate Studies, Nnamdi Azikiwe University, Awka.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en-NG"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col font-sans">
        <header className="bg-navy print:hidden">
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <Link href="/" className="flex items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-white">
                <Image src="/uniziktransparent.png" alt="" width={448} height={557} priority className="h-[78%] w-auto" />
              </span>
              <span className="leading-tight">
                <span className="block text-sm font-bold tracking-wide text-white">UNIZIK CPGS</span>
                <span className="block text-xs text-slate-300">Results and transcripts</span>
              </span>
            </Link>
            <nav className="flex items-center gap-2 text-sm">
              <Link href="/track" className="rounded-md px-3 py-2 text-slate-200 hover:text-white">Track</Link>
              <Link href="/request" className="btn-primary">Request</Link>
            </nav>
          </div>
        </header>
        <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-8 sm:px-6 sm:py-10">{children}</main>
        <footer className="border-t border-line bg-white print:hidden">
          <p className="mx-auto max-w-4xl px-4 py-6 text-xs text-muted sm:px-6">
            © College of Postgraduate Studies, Nnamdi Azikiwe University, Awka.
          </p>
        </footer>
      </body>
    </html>
  );
}
