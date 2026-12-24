import Link from "next/link";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { AuditCard } from "@/components/AuditCard";

const FEATURES = [
  {
    title: "Automated Profiling & Cleaning",
    desc: "Detect missing cells, exact duplicates, whitespace issues, and inconsistent casing across CSV and Excel files in seconds.",
  },
  {
    title: "Data Quality Gate",
    desc: "Every dataset receives an objective quality score and APPROVED, REVIEW REQUIRED, or NOT APPROVED status before analysis.",
  },
  {
    title: "Human-Approved Cleaning",
    desc: "Review every proposed fix before it runs. Keep full audit logs and never silently mutate your raw business records.",
  },
  {
    title: "Deterministic Python Engine",
    desc: "Revenue, profit, outliers, and KPIs are computed strictly in Python — the AI explains verified numbers instead of inventing them.",
  },
  {
    title: "PII-Redacted AI Analyst",
    desc: "Sensitive columns are flagged and redacted automatically before building grounded prompts for plain-English explanations.",
  },
  {
    title: "Excel & PDF Exports",
    desc: "Download multi-sheet Excel workbooks (with cleaning logs) and executive PDF summaries ready for leadership review.",
  },
];

const MODES = [
  {
    name: "Explore Mode",
    badge: "General Discovery",
    desc: "Rapid data profiling, distributions, missing value checks, and outlier detection for any CSV or Excel upload.",
  },
  {
    name: "Analyze Mode",
    badge: "Structured QA",
    desc: "Guided cleaning approvals, quality scoring, correlations, and transparent analytical evidence.",
  },
  {
    name: "Business Mode",
    badge: "Executive KPIs",
    desc: "Schema-aware revenue, profit, category, region, product, and monthly performance breakdowns.",
  },
];

const PRICING = [
  { name: "Free", price: "₹0", note: "Try profiling, cleaning & KPI previews", cta: "Start Free" },
  { name: "Analyze", price: "₹399/mo", note: "Higher limits, QA history & exports", cta: "Start Analysing", featured: true },
  { name: "Business", price: "₹999/mo", note: "Full Business Mode & executive PDFs", cta: "Go Business" },
  { name: "Team", price: "₹2,999/mo", note: "Shared workspaces, seats & API access", cta: "Contact Us" },
];

