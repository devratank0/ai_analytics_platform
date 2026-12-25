"use client";

import React from "react";

interface KpiCardProps {
  label: string;
  value: string;
  compact?: boolean;
}

export function KpiCard({ label, value, compact = false }: KpiCardProps) {
  if (compact) {
    return (
      <div className="rounded-lg border border-slate-100 bg-slate-50 px-3 py-2.5">
        <p className="text-[10px] font-semibold uppercase leading-snug tracking-wider text-slate-500">
          {label}
        </p>
        <p className="mt-1 text-sm font-bold tabular-nums text-[#101D35]">
          {value}
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_2px_rgba(16,29,53,0.04)] transition hover:border-slate-300">
      <p className="text-[11px] font-medium uppercase tracking-wider text-slate-500">
        {label}
      </p>
      <p className="mt-1.5 text-xl font-bold tabular-nums text-[#101D35]">
        {value}
      </p>
    </div>
  );
}
