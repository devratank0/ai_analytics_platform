import Link from "next/link";

const HIGHLIGHTS = [
  {
    title: "Deterministic KPIs",
    desc: "Revenue, profit, and transaction metrics come from Python calculations—never guessed by an LLM.",
  },
  {
    title: "Quality & PII Checks",
    desc: "Inspect missing values, duplicates, and sensitive columns before sharing prompts or exports.",
  },
  {
    title: "Excel & PDF Reports",
    desc: "Export multi-sheet workbooks and executive summaries straight from your workspace.",
  },
];

export default function HomePage() {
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

      <main className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <section className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm sm:p-12">
          <span className="inline-flex rounded-full bg-teal-50 px-3 py-1 text-xs font-semibold text-teal-700">
            Verified Analytics Intelligence
          </span>
          <h1 className="mt-4 max-w-3xl text-3xl font-bold tracking-tight text-[#101D35] sm:text-5xl">
            Your Data. Your Questions. Verified Answers.
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
            Upload CSV or Excel files, verify data quality, review PII-redacted AI context, and export reports while keeping your existing analytics workspace intact.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/app"
              className="rounded-lg bg-[#2563EB] px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Start Analyzing
            </Link>
            <Link
              href="/features"
              className="rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#101D35] transition hover:bg-slate-50"
            >
              Explore Features
            </Link>
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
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
