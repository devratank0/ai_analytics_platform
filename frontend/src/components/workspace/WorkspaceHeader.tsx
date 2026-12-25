"use client";

import React from "react";
import Link from "next/link";
import type { WorkspaceMode } from "@/lib/types";
import { WORKSPACE_MODES } from "./tokens";

interface WorkspaceHeaderProps {
  fileName?: string | null;
  mode: WorkspaceMode;
  onModeChange: (mode: WorkspaceMode) => void;
  contextOpen: boolean;
  onToggleContext: () => void;
}

export function WorkspaceHeader({
  fileName,
  mode,
  onModeChange,
  contextOpen,
  onToggleContext,
}: WorkspaceHeaderProps) {
  return (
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
          {fileName ? fileName : "Workspace"}
        </span>
      </div>

      <div className="flex items-center gap-2">
        <div className="hidden items-center gap-1 rounded-lg bg-slate-100 p-1 sm:flex">
          {WORKSPACE_MODES.map((m) => (
            <button
              key={m.id}
              onClick={() => onModeChange(m.id)}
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
          onClick={onToggleContext}
          className="hidden rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:bg-slate-50 hover:text-[#101D35] lg:inline-flex"
          title="Toggle Dataset Context panel"
        >
          {contextOpen ? "Hide Context" : "Show Context"}
        </button>
      </div>
    </header>
  );
}
