import React from "react";

export interface AuditCardProps {
  dataset: string;
  issue: string;
  formula: string;
  supportingRecords: string;
  verifiedResult: string;
  aiExplanation: string;
  recommendedAction: string;
}

export function AuditCard({
  dataset,
  issue,
  formula,
  supportingRecords,
  verifiedResult,
  aiExplanation,
  recommendedAction,
}: AuditCardProps) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
      <div className="mb-4 flex items-center justify-between gap-3 border-b border-slate-100 pb-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#14B8A6]">
            Verified Analytics Intelligence
          </p>
          <h3 className="text-lg font-bold text-[#101D35]">Audit Card</h3>
        </div>
        <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700 ring-1 ring-emerald-200">
          Python-Verified
        </span>
      </div>

      <dl className="grid grid-cols-1 gap-3 text-sm sm:grid-cols-2">
        <div className="rounded-lg bg-slate-50 p-3">
          <dt className="text-xs font-medium text-slate-500">Source Dataset</dt>
          <dd className="mt-1 font-semibold text-slate-900">{dataset}</dd>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <dt className="text-xs font-medium text-slate-500">Identified Issue</dt>
          <dd className="mt-1 font-semibold text-slate-900">{issue}</dd>
        </div>
        <div className="rounded-lg bg-slate-50 p-3 sm:col-span-2">
          <dt className="text-xs font-medium text-slate-500">Formula / Calculation</dt>
          <dd className="mt-1 font-mono text-xs text-[#2563EB]">{formula}</dd>
        </div>
        <div className="rounded-lg bg-slate-50 p-3">
          <dt className="text-xs font-medium text-slate-500">Supporting Records</dt>
          <dd className="mt-1 font-semibold text-slate-900">{supportingRecords}</dd>
        </div>
        <div className="rounded-lg bg-blue-50 p-3 ring-1 ring-blue-100">
          <dt className="text-xs font-medium text-blue-700">Verified Result</dt>
          <dd className="mt-1 text-base font-bold text-[#101D35]">{verifiedResult}</dd>
        </div>
      </dl>

      <div className="mt-4 space-y-2 border-t border-slate-100 pt-4 text-sm">
        <p className="text-slate-700">
          <span className="font-semibold text-[#101D35]">AI Explanation: </span>
          {aiExplanation}
        </p>
        <p className="text-slate-700">
          <span className="font-semibold text-[#14B8A6]">Recommended Action: </span>
          {recommendedAction}
        </p>
      </div>
    </div>
  );
}
