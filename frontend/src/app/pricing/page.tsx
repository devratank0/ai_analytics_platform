import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Simple launch pricing placeholders for Verified Analytics Intelligence — start free and scale as your analytics needs grow.",
  alternates: {
    canonical: "/pricing",
  },
};

const PLANS = [
  {
    name: "Free",
    price: "₹0",
    period: "/month",
    desc: "Try the workspace with your own CSV or Excel datasets.",
    features: [
      "Upload CSV & Excel files",
      "Deterministic profiling & QA score",
      "Interactive data cleaning",
      "Core KPI overview",
    ],
    cta: "Start Free",
    highlight: false,
  },
  {
    name: "Analyze",
    price: "₹399",
    period: "/month",
    desc: "For analysts who need deeper checks and clean exports.",
    features: [
      "Everything in Free",
      "PII-redacted AI Analyst context",
      "Evidence cards with verified JSON",
      "Excel & PDF report downloads",
    ],
    cta: "Start Analyzing",
    highlight: true,
  },
  {
    name: "Business",
    price: "₹999",
    period: "/month",
    desc: "For teams tracking revenue, profit, and category performance.",
    features: [
      "Everything in Analyze",
      "Category & region KPI breakdowns",
      "Higher monthly dataset limits",
      "Priority email support",
    ],
    cta: "Open Workspace",
    highlight: false,
  },
  {
    name: "Team",
    price: "₹2,999",
    period: "/month",
    desc: "Placeholder tier for future shared workspaces and controls.",
    features: [
      "Everything in Business",
      "Shared team workflows (planned)",
      "Custom usage quotas (planned)",
      "Dedicated onboarding",
    ],
    cta: "Contact Us",
    highlight: false,
  },
];

export default function PricingPage() {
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
            <Link href="/pricing" className="font-semibold text-[#101D35]">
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
            Simple, transparent pricing
          </h1>
          <p className="mt-3 text-base leading-relaxed text-slate-600">
            These launch tiers are early validation plans. Payments are not enabled yet—use the workspace for free while we finalize paid quotas.
          </p>
        </div>

        <section className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {PLANS.map((plan) => (
            <div
              key={plan.name}
              className={`flex flex-col rounded-xl border bg-white p-6 ${
                plan.highlight
                  ? "border-[#2563EB] ring-1 ring-[#2563EB]"
                  : "border-slate-200"
              }`}
            >
              <h2 className="text-base font-semibold text-[#101D35]">
                {plan.name}
              </h2>
              <div className="mt-3 flex items-baseline gap-1">
                <span className="text-3xl font-bold text-[#101D35]">
                  {plan.price}
                </span>
                <span className="text-xs text-slate-500">{plan.period}</span>
              </div>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {plan.desc}
              </p>
              <ul className="mt-5 flex-1 space-y-2 text-sm text-slate-700">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <span className="mt-0.5 text-teal-600">•</span>
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
              <Link
                href={plan.name === "Team" ? "/contact" : "/app"}
                className={`mt-6 inline-flex justify-center rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                  plan.highlight
                    ? "bg-[#2563EB] text-white hover:bg-blue-700"
                    : "border border-slate-300 bg-white text-[#101D35] hover:bg-slate-50"
                }`}
              >
                {plan.cta}
              </Link>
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
