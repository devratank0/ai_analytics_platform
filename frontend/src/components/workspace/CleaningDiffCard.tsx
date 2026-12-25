"use client";

import type { CleanResponse, ProfileResponse } from "@/lib/types";

interface CleaningDiffCardProps {
  profile: ProfileResponse | null;
  cleaned: CleanResponse | null;
}

function StatusBadge({ status }: { status: CleanResponse["qa_status"] }) {
  const styles: Record<CleanResponse["qa_status"], string> = {
    APPROVED: "border-emerald-200 bg-emerald-50 text-emerald-700",
    "REVIEW REQUIRED": "border-amber-200 bg-amber-50 text-amber-700",
    "NOT APPROVED": "border-rose-200 bg-rose-50 text-rose-700",
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export function CleaningDiffCard({ profile, cleaned }: CleaningDiffCardProps) {
  if (!cleaned) return null;

  const rawRows = profile?.rows ?? null;
  const cleanedRows = cleaned.rows;
  const rowDelta = rawRows !== null ? cleanedRows - rawRows : null;
  const rawMissingCells = profile
    ? profile.profile.reduce((sum, col) => sum + (col.Missing_Count ?? 0), 0)
    : null;
  const logEntries = cleaned.cleaning_log.length;

  return (
    <div className="rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(16,29,53,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-3.5">
        <div>
          <h2 className="text-sm font-semibold text-[#101D35]">
            Cleaning Diff &amp; QA Summary
          </h2>
          <p className="text-xs text-slate-500">
            Before-and-after dataset comparison and applied cleaning transformations
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <span className="text-xs font-medium text-slate-500">
            Quality Score:{" "}
            <span className="font-semibold text-[#101D35]">
              {cleaned.quality_score}%
            </span>
          </span>
          <StatusBadge status={cleaned.qa_status} />
        </div>
      </div>

      <div className="space-y-4 p-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Raw Rows
            </p>
            <p className="mt-1 text-lg font-semibold text-[#101D35]">
              {rawRows !== null ? rawRows.toLocaleString() : "—"}
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Cleaned Rows
            </p>
            <div className="mt-1 flex items-baseline gap-1.5">
              <p className="text-lg font-semibold text-[#101D35]">
                {cleanedRows.toLocaleString()}
              </p>
              {rowDelta !== null && rowDelta !== 0 && (
                <span className="text-xs font-medium text-slate-500">
                  ({rowDelta > 0 ? `+${rowDelta}` : rowDelta})
                </span>
              )}
            </div>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Raw Missing Cells
            </p>
            <p className="mt-1 text-lg font-semibold text-[#101D35]">
              {rawMissingCells !== null ? rawMissingCells.toLocaleString() : "—"}
            </p>
          </div>

          <div className="rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2.5">
            <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
              Log Entries
            </p>
            <p className="mt-1 text-lg font-semibold text-[#101D35]">
              {logEntries.toLocaleString()}
            </p>
          </div>
        </div>

        <div>
          <h3 className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Applied Cleaning Log
          </h3>
          {logEntries === 0 ? (
            <p className="rounded-lg border border-slate-100 bg-slate-50/50 px-3.5 py-2.5 text-xs text-slate-500">
              No cleaning transformations were required for this dataset.
            </p>
          ) : (
            <ul className="space-y-1.5">
              {cleaned.cleaning_log.map((entry, idx) => (
                <li
                  key={`${idx}-${entry}`}
                  className="flex items-start gap-2 rounded-lg border border-slate-100 bg-slate-50/70 px-3.5 py-2 text-xs text-slate-700"
                >
                  <span className="mt-0.5 font-mono text-[11px] text-slate-400">
                    {String(idx + 1).padStart(2, "0")}
                  </span>
                  <span>{entry}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
