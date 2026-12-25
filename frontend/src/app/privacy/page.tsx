import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Verified Analytics Intelligence handles uploaded CSV and Excel files, PII redaction, and contact inquiries.",
  alternates: {
    canonical: "/privacy",
  },
};

export default function PrivacyPage() {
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
        <article className="rounded-2xl border border-slate-200 bg-white p-8 sm:p-10">
          <h1 className="text-3xl font-bold tracking-tight text-[#101D35] sm:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Last updated: December 2026
          </p>

          <h2 className="mt-8 text-lg font-semibold text-[#101D35]">
            1. Dataset Processing
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            CSV and Excel files uploaded to the analytics workspace are processed for profiling, cleaning, KPI calculation, and report generation. Avoid uploading regulated secrets or unredacted personal credentials during early testing.
          </p>

          <h2 className="mt-6 text-lg font-semibold text-[#101D35]">
            2. AI Context &amp; Privacy Guardrails
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            AI Analyst prompts are designed to rely on aggregated, PII-redacted context rather than raw customer records.
          </p>

          <h2 className="mt-6 text-lg font-semibold text-[#101D35]">
            3. Contact
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Questions about privacy can be sent to{" "}
            <a
              href="mailto:devratank0@gmail.com"
              className="font-medium text-[#2563EB] hover:underline"
            >
              devratank0@gmail.com
            </a>
            .
          </p>
        </article>
      </main>

      <footer className="border-t border-slate-200 bg-white py-6 text-xs text-slate-500">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 sm:px-6">
          <span>Verified Analytics Intelligence</span>
          <div className="flex gap-4">
            <Link href="/privacy" className="font-semibold text-[#101D35]">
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
