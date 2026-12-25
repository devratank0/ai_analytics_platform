"use client";

import React, { useState } from "react";
import Link from "next/link";
import { analyticsApi } from "@/lib/api";
import type {
  AIPromptResponse,
  BusinessKPIResponse,
  CleanResponse,
  ProfileResponse,
  WorkspaceMode,
} from "@/lib/types";

type NavSection =
  | "overview"
  | "ai"
  | "quality"
  | "cleaning"
  | "business"
  | "exports";

const NAV_GROUPS: {
  label: string;
  items: { id: NavSection; label: string; icon: React.ReactNode }[];
}[] = [
  {
    label: "Core",
    items: [
      {
        id: "overview",
        label: "Overview",
        icon: (
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="3" y="3" width="7" height="7" rx="1.5" />
            <rect x="14" y="3" width="7" height="7" rx="1.5" />
            <rect x="3" y="14" width="7" height="7" rx="1.5" />
            <rect x="14" y="14" width="7" height="7" rx="1.5" />
          </svg>
        ),
      },
      {
        id: "ai",
        label: "AI Analyst",
        icon: (
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
            <path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z" />
          </svg>
        ),
      },
    ],
  },
  {
    label: "Data Prep",
    items: [
      {
        id: "quality",
        label: "Data Quality",
        icon: (
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z" />
            <path d="M9 12l2 2 4-4" />
          </svg>
        ),
      },
      {
        id: "cleaning",
        label: "Data Cleaning",
        icon: (
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 6h16M7 12h10M10 18h4" />
          </svg>
        ),
      },
    ],
  },
  {
    label: "Intelligence",
    items: [
      {
        id: "business",
        label: "Business Intelligence",
        icon: (
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
          </svg>
        ),
      },
      {
        id: "exports",
        label: "Reports & Exports",
        icon: (
          <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
          </svg>
        ),
      },
    ],
  },
];

const MODES: { id: WorkspaceMode; label: string; desc: string }[] = [
  { id: "explore", label: "Explore", desc: "Profiling, missing values & outliers" },
  { id: "analyze", label: "Analyze", desc: "QA scoring & human-approved cleaning" },
  { id: "business", label: "Business", desc: "Revenue, profit & category KPIs" },
];

const SUGGESTED_QUESTIONS = [
  "What drives the most revenue and profit?",
  "Which region has the highest average order value?",
  "Are there any data quality risks I should fix first?",
];

function formatValue(metric: string, value: number | null): string {
  if (value === null || Number.isNaN(value)) return "N/A";
  if (metric.includes("Revenue") || metric.includes("Profit")) {
    return `₹${value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

function StatusBadge({ status }: { status: string }) {
  const s = status.toUpperCase();
  const styles =
    s === "PASS" || s === "APPROVED"
      ? "bg-teal-50 text-teal-700 border-teal-200"
      : s === "FAIL" || s === "ERROR"
      ? "bg-red-50 text-red-700 border-red-200"
      : "bg-amber-50 text-amber-700 border-amber-200";
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${styles}`}>
      {status}
    </span>
  );
}

