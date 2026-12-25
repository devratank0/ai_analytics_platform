"use client";

import React from "react";
import type { CleanResponse, ProfileResponse } from "@/lib/types";

interface ContextDrawerProps {
  open: boolean;
  fileName?: string | null;
  profile: ProfileResponse | null;
  cleanResult: CleanResponse | null;
  totalMissing: number;
}

export function ContextDrawer({
  open,
  fileName,
  profile,
  cleanResult,
  totalMissing,
}: ContextDrawerProps) {
  if (!open) return null;

  return (
    <aside className="border-t border-slate-200 bg-white p-4 lg:border-l lg:border-t-0">
      <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
        Dataset Context
      </p>
      {!fileName ? (
        <p className="mt-3 text-xs leading-relaxed text-slate-500">
          No dataset loaded yet. Upload a CSV or Excel file to inspect rows, columns, PII flags, and quality score.
        </p>
      ) : (
        <dl className="mt-3 space-y-2.5 text-sm">
          <div className="rounded-lg border border-slate-100 bg-slate-50 p-3">
            <dt className="text-[11px] text-slate-500">File</dt>
            <dd className="mt-0.5 break-all text-xs font-semibold text-[#101D35]">
              {fileName}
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
                  style={{
                    width: `${Math.min(100, Math.max(0, cleanResult.quality_score))}%`,
                  }}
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
              {profile?.pii_columns.length
                ? profile.pii_columns.join(", ")
                : "None detected"}
            </dd>
          </div>
        </dl>
      )}
    </aside>
  );
}
