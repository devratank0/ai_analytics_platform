"use client";

import React, { useMemo, useState } from "react";
import type { ProfileResponse } from "@/lib/types";

interface DataDictionaryCardProps {
  profile: ProfileResponse;
}

type ProfileRow = ProfileResponse["profile"][number] & {
  Data_Type?: string;
  Dtype?: string;
  dtype?: string;
  Sample_Values?: unknown[];
};

function getColumnDtype(col: ProfileRow): string {
  return col.Data_Type ?? col.Dtype ?? col.dtype ?? "unknown";
}

function getColumnSamples(col: ProfileRow): string {
  if (!Array.isArray(col.Sample_Values) || col.Sample_Values.length === 0) {
    return "-";
  }
  return col.Sample_Values.slice(0, 3)
    .map((v: unknown) => (v === null || v === undefined ? "NaN" : String(v)))
    .join(", ");
}

export function DataDictionaryCard({ profile }: DataDictionaryCardProps) {
  const [query, setQuery] = useState("");
  const [onlyIssues, setOnlyIssues] = useState(false);

  const piiSet = useMemo(
    () => new Set(profile.pii_columns.map((c) => c.toLowerCase())),
    [profile.pii_columns]
  );

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (profile.profile as ProfileRow[]).filter((col) => {
      const isPii = piiSet.has(col.Column.toLowerCase());
      if (onlyIssues && col.Missing_Count === 0 && !isPii) return false;
      if (!q) return true;
      const dtype = getColumnDtype(col).toLowerCase();
      return col.Column.toLowerCase().includes(q) || dtype.includes(q);
    });
  }, [profile.profile, piiSet, query, onlyIssues]);

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(16,29,53,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-[#101D35]">
            Data Dictionary (Schema & Profile)
          </h2>
          <p className="text-xs text-slate-500">
            Showing {rows.length} of {profile.profile.length} columns from raw profile.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter column or dtype..."
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-[#2563EB] focus:outline-none"
          />
          <label className="flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700">
            <input
              type="checkbox"
              checked={onlyIssues}
              onChange={(e) => setOnlyIssues(e.target.checked)}
              className="rounded border-slate-300 text-[#2563EB]"
            />
            Missing / PII only
          </label>
        </div>
      </div>

      <div className="overflow-x-auto px-5 py-2">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="py-2.5 pr-4">Column</th>
              <th className="py-2.5 pr-4">Dtype</th>
              <th className="py-2.5 pr-4 text-right">Raw Missing</th>
              <th className="py-2.5 pr-4 text-right">Unique</th>
              <th className="py-2.5 pr-4">Privacy</th>
              <th className="py-2.5">Samples</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((col) => {
              const isPii = piiSet.has(col.Column.toLowerCase());
              const dtype = getColumnDtype(col);
              const samples = getColumnSamples(col);

              return (
                <tr key={col.Column} className="hover:bg-slate-50/70">
                  <td className="py-2.5 pr-4 font-medium text-[#0F172A]">
                    {col.Column}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-xs text-slate-600">
                    {dtype}
                  </td>
                  <td className="py-2.5 pr-4 text-right tabular-nums text-slate-700">
                    {col.Missing_Count}
                  </td>
                  <td className="py-2.5 pr-4 text-right tabular-nums text-slate-700">
                    {col.Unique_Count}
                  </td>
                  <td className="py-2.5 pr-4">
                    {isPii ? (
                      <span className="inline-flex rounded-full border border-amber-200 bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                        PII Flagged
                      </span>
                    ) : (
                      <span className="inline-flex rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[10px] font-medium text-slate-600">
                        Standard
                      </span>
                    )}
                  </td>
                  <td className="max-w-xs truncate py-2.5 font-mono text-xs text-slate-500">
                    {samples}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