function parsePromptSections(preview: string): { title: string; body: string }[] {
  const lines = preview.split("\n");
  const sections: { title: string; body: string }[] = [];
  let currentTitle = "Grounded Context";
  let buffer: string[] = [];

  for (const line of lines) {
    const headerMatch =
      line.match(/^#{1,3}\s+(.+)$/) || line.match(/^([A-Z][A-Z\s_]{2,}):\s*$/);
    if (headerMatch) {
      if (buffer.join("\n").trim()) {
        sections.push({ title: currentTitle, body: buffer.join("\n").trim() });
      }
      currentTitle = headerMatch[1].trim();
      buffer = [];
    } else {
      buffer.push(line);
    }
  }
  if (buffer.join("\n").trim()) {
    sections.push({ title: currentTitle, body: buffer.join("\n").trim() });
  }
  return sections.length > 0 ? sections : [{ title: "Prompt Preview", body: preview }];
}

function formatEvidenceBody(body: string): string {
  const jsonStart = body.indexOf("{");
  if (jsonStart === -1) return body;
  const prefix = body.slice(0, jsonStart).trim();
  const rawJson = body.slice(jsonStart).trim();
  try {
    const parsed = JSON.parse(rawJson);
    const pretty = JSON.stringify(parsed, null, 2);
    return prefix ? `${prefix}\n\n${pretty}` : pretty;
  } catch {
    return body;
  }
}

function EvidenceCard({ title, body }: { title: string; body: string }) {
  const formatted = formatEvidenceBody(body);
  return (
    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-4">
      <div className="flex items-center justify-between gap-2 border-b border-slate-200/80 pb-2">
        <h3 className="text-xs font-semibold uppercase tracking-wider text-[#101D35]">
          {title}
        </h3>
        <span className="rounded-full border border-teal-200 bg-teal-50 px-2 py-0.5 text-[10px] font-semibold text-teal-700">
          VERIFIED
        </span>
      </div>
      <pre className="mt-2.5 max-h-80 overflow-auto whitespace-pre-wrap font-mono text-xs leading-relaxed text-slate-700">
        {formatted}
      </pre>
    </div>
  );
}

export default function WorkspacePage() {
  const [mode, setMode] = useState<WorkspaceMode>("business");
  const [section, setSection] = useState<NavSection>("overview");
  const [file, setFile] = useState<File | null>(null);
  const [fillMissing, setFillMissing] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [contextOpen, setContextOpen] = useState(true);

  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [cleanResult, setCleanResult] = useState<CleanResponse | null>(null);
  const [business, setBusiness] = useState<BusinessKPIResponse | null>(null);

  const [question, setQuestion] = useState("What drives the most revenue and profit?");
  const [aiResult, setAiResult] = useState<AIPromptResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [exporting, setExporting] = useState<"excel" | "pdf" | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  async function runAnalysis(selectedFile: File, shouldFillMissing = fillMissing) {
    setLoading(true);
    setError(null);
    setExportSuccess(null);
    try {
      const [p, c, b] = await Promise.all([
        analyticsApi.profile(selectedFile),
        analyticsApi.clean(selectedFile, { fillMissing: shouldFillMissing }),
        analyticsApi.businessKpis(selectedFile),
      ]);
      setProfile(p);
      setCleanResult(c);
      setBusiness(b);
    } catch (err) {
      setError(
        err instanceof Error
          ? `${err.message}. Check that the FastAPI backend is reachable.`
          : "Failed to connect to the FastAPI backend."
      );
    } finally {
      setLoading(false);
    }
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0] || null;
    if (!f) return;
    setFile(f);
    setAiResult(null);
    void runAnalysis(f);
  }

  async function handleAskAI(customQuestion?: string) {
    const q = (customQuestion ?? question).trim();
    if (!file || !q) return;
    setQuestion(q);
    setAiLoading(true);
    setError(null);
    try {
      const res = await analyticsApi.aiPrompt(file, q);
      setAiResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to build AI prompt.");
    } finally {
      setAiLoading(false);
    }
  }

  async function handleExport(kind: "excel" | "pdf") {
    if (!file) return;
    setExporting(kind);
    setError(null);
    setExportSuccess(null);
    try {
      const blob =
        kind === "excel"
          ? await analyticsApi.downloadExcel(file)
          : await analyticsApi.downloadPdf(file);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download =
        kind === "excel"
          ? "AI_Data_Analytics_Final_Report.xlsx"
          : "AI_Data_Analytics_Summary.pdf";
      a.click();
      URL.revokeObjectURL(url);
      setExportSuccess(
        kind === "excel"
          ? "Excel workbook downloaded successfully."
          : "Executive PDF summary downloaded successfully."
      );
    } catch (err) {
      setError(
        err instanceof Error ? err.message : `Failed to export ${kind.toUpperCase()}.`
      );
    } finally {
      setExporting(null);
    }
  }

  const totalMissing = profile
    ? profile.profile.reduce((sum, col) => sum + col.Missing_Count, 0)
    : 0;

  const sectionTitle =
    NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === section)?.label ??
    "Overview";

  return (
    <div className="flex min-h-screen flex-col bg-[#F1F5F9] text-slate-900">
      {/* Top Header */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
        <div className="flex min-w-0 items-center gap-3">
          <Link href="/" className="flex shrink-0 items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#101D35] text-xs font-bold text-white">
              VA
            </span>
            <span className="text-sm font-bold tracking-tight text-[#101D35]">
              Verified Analytics
            </span>
          </Link>
          <span className="hidden h-4 w-px bg-slate-200 sm:inline-block" />
          <span className="hidden truncate text-xs font-medium text-slate-500 sm:inline-block">
            {file ? file.name : "Workspace"}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="hidden items-center gap-1 rounded-lg bg-slate-100 p-1 sm:flex">
            {MODES.map((m) => (
              <button
                key={m.id}
                onClick={() => setMode(m.id)}
                title={m.desc}
                className={`rounded-md px-3 py-1 text-xs font-semibold transition ${
                  mode === m.id
                    ? "bg-[#101D35] text-white shadow-sm"
                    : "text-slate-600 hover:text-[#101D35]"
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => setContextOpen((v) => !v)}
            className="hidden rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-[#101D35] lg:inline-flex"
            title="Toggle Dataset Context panel"
          >
            {contextOpen ? "Hide Context" : "Show Context"}
          </button>
        </div>
      </header>

      {/* 3-Panel Body */}
      <div
        className={`grid flex-1 grid-cols-1 transition-all ${
          contextOpen
            ? "lg:grid-cols-[232px_1fr_288px]"
            : "lg:grid-cols-[232px_1fr]"
        }`}
      >
        {/* Left Sidebar */}
        <aside className="flex flex-col border-b border-slate-200 bg-white p-3 lg:border-b-0 lg:border-r">
          <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col lg:gap-4">
            {NAV_GROUPS.map((group) => (
              <div key={group.label} className="flex flex-row gap-1 lg:flex-col">
                <p className="hidden px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 lg:block">
                  {group.label}
                </p>
                {group.items.map((item) => {
                  const active = section === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setSection(item.id)}
                      className={`flex items-center gap-2.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-left text-sm font-medium transition ${
                        active
                          ? "bg-blue-50 text-[#2563EB]"
                          : "text-slate-600 hover:bg-slate-50 hover:text-[#101D35]"
                      }`}
                    >
                      <span className={active ? "text-[#2563EB]" : "text-slate-400"}>
                        {item.icon}
                      </span>
                      {item.label}
                    </button>
                  );
                })}
              </div>
            ))}
          </nav>

          <div className="mt-auto hidden border-t border-slate-100 pt-4 lg:block">
            <label className="block cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-center transition hover:border-[#2563EB] hover:bg-blue-50/40">
              <span className="block text-xs font-semibold text-[#101D35]">
                {file ? "Replace Dataset" : "Upload CSV / Excel"}
              </span>
              <span className="mt-1 block text-[11px] text-slate-500">
                .csv, .xlsx, .xls
              </span>
              <input
                type="file"
                accept=".csv,.xlsx,.xls"
                onChange={handleFileChange}
                className="sr-only"
              />
            </label>
          </div>
        </aside>

        {/* Center Workspace */}
        <main className="min-w-0 p-4 sm:p-6">
          {file && (
            <div className="mb-5 flex flex-wrap items-start justify-between gap-2 pt-0.5">
              <div>
                <h1 className="text-lg font-semibold tracking-tight text-[#101D35]">
                  {sectionTitle}
                </h1>
                <p className="text-xs text-slate-500">
                  Your Data. Your Questions. Verified Answers.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#101D35] transition hover:bg-slate-50 lg:hidden">
                  <span>Replace Dataset</span>
                  <input
                    type="file"
                    accept=".csv,.xlsx,.xls"
                    onChange={handleFileChange}
                    className="sr-only"
                  />
                </label>
                {cleanResult && (
                  <StatusBadge status={`${cleanResult.quality_score}% · ${cleanResult.qa_status}`} />
                )}
              </div>
            </div>
          )}

          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {!file && (
            <div className="flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <span className="rounded-full bg-teal-50 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-teal-700">
                {mode.toUpperCase()} MODE
              </span>
              <h1 className="mt-3 text-xl font-bold text-[#101D35]">
                Upload a CSV or Excel dataset to start
              </h1>
              <p className="mt-2 max-w-md text-sm text-slate-600">
                Every calculation runs deterministically through your FastAPI Python backend — zero hallucinated numbers.
              </p>
              <label className="mt-6 cursor-pointer rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700">
                Choose File
                <input
                  type="file"
                  accept=".csv,.xlsx,.xls"
                  onChange={handleFileChange}
                  className="sr-only"
                />
              </label>
            </div>
          )}

          {loading && (
            <div className="rounded-xl border border-slate-200 bg-white p-10 text-center">
              <div className="mx-auto mb-3 h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-[#2563EB]" />
              <p className="text-sm font-medium text-[#101D35]">
                Analyzing dataset…
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Running profiling, data cleaning, QA gate, and KPI engine.
              </p>
            </div>
          )}

          {file && !loading && profile && cleanResult && business && (
            <div className="space-y-5">
              {(section === "overview" || section === "business") && (
                <>
                  <div className="grid gap-3.5 sm:grid-cols-2 xl:grid-cols-3">
                    {business.business_kpis.map((kpi) => (
                      <div
                        key={kpi.Metric}
                        className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(16,29,53,0.04)] transition hover:border-slate-300"
                      >
                        <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
                          {kpi.Metric}
                        </p>
                        <p className="mt-1.5 text-xl font-bold tabular-nums text-[#101D35]">
                          {formatValue(kpi.Metric, kpi.Value)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {business.category_performance.length > 0 && (
                    <div className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(16,29,53,0.04)]">
                      <div className="border-b border-slate-100 px-5 py-3.5">
                        <h2 className="text-sm font-semibold text-[#101D35]">
                          Category Performance
                        </h2>
                      </div>
                      <div className="overflow-x-auto px-5 py-2">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            <tr>
                              <th className="py-2.5 pr-4">Category</th>
                              <th className="py-2.5 pr-4 text-right">Txns</th>
                              <th className="py-2.5 pr-4 text-right">Revenue</th>
                              <th className="py-2.5 text-right">Profit</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {business.category_performance.map((row, i) => {
                              const label = String(Object.values(row)[0] ?? `Row ${i + 1}`);
                              return (
                                <tr key={label} className="hover:bg-slate-50/70">
                                  <td className="py-2.5 pr-4 font-medium text-[#0F172A]">
                                    {label}
                                  </td>
                                  <td className="py-2.5 pr-4 text-right tabular-nums text-slate-600">
                                    {row.Transactions}
                                  </td>
                                  <td className="py-2.5 pr-4 text-right tabular-nums text-slate-700">
                                    {formatValue("Revenue", row.Revenue)}
                                  </td>
                                  <td className="py-2.5 text-right tabular-nums font-medium text-teal-700">
                                    {formatValue("Profit", row.Profit)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {section === "business" && business.region_performance.length > 0 && (
                    <div className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(16,29,53,0.04)]">
                      <div className="border-b border-slate-100 px-5 py-3.5">
                        <h2 className="text-sm font-semibold text-[#101D35]">
                          Region Performance
                        </h2>
                      </div>
                      <div className="overflow-x-auto px-5 py-2">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                            <tr>
                              <th className="py-2.5 pr-4">Region</th>
                              <th className="py-2.5 pr-4 text-right">Txns</th>
                              <th className="py-2.5 pr-4 text-right">Revenue</th>
                              <th className="py-2.5 text-right">Profit</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {business.region_performance.map((row, i) => {
                              const rawLabel = Object.values(row)[0];
                              const label =
                                rawLabel === null || rawLabel === undefined
                                  ? "Unknown / Missing"
                                  : String(rawLabel);
                              return (
                                <tr key={`${label}-${i}`} className="hover:bg-slate-50/70">
                                  <td className="py-2.5 pr-4 font-medium text-[#0F172A]">
                                    {label}
                                  </td>
                                  <td className="py-2.5 pr-4 text-right tabular-nums text-slate-600">
                                    {row.Transactions}
                                  </td>
                                  <td className="py-2.5 pr-4 text-right tabular-nums text-slate-700">
                                    {formatValue("Revenue", row.Revenue)}
                                  </td>
                                  <td className="py-2.5 text-right tabular-nums font-medium text-teal-700">
                                    {formatValue("Profit", row.Profit)}
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                </>
              )}

              {section === "quality" && (
                <div className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(16,29,53,0.04)]">
                  <div className="flex items-center justify-between border-b border-slate-100 px-5 py-3.5">
                    <h2 className="text-sm font-semibold text-[#101D35]">
                      Data Quality Gate
                    </h2>
                    <StatusBadge status={`${cleanResult.quality_score}% · ${cleanResult.qa_status}`} />
                  </div>
                  <div className="overflow-x-auto px-5 py-2">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                        <tr>
                          <th className="py-2.5 pr-4">Check</th>
                          <th className="py-2.5 pr-4 text-right">Issues</th>
                          <th className="py-2.5 pr-4">Status</th>
                          <th className="py-2.5">Details</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100">
                        {cleanResult.qa_report.map((row) => (
                          <tr key={row.Check} className="hover:bg-slate-50/70">
                            <td className="py-2.5 pr-4 font-medium text-[#0F172A]">
                              {row.Check}
                            </td>
                            <td className="py-2.5 pr-4 text-right tabular-nums text-slate-700">
                              {row.Issues}
                            </td>
                            <td className="py-2.5 pr-4">
                              <StatusBadge status={row.Status} />
                            </td>
                            <td className="py-2.5 text-slate-600">{row.Details}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {section === "cleaning" && (
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(16,29,53,0.04)]">
                  <h2 className="text-sm font-semibold text-[#101D35]">
                    Human-Approved Cleaning
                  </h2>
                  <p className="mt-1 text-xs text-slate-500">
                    Review and toggle automatic transformations before downstream KPI calculation.
                  </p>
                  <label className="mt-4 flex cursor-pointer items-center gap-2.5 rounded-lg border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm font-medium text-slate-800">
                    <input
                      type="checkbox"
                      checked={fillMissing}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setFillMissing(checked);
                        void runAnalysis(file, checked);
                      }}
                      className="h-4 w-4 rounded border-slate-300 text-[#2563EB]"
                    />
                    Fill missing values (median / mode)
                  </label>
                  <div className="mt-4">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
                      Applied Cleaning Log
                    </p>
                    <ul className="mt-2 space-y-1.5 text-sm text-slate-700">
                      {cleanResult.cleaning_log.map((entry, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs"
                        >
                          <span className="mt-0.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#14B8A6]" />
                          <span>{entry}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {section === "ai" && (
                <div className="space-y-4 rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(16,29,53,0.04)]">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h2 className="text-sm font-semibold text-[#101D35]">
                        AI Analyst · Grounded Prompt & Evidence
                      </h2>
                      <p className="mt-0.5 text-xs text-slate-500">
                        Questions are paired with deterministic KPIs and PII-redacted context from FastAPI.
                      </p>
                    </div>
                    {aiResult && (
                      <StatusBadge
                        status={
                          aiResult.pii_redacted.length > 0
                            ? `${aiResult.pii_redacted.length} PII Redacted`
                            : "0 PII Flags"
                        }
                      />
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 xl:grid-cols-4">
                    {business.business_kpis.slice(0, 4).map((kpi) => (
                      <div
                        key={kpi.Metric}
                        className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5"
                      >
                        <p className="text-[10px] font-semibold uppercase leading-snug tracking-wider text-slate-500">
                          {kpi.Metric}
                        </p>
                        <p className="mt-1 text-sm font-bold tabular-nums text-[#101D35]">
                          {formatValue(kpi.Metric, kpi.Value)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {SUGGESTED_QUESTIONS.map((sq) => (
                      <button
                        key={sq}
                        onClick={() => void handleAskAI(sq)}
                        className="rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs text-slate-600 transition hover:border-[#2563EB] hover:bg-blue-50 hover:text-[#2563EB]"
                      >
                        {sq}
                      </button>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <input
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#2563EB] focus:outline-none focus:ring-2 focus:ring-blue-100"
                      placeholder="Ask a question about your data..."
                    />
                    <button
                      onClick={() => void handleAskAI()}
                      disabled={aiLoading}
                      className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
                    >
                      {aiLoading ? "Building…" : "Build Prompt"}
                    </button>
                  </div>

                  {aiResult && (
                    <div className="space-y-3 pt-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                        <span>
                          Redacted PII columns:{" "}
                          <strong className="text-slate-700">
                            {aiResult.pii_redacted.length > 0
                              ? aiResult.pii_redacted.join(", ")
                              : "None detected"}
                          </strong>
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard?.writeText(aiResult.prompt_preview);
                            setCopied(true);
                            setTimeout(() => setCopied(false), 1800);
                          }}
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          {copied ? "Copied" : "Copy Prompt"}
                        </button>
                      </div>

                      <div className="grid gap-3">
                        {parsePromptSections(aiResult.prompt_preview).map((sec, idx) => (
                          <EvidenceCard
                            key={`${sec.title}-${idx}`}
                            title={sec.title}
                            body={sec.body}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {section === "exports" && (
                <div className="space-y-4">
                  {exportSuccess && (
                    <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-medium text-teal-800">
                      {exportSuccess}
                    </div>
                  )}
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(16,29,53,0.04)]">
                      <div>
                        <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-[11px] font-semibold text-teal-700">
                          Multi-Sheet Workbook
                        </span>
                        <h3 className="mt-2.5 text-base font-semibold text-[#101D35]">
                          Excel Report (.xlsx)
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Includes your cleaned dataset and deterministic KPI summary tables.
                        </p>
                      </div>
                      <button
                        onClick={() => void handleExport("excel")}
                        disabled={exporting !== null}
                        className="mt-5 w-full rounded-lg bg-[#14B8A6] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-600 disabled:opacity-50"
                      >
                        {exporting === "excel" ? "Generating Excel…" : "Download Excel (.xlsx)"}
                      </button>
                    </div>

                    <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-[0_1px_2px_rgba(16,29,53,0.04)]">
                      <div>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-[#101D35]">
                          Executive Summary
                        </span>
                        <h3 className="mt-2.5 text-base font-semibold text-[#101D35]">
                          PDF Report (.pdf)
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                          Share-ready summary with QA score, approval status, and key business metrics.
                        </p>
                      </div>
                      <button
                        onClick={() => void handleExport("pdf")}
                        disabled={exporting !== null}
                        className="mt-5 w-full rounded-lg bg-[#101D35] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-50"
                      >
                        {exporting === "pdf" ? "Generating PDF…" : "Download PDF (.pdf)"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        {/* Right Context Panel */}
        {contextOpen && (
          <aside className="border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Dataset Context
            </p>
            {!file ? (
              <p className="mt-3 text-xs leading-relaxed text-slate-500">
                No dataset loaded yet. Upload a CSV or Excel file to inspect rows, columns, PII flags, and quality score.
              </p>
            ) : (
              <dl className="mt-3 space-y-2.5 text-sm">
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <dt className="text-[11px] text-slate-500">File</dt>
                  <dd className="mt-0.5 break-all text-xs font-semibold text-[#101D35]">
                    {file.name}
                  </dd>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <dt className="text-[11px] text-slate-500">Rows</dt>
                    <dd className="mt-0.5 text-base font-bold tabular-nums text-[#101D35]">
                      {profile?.rows ?? "-"}
                    </dd>
                  </div>
                  <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                    <dt className="text-[11px] text-slate-500">Columns</dt>
                    <dd className="mt-0.5 text-base font-bold tabular-nums text-[#101D35]">
                      {profile?.columns ?? "-"}
                    </dd>
                  </div>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <div className="flex items-center justify-between">
                    <dt className="text-[11px] text-slate-500">Quality Score</dt>
                    <dd className="text-sm font-bold tabular-nums text-[#14B8A6]">
                      {cleanResult ? `${cleanResult.quality_score}%` : "-"}
                    </dd>
                  </div>
                  {cleanResult && (
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <div
                        className="h-full rounded-full bg-[#14B8A6] transition-all"
                        style={{ width: `${Math.min(100, Math.max(0, cleanResult.quality_score))}%` }}
                      />
                    </div>
                  )}
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <dt className="text-[11px] text-slate-500">Missing Values</dt>
                  <dd className="mt-0.5 text-sm font-semibold tabular-nums text-[#101D35]">
                    {totalMissing}
                  </dd>
                </div>
                <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
                  <dt className="text-[11px] text-slate-500">PII Columns Flagged</dt>
                  <dd className="mt-0.5 text-xs font-medium text-slate-700">
                    {profile?.pii_columns.length ? profile.pii_columns.join(", ") : "None detected"}
                  </dd>
                </div>
              </dl>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
