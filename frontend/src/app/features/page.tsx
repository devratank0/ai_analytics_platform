import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Features",
  description:
    "Explore deterministic KPI calculations, automated data quality checks, data cleaning, PII-redacted AI Analyst context, and Excel/PDF exports.",
  alternates: {
    canonical: "/features",
  },
};

const FEATURES = [
  {
    title: "Data Profiling & QA Score",
    desc: "Automatically inspect row counts, column types, missing values, duplicates, and get a deterministic quality score before analyzing.",
  },
  {
    title: "Interactive Data Cleaning",
    desc: "Remove duplicate rows, trim whitespace, standardize text casing, and fill missing values with median or mode—then refresh all downstream KPIs.",
  },
  {
    title: "Business Intelligence KPIs",
    desc: "Compute verified revenue, profit, average order value, category performance, and regional breakdowns using Python and Pandas.",
  },
  {
    title: "AI Analyst with Evidence Cards",
    desc: "Ask questions in plain English using PII-redacted, deterministic context so numbers stay grounded and auditable.",
  },
  {
    title: "Excel & PDF Exports",
    desc: "Download clean multi-sheet Excel workbooks and executive PDF summaries directly from your workspace.",
  },
  {
    title: "Explore, Analyze & Business Modes",
    desc: "Switch between data exploration, statistical checks, and executive business tracking inside one three-panel workspace.",
  },
];

export default function FeaturesPage() {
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
            <Link href="/features" className="font-semibold text-[#101D35]">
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

      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-[#101D35] sm:text-4xl">
            Features built for verified analytics
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Every metric is calculated deterministically in Python so you can trust the numbers before asking AI to explain them.
          </p>
        </div>

        <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-6"
            >
              <h2 className="text-base font-semibold text-[#101D35]">
                {item.title}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {item.desc}
              </p>
            </div>
          ))}
        </section>

        <section className="mt-12 rounded-2xl border border-slate-200 bg-white p-8 text-center">
          <h2 className="text-xl font-bold text-[#101D35]">
            Ready to test it on your own CSV or Excel file?
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Open the workspace and run profiling, cleaning, KPIs, and exports in minutes.
          </p>
          <Link
            href="/app"
            className="mt-5 inline-flex rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            Start Analyzing
          </Link>
        </section>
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
