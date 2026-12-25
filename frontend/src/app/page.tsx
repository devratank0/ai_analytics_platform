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
            Upload CSV or Excel files, verify data quality, review PII-redacted AI context, and export clean Excel and PDF reports in minutes.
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

        <section className="mt-10 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                Sample Dashboard Preview
              </span>
              <h2 className="mt-2 text-xl font-bold tracking-tight text-[#101D35]">
                Verified Analytics Workspace Snapshot
              </h2>
            </div>
            <p className="text-xs text-slate-500">
              Sample preview only — interactive charts and file uploads run in the{" "}
              <Link href="/app" className="font-semibold text-[#2563EB] hover:underline">
                workspace (/app)
              </Link>
              .
            </p>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-3">
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <p className="text-xs font-medium text-slate-500">Total Revenue</p>
              <p className="mt-1 text-2xl font-bold text-[#101D35]">₹4,884,407.10</p>
              <p className="mt-1 text-xs font-medium text-teal-700">Python-verified KPI</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <p className="text-xs font-medium text-slate-500">Total Profit</p>
              <p className="mt-1 text-2xl font-bold text-[#101D35]">₹1,100,397.10</p>
              <p className="mt-1 text-xs font-medium text-teal-700">22.5% margin</p>
            </div>
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <p className="text-xs font-medium text-slate-500">QA Score</p>
              <p className="mt-1 text-2xl font-bold text-teal-700">100%</p>
              <p className="mt-1 text-xs text-slate-500">0 missing · 0 duplicates</p>
            </div>
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <h3 className="text-sm font-semibold text-[#101D35]">Revenue by Category</h3>
              <div className="mt-3 space-y-2.5">
                {[
                  { label: "Electronics", value: "₹2,140,200", pct: "88%" },
                  { label: "Furniture", value: "₹1,512,800", pct: "62%" },
                  { label: "Office Supplies", value: "₹1,231,407", pct: "50%" },
                ].map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700">{row.label}</span>
                      <span className="font-semibold text-[#101D35]">{row.value}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-[#2563EB]"
                        style={{ width: row.pct }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-4">
              <h3 className="text-sm font-semibold text-[#101D35]">Revenue by Region</h3>
              <div className="mt-3 space-y-2.5">
                {[
                  { label: "West", value: "₹1,680,450", pct: "82%" },
                  { label: "East", value: "₹1,325,110", pct: "65%" },
                  { label: "North", value: "₹1,040,920", pct: "51%" },
                  { label: "South", value: "₹837,927", pct: "41%" },
                ].map((row) => (
                  <div key={row.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-slate-700">{row.label}</span>
                      <span className="font-semibold text-[#101D35]">{row.value}</span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-teal-600"
                        style={{ width: row.pct }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mt-8 grid gap-4 sm:grid-cols-3">
          {HIGHLIGHTS.map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
            >
              <h2 className="text-lg font-semibold text-[#101D35]">{item.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
            </div>
          ))}
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-6 text-sm text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <span>Verified Analytics — Deterministic KPI &amp; AI Insights Platform</span>
          <div className="flex gap-5">
            <Link href="/features" className="hover:text-[#101D35]">
              Features
            </Link>
            <Link href="/pricing" className="hover:text-[#101D35]">
              Pricing
            </Link>
            <Link href="/app" className="hover:text-[#101D35]">
              Workspace
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
