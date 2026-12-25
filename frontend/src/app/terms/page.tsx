import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "Terms of Service for using Verified Analytics Intelligence.",
  alternates: {
    canonical: "/terms",
  },
};

export default function TermsPage() {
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
            Terms of Service
          </h1>
          <p className="mt-2 text-xs text-slate-500">
            Last updated: December 2026
          </p>

          <h2 className="mt-8 text-lg font-semibold text-[#101D35]">
            1. Use of the Service
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Verified Analytics Intelligence is provided to help you profile, clean, and analyze CSV and Excel datasets. You agree not to upload illegal content, malware, or data you do not have permission to process.
          </p>

          <h2 className="mt-6 text-lg font-semibold text-[#101D35]">
            2. Analytics &amp; Verification
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            While KPIs are calculated deterministically using Python, you remain responsible for reviewing results before making business, financial, or legal decisions.
          </p>

          <h2 className="mt-6 text-lg font-semibold text-[#101D35]">
            3. Availability
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            Features and pricing tiers may change as the platform evolves during early launch.
          </p>

          <h2 className="mt-6 text-lg font-semibold text-[#101D35]">
            4. Contact
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600">
            For questions about these terms, email{" "}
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
            <Link href="/privacy" className="hover:text-[#101D35]">
              Privacy
            </Link>
            <Link href="/terms" className="font-semibold text-[#101D35]">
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
