"use client";

import React, { useState } from "react";
import { analyticsApi } from "@/lib/api";
import type {
  AIPromptResponse,
  BusinessKPIResponse,
  CleanResponse,
  ProfileResponse,
  WorkspaceMode,
} from "@/lib/types";
import { ContextDrawer } from "@/components/workspace/ContextDrawer";
import {
  EvidenceCard,
  parsePromptSections,
} from "@/components/workspace/EvidenceCard";
import { KpiCard } from "@/components/workspace/KpiCard";
import { SectionHeader } from "@/components/workspace/SectionHeader";
import { StatusBadge } from "@/components/workspace/StatusBadge";
import {
  formatValue,
  NAV_GROUPS,
  SUGGESTED_QUESTIONS,
  type NavSection,
} from "@/components/workspace/tokens";
import { WorkspaceHeader } from "@/components/workspace/WorkspaceHeader";
import { WorkspaceSidebar } from "@/components/workspace/WorkspaceSidebar";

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

  const [question, setQuestion] = useState(
    "What drives the most revenue and profit?"
  );
  const [aiResult, setAiResult] = useState<AIPromptResponse | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  const [exporting, setExporting] = useState<"excel" | "pdf" | null>(null);
  const [exportSuccess, setExportSuccess] = useState<string | null>(null);

  async function runAnalysis(
    selectedFile: File,
    shouldFillMissing = fillMissing
  ) {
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
      setError(
        err instanceof Error ? err.message : "Failed to build AI prompt."
      );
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
        err instanceof Error
          ? err.message
          : `Failed to export ${kind.toUpperCase()}.`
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

  const qualityBadge = cleanResult
    ? `${cleanResult.quality_score}% · ${cleanResult.qa_status}`
    : null;

  return (
    <div className="flex min-h-screen flex-col bg-[#F1F5F9] text-slate-900">
      <WorkspaceHeader
        fileName={file?.name}
        mode={mode}
        onModeChange={setMode}
        contextOpen={contextOpen}
        onToggleContext={() => setContextOpen((v) => !v)}
      />

      <div
        className={`grid flex-1 grid-cols-1 transition-all ${
          contextOpen
            ? "lg:grid-cols-[232px_1fr_288px]"
            : "lg:grid-cols-[232px_1fr]"
        }`}
      >
        <WorkspaceSidebar
          section={section}
          onSelectSection={setSection}
          hasFile={Boolean(file)}
          onFileChange={handleFileChange}
        />

        <main className="min-w-0 p-4 sm:p-6">
          <SectionHeader
            title={sectionTitle}
            hasFile={Boolean(file)}
            qualityBadge={qualityBadge}
            onFileChange={handleFileChange}
          />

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
                      <KpiCard
                        key={kpi.Metric}
                        label={kpi.Metric}
                        value={formatValue(kpi.Metric, kpi.Value)}
                      />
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
                              const label = String(
                                Object.values(row)[0] ?? `Row ${i + 1}`
                              );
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
                                  <td className="py-2.5 text-right font-medium tabular-nums text-teal-700">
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

                  {section === "business" &&
                    business.region_performance.length > 0 && (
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
                                  <tr
                                    key={`${label}-${i}`}
                                    className="hover:bg-slate-50/70"
                                  >
                                    <td className="py-2.5 pr-4 font-medium text-[#0F172A]">
                                      {label}
                                    </td>
                                    <td className="py-2.5 pr-4 text-right tabular-nums text-slate-600">
                                      {row.Transactions}
                                    </td>
                                    <td className="py-2.5 pr-4 text-right tabular-nums text-slate-700">
                                      {formatValue("Revenue", row.Revenue)}
                                    </td>
                                    <td className="py-2.5 text-right font-medium tabular-nums text-teal-700">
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
                    {qualityBadge && <StatusBadge status={qualityBadge} />}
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
                            <td className="py-2.5 text-slate-600">
                              {row.Details}
                            </td>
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
                      <KpiCard
                        key={kpi.Metric}
                        compact
                        label={kpi.Metric}
                        value={formatValue(kpi.Metric, kpi.Value)}
                      />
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
                            void navigator.clipboard?.writeText(
                              aiResult.prompt_preview
                            );
                            setCopied(true);
                            setTimeout(() => setCopied(false), 1800);
                          }}
                          className="rounded-md border border-slate-200 bg-white px-2.5 py-1 font-medium text-slate-700 transition hover:bg-slate-50"
                        >
                          {copied ? "Copied" : "Copy Prompt"}
                        </button>
                      </div>

                      <div className="grid gap-3">
                        {parsePromptSections(aiResult.prompt_preview).map(
                          (sec, idx) => (
                            <EvidenceCard
                              key={`${sec.title}-${idx}`}
                              title={sec.title}
                              body={sec.body}
                            />
                          )
                        )}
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
                        {exporting === "excel"
                          ? "Generating Excel…"
                          : "Download Excel (.xlsx)"}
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
                        {exporting === "pdf"
                          ? "Generating PDF…"
                          : "Download PDF (.pdf)"}
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </main>

        <ContextDrawer
          open={contextOpen}
          fileName={file?.name}
          profile={profile}
          cleanResult={cleanResult}
          totalMissing={totalMissing}
        />
      </div>
    </div>
  );
}
