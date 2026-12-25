import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "AI Data Analyst",
  description:
    "Ask questions about your CSV or Excel data using PII-redacted, deterministic Python context and verifiable Evidence Cards.",
  alternates: {
    canonical: "/ai-data-analyst",
  },
};

export default function AiDataAnalystPage() {
  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-md bg-[#101D35] text-xs font-bold text-white">
              VA
            </span>
            <span className="text-sm font-bold tracking-tight text-[#101D35]">
              Verified Analytics
            </span>
          </Link>
          <nav className="flex items-center gap-5 text-sm font-medium text-slate-600">
            <Link href="/features" className="hover:text-[#101D35]">
              Features
            </Link>
            <Link href="/pricing" className="hover:text-[#101D35]">
              Pricing
            </Link>
            <Link
              href="/app"
              className="rounded-lg bg-[#2563EB] px-4 py-2 text-white transition hover:bg-blue-700"
            >
              Start Analyzing
            </Link>
          </nav>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-14 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10">
          <h1 className="text-3xl font-bold tracking-tight text-[#101D35] sm:text-4xl">
            AI Data Analyst backed by verified math
          </h1>
          <p className="mt-4 text-base leading-relaxed text-slate-600">
            Stop trusting guesses from raw spreadsheet prompts. Our AI Analyst reads deterministic KPIs, quality scores, and grouped summary tables generated in Python—so every explanation stays grounded in your real numbers.
          </p>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h2 className="text-base font-semibold text-[#101D35]">
                Grounded Evidence Cards
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Inspect the exact structured JSON context sent to the AI model before trusting or sharing an insight.
              </p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-5">
              <h2 className="text-base font-semibold text-[#101D35]">
                PII Redaction First
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Sensitive columns are flagged and redacted automatically before building prompts for the AI Analyst.
              </p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/app"
              className="inline-flex rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Start Analyzing
            </Link>
            <Link
              href="/features"
              className="inline-flex rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#101D35] transition hover:bg-slate-50"
            >
              All Features
            </Link>
          </div>
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <span>Verified Analytics Intelligence</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="hover:text-[#101D35]">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-[#101D35]">
              Terms
            </Link>
            <Link href="/contact" className="hover:text-[#101D35]">
              Contact
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
