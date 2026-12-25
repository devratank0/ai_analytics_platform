"use client";

import React from "react";
import { StatusBadge } from "./StatusBadge";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  hasFile: boolean;
  qualityBadge?: string | null;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function SectionHeader({
  title,
  subtitle = "Your Data. Your Questions. Verified Answers.",
  hasFile,
  qualityBadge,
  onFileChange,
}: SectionHeaderProps) {
  if (!hasFile) return null;

  return (
    <div className="mb-5 flex flex-wrap items-start justify-between gap-2 pt-0.5">
      <div>
        <h1 className="text-lg font-semibold tracking-tight text-[#101D35]">
          {title}
        </h1>
        <p className="text-xs text-slate-500">{subtitle}</p>
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-[#101D35] transition hover:bg-slate-50 lg:hidden">
          <span>Replace Dataset</span>
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={onFileChange}
            className="sr-only"
          />
        </label>
        {qualityBadge && <StatusBadge status={qualityBadge} />}
      </div>
    </div>
  );
}
