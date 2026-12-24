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

const NAV_ITEMS: { id: NavSection; label: string }[] = [
  { id: "overview", label: "Overview" },
  { id: "ai", label: "AI Analyst" },
  { id: "quality", label: "Data Quality" },
  { id: "cleaning", label: "Data Cleaning" },
  { id: "business", label: "Business Intelligence" },
  { id: "exports", label: "Reports & Exports" },
];

const MODES: { id: WorkspaceMode; label: string; desc: string }[] = [
  { id: "explore", label: "Explore", desc: "Profiling, missing values & outliers" },
  { id: "analyze", label: "Analyze", desc: "QA scoring & human-approved cleaning" },
  { id: "business", label: "Business", desc: "Revenue, profit & category KPIs" },
];

function formatValue(metric: string, value: number | null): string {
  if (value === null || Number.isNaN(value)) return "N/A";
  if (metric.includes("Revenue") || metric.includes("Profit")) {
    return `₹${value.toLocaleString("en-IN", { maximumFractionDigits: 2 })}`;
  }
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export default function WorkspacePage() {
  const [mode, setMode] = useState<WorkspaceMode>("business");
  const [section, setSection] = useState<NavSection>("overview");
  const [file, setFile] = useState<File | null>(null);
  const [fillMissing, setFillMissing] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [profile, setProfile] = useState<ProfileResponse | null>(null);
  const [cleanResult, setCleanResult] = useState<CleanResponse | null>(null);
  const [business, setBusiness] = useState<BusinessKPIResponse | null>(null);

  const [question, setQuestion] = useState("What drives the most revenue and profit?");
  const [aiResult, setAiResult] = useState<AIPromptResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [exporting, setExporting] = useState<"excel" | "pdf" | null>(null);

  async function runAnalysis(selectedFile: File, shouldFillMissing = fillMissing) {
    setLoading(true);
    setError(null);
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
          ? `${err.message}. Make sure FastAPI is running on http://127.0.0.1:8000`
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

  async function handleAskAI() {
    if (!file || !question.trim()) return;
    setAiLoading(true);
    setError(null);
    try {
      const res = await analyticsApi.aiPrompt(file, question.trim());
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
    } catch (err) {
      setError(err instanceof Error ? err.message : `Failed to export ${kind.toUpperCase()}.`);
    } finally {
      setExporting(null);
    }
  }

  const totalMissing = profile
    ? profile.profile.reduce((sum, col) => sum + col.Missing_Count, 0)
    : 0;

  return (
    <div className="flex min-h-screen flex-col bg-[#F1F5F9] text-slate-900">
      {/* Top Bar */}
      <header className="sticky top-0 z-40 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
        <div className="flex items-center gap-3">
          <Link href="/" className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-md bg-[#101D35] text-xs font-bold text-white">
              VA
            </span>
            <span className="text-sm font-bold text-[#101D35]">Verified Analytics</span>
          </Link>
          <span className="hidden rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 sm:inline">
            Workspace
          </span>
        </div>

        <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-1">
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
      </header>

      {/* 3-Panel Body */}
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-[220px_1fr_280px]">
        {/* Left Sidebar */}
        <aside className="border-b border-slate-200 bg-white p-3 lg:border-b-0 lg:border-r">
          <p className="mb-2 px-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
            Navigation
          </p>
          <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col">
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                onClick={() => setSection(item.id)}
                className={`whitespace-nowrap rounded-lg px-3 py-2 text-left text-sm font-medium transition ${
                  section === item.id
                    ? "bg-blue-50 text-[#2563EB]"
                    : "text-slate-600 hover:bg-slate-50 hover:text-[#101D35]"
                }`}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <div className="mt-4 hidden border-t border-slate-100 pt-4 lg:block">
            <label className="block rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-center text-xs text-slate-600 hover:border-[#2563EB] cursor-pointer">
              <span className="block font-semibold text-[#101D35]">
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
        <main className="p-4 sm:p-6">
          {error && (
            <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {error}
            </div>
          )}

          {!file && (
            <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-white px-6 py-16 text-center">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#14B8A6]">
                {mode.toUpperCase()} MODE
              </p>
              <h1 className="mt-2 text-2xl font-bold text-[#101D35]">
                Upload a CSV or Excel dataset to start
              </h1>
              <p className="mt-2 max-w-md text-sm text-slate-600">
                Every calculation runs deterministically through your FastAPI Python
                backend — zero hallucinated numbers.
              </p>
              <label className="mt-6 cursor-pointer rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-blue-700">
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
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-600">
              Running profiling, data cleaning, QA gate, and KPI engine...
            </div>
          )}

          {file && !loading && profile && cleanResult && business && (
            <div className="space-y-6">
              {/* Overview & Business KPIs */}
              {(section === "overview" || section === "business") && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {business.business_kpis.map((kpi) => (
                      <div
                        key={kpi.Metric}
                        className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                      >
                        <p className="text-xs font-medium text-slate-500">{kpi.Metric}</p>
                        <p className="mt-1 text-xl font-bold text-[#101D35]">
                          {formatValue(kpi.Metric, kpi.Value)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {business.category_performance.length > 0 && (
                    <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                      <h2 className="text-base font-bold text-[#101D35]">
                        Category Performance
                      </h2>
                      <div className="mt-3 overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="border-b border-slate-200 text-xs text-slate-500">
                            <tr>
                              <th className="py-2 pr-4">Category</th>
                              <th className="py-2 pr-4">Txns</th>
                              <th className="py-2 pr-4">Revenue</th>
                              <th className="py-2">Profit</th>
                            </tr>
                          </thead>
                          <tbody>
                            {business.category_performance.map((row, i) => {
                              const label = String(Object.values(row)[0] ?? `Row ${i + 1}`);
                              return (
                                <tr key={label} className="border-b border-slate-100">
                                  <td className="py-2 pr-4 font-medium">{label}</td>
                                  <td className="py-2 pr-4">{row.Transactions}</td>
                                  <td className="py-2 pr-4">{formatValue("Revenue", row.Revenue)}</td>
                                  <td className="py-2">{formatValue("Profit", row.Profit)}</td>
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

              {/* Data Quality */}
              {section === "quality" && (
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-bold text-[#101D35]">Data Quality Gate</h2>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      {cleanResult.quality_score}% · {cleanResult.qa_status}
                    </span>
                  </div>
                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-sm">
                      <thead className="border-b border-slate-200 text-xs text-slate-500">
                        <tr>
                          <th className="py-2 pr-4">Check</th>
                          <th className="py-2 pr-4">Issues</th>
                          <th className="py-2 pr-4">Status</th>
                          <th className="py-2">Details</th>
                        </tr>
                      </thead>
                      <tbody>
                        {cleanResult.qa_report.map((row) => (
                          <tr key={row.Check} className="border-b border-slate-100">
                            <td className="py-2 pr-4 font-medium">{row.Check}</td>
                            <td className="py-2 pr-4">{row.Issues}</td>
                            <td className="py-2 pr-4 font-semibold">{row.Status}</td>
                            <td className="py-2 text-slate-600">{row.Details}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Cleaning Approval */}
              {section === "cleaning" && (
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="text-base font-bold text-[#101D35]">
                    Human-Approved Cleaning
                  </h2>
                  <label className="mt-3 flex items-center gap-2 text-sm text-slate-700">
                    <input
                      type="checkbox"
                      checked={fillMissing}
                      onChange={(e) => {
                        const checked = e.target.checked;
                        setFillMissing(checked);
                        void runAnalysis(file, checked);
                      }}
                    />
                    Fill missing values (median / mode)
                  </label>
                  <ul className="mt-4 list-disc space-y-1 pl-5 text-sm text-slate-700">
                    {cleanResult.cleaning_log.map((entry, idx) => (
                      <li key={idx}>{entry}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* AI Analyst */}
              {section === "ai" && (
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="text-base font-bold text-[#101D35]">
                    PII-Redacted AI Prompt Preview
                  </h2>
                  <div className="mt-3 flex gap-2">
                    <input
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
                      placeholder="Ask a question about your data..."
                    />
                    <button
                      onClick={() => void handleAskAI()}
                      disabled={aiLoading}
                      className="rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                    >
                      {aiLoading ? "Building..." : "Build Prompt"}
                    </button>
                  </div>
                  {aiResult && (
                    <div className="mt-4 space-y-2">
                      <p className="text-xs text-slate-500">
                        Redacted PII columns:{" "}
                        {aiResult.pii_redacted.length > 0
                          ? aiResult.pii_redacted.join(", ")
                          : "None detected"}
                      </p>
                      <pre className="max-h-96 overflow-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">
                        {aiResult.prompt_preview}
                      </pre>
                    </div>
                  )}
                </div>
              )}

              {/* Exports */}
              {section === "exports" && (
                <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="text-base font-bold text-[#101D35]">
                    Export Verified Reports
                  </h2>
                  <p className="mt-1 text-sm text-slate-600">
                    Generate multi-sheet Excel workbooks or executive PDF summaries
                    directly from your FastAPI backend.
                  </p>
                  <div className="mt-4 flex flex-wrap gap-3">
                    <button
                      onClick={() => void handleExport("excel")}
                      disabled={exporting !== null}
                      className="rounded-lg bg-[#14B8A6] px-4 py-2 text-sm font-semibold text-white hover:bg-teal-600 disabled:opacity-50"
                    >
                      {exporting === "excel" ? "Exporting..." : "Download Excel (.xlsx)"}
                    </button>
                    <button
                      onClick={() => void handleExport("pdf")}
                      disabled={exporting !== null}
                      className="rounded-lg bg-[#101D35] px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
                    >
                      {exporting === "pdf" ? "Exporting..." : "Download PDF (.pdf)"}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        {/* Right Context Panel */}
        <aside className="border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0">
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Dataset Context
          </p>
          {!file ? (
            <p className="mt-3 text-xs text-slate-500">
              No dataset loaded yet. Upload a CSV or Excel file to inspect rows,
              columns, PII flags, and quality score.
            </p>
          ) : (
            <dl className="mt-3 space-y-3 text-sm">
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">File</dt>
                <dd className="truncate font-semibold text-[#101D35]">{file.name}</dd>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div className="rounded-lg bg-slate-50 p-3">
                  <dt className="text-xs text-slate-500">Rows</dt>
                  <dd className="font-bold">{profile?.rows ?? "-"}</dd>
                </div>
                <div className="rounded-lg bg-slate-50 p-3">
                  <dt className="text-xs text-slate-500">Columns</dt>
                  <dd className="font-bold">{profile?.columns ?? "-"}</dd>
                </div>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">Quality Score</dt>
                <dd className="font-bold text-[#14B8A6]">
                  {cleanResult ? `${cleanResult.quality_score}%` : "-"}
                </dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">Missing Values</dt>
                <dd className="font-semibold">{totalMissing}</dd>
              </div>
              <div className="rounded-lg bg-slate-50 p-3">
                <dt className="text-xs text-slate-500">PII Columns Flagged</dt>
                <dd className="text-xs font-medium text-slate-700">
                  {profile?.pii_columns.length
                    ? profile.pii_columns.join(", ")
                    : "None"}
                </dd>
              </div>
            </dl>
          )}
        </aside>
      </div>
    </div>
  );
}