const FAQS = [
  {
    q: "Does the AI ever invent numbers?",
    a: "No. Every KPI, sum, average, outlier bound, and QA score is calculated deterministically by our Python analytics_core engine. The AI only interprets those verified tables.",
  },
  {
    q: "What file formats are supported?",
    a: "You can upload CSV (.csv) and Excel (.xlsx, .xls) files in Explore, Analyze, and Business modes.",
  },
  {
    q: "Is my data safe when using AI insights?",
    a: "Potential PII columns are flagged and redacted before generating AI prompts. Only aggregated summary tables are serialized for explanation.",
  },
];

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[#F1F5F9] text-slate-900">
      <Navbar />

      <main>
        {/* Hero */}
        <section className="bg-[#101D35] text-white">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:py-24">
            <p className="inline-flex rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-[#14B8A6]">
              Verified Analytics Intelligence
            </p>
            <h1 className="mt-5 max-w-3xl text-4xl font-extrabold tracking-tight sm:text-5xl">
              Your Data. Your Questions. Verified Answers.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
              Turn raw spreadsheets into clean, validated, and actionable insights.
              Analyze data, uncover business opportunities, and generate professional
              reports through one intelligent workspace.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/app"
                className="rounded-lg bg-[#2563EB] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
              >
                Start Analysing
              </Link>
              <a
                href="#features"
                className="rounded-lg border border-white/25 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Explore the Platform
              </a>
            </div>
          </div>
        </section>

        {/* Verified Analytics Audit Card */}
        <section id="audit-card" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#2563EB]">
                Zero-Hallucination Evidence
              </p>
              <h2 className="mt-2 text-3xl font-bold text-[#101D35]">
                Every insight comes with a Verified Audit Card
              </h2>
              <p className="mt-4 text-slate-600">
                Upload your data. Verify its quality. Understand what it means. Make
                better decisions. Unlike black-box chat tools, every finding shows the
                exact formula, supporting records, and Python-computed result.
              </p>
            </div>
            <AuditCard
              dataset="retail_sales_dataset.xlsx"
              issue="2 exact duplicates & 5 missing cells detected"
              formula="Net Revenue = Quantity × Unit Price × (1 - Discount %)"
              supportingRecords="250 cleaned records across 4 categories"
              verifiedResult="₹4,884,407.10"
              aiExplanation="Electronics drives the largest share of verified revenue, led by Laptop sales across 18 transactions."
              recommendedAction="Audit discount tiers on high-volume SKUs before the next quarterly campaign."
            />
          </div>
        </section>

        {/* Features */}
        <section id="features" className="border-y border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-3xl font-bold text-[#101D35]">Built for trustworthy analytics</h2>
            <p className="mt-2 max-w-2xl text-slate-600">
              Deterministic calculations, automated quality gates, and executive-ready
              exports working together in one workflow.
            </p>
            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((f) => (
                <div
                  key={f.title}
                  className="rounded-xl border border-slate-200 bg-slate-50/60 p-6 transition hover:border-[#2563EB]/40 hover:bg-white"
                >
                  <h3 className="text-base font-bold text-[#101D35]">{f.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Modes */}
        <section id="modes" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold text-[#101D35]">One platform. Three modes.</h2>
          <p className="mt-2 text-slate-600">
            Upload your own CSV or Excel dataset in any mode — modes adapt workflows,
            defaults, and KPIs to your goal.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {MODES.map((m) => (
              <div key={m.name} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                <span className="rounded-full bg-teal-50 px-2.5 py-1 text-xs font-semibold text-[#14B8A6]">
                  {m.badge}
                </span>
                <h3 className="mt-4 text-xl font-bold text-[#101D35]">{m.name}</h3>
                <p className="mt-2 text-sm text-slate-600">{m.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="border-y border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 className="text-3xl font-bold text-[#101D35]">Simple, transparent pricing</h2>
            <p className="mt-2 text-slate-600">Start free while we roll out workspace plans.</p>
            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {PRICING.map((p) => (
                <div
                  key={p.name}
                  className={`flex flex-col rounded-2xl border p-6 ${
                    p.featured
                      ? "border-[#2563EB] bg-blue-50/40 shadow-sm"
                      : "border-slate-200 bg-white"
                  }`}
                >
                  <h3 className="text-base font-bold text-[#101D35]">{p.name}</h3>
                  <p className="mt-2 text-3xl font-extrabold text-[#101D35]">{p.price}</p>
                  <p className="mt-2 flex-1 text-sm text-slate-600">{p.note}</p>
                  <Link
                    href="/app"
                    className={`mt-6 rounded-lg px-4 py-2 text-center text-sm font-semibold ${
                      p.featured
                        ? "bg-[#2563EB] text-white hover:bg-blue-700"
                        : "bg-slate-100 text-[#101D35] hover:bg-slate-200"
                    }`}
                  >
                    {p.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Security & FAQ */}
        <section id="security" className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="rounded-2xl border border-slate-200 bg-[#101D35] p-8 text-white">
            <h2 className="text-2xl font-bold">Privacy & Security First</h2>
            <p className="mt-2 max-w-2xl text-sm text-slate-300">
              PII columns are flagged and redacted prior to AI prompt serialization.
              Analytics run in isolated Python services with zero secret keys exposed
              in the browser.
            </p>
          </div>

          <div id="faq" className="mt-12 grid gap-6 md:grid-cols-3">
            {FAQS.map((item) => (
              <div key={item.q} className="rounded-xl border border-slate-200 bg-white p-6">
                <h3 className="text-sm font-bold text-[#101D35]">{item.q}</h3>
                <p className="mt-2 text-sm text-slate-600">{item.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
