import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Use Cases",
  description:
    "See how analysts, retail operators, and small business teams use Verified Analytics Intelligence to clean spreadsheets and track verified KPIs.",
  alternates: {
    canonical: "/use-cases",
  },
};

const USE_CASES = [
  {
    title: "Retail & E-Commerce Sales",
    desc: "Upload order exports to verify total revenue, profit, average order value, top products, and regional performance without manual pivot tables.",
  },
  {
    title: "Spreadsheet Hygiene & QA",
    desc: "Audit messy CSV or Excel files for missing cells, duplicate rows, and inconsistent text casing before feeding data into executive reports.",
  },
  {
    title: "AI-Assisted Executive Summaries",
    desc: "Ask plain-English questions against PII-redacted, deterministic Python context and inspect the Evidence Card behind every answer.",
  },
  {
    title: "Client & Stakeholder Deliverables",
    desc: "Export multi-sheet Excel workbooks and clean PDF summaries straight from one workspace in minutes.",
  },
];

export default function UseCasesPage() {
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

      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight text-[#101D35] sm:text-4xl">
            Use Cases
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            Built for analysts and operators who want repeatable, verified numbers before asking AI to explain what changed.
          </p>
        </div>

        <section className="mt-10 grid gap-5 sm:grid-cols-2">
          {USE_CASES.map((item) => (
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

        <div className="mt-10 flex flex-wrap gap-3">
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
            Explore Features
          </Link>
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
