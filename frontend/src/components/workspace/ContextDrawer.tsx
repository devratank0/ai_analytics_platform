"use client";

import React from "react";
import { WORKSPACE_HEADING_CLASSES, WORKSPACE_SUBTEXT_CLASSES } from "./tokens";

export interface ContextDrawerProps {
  open: boolean;
  onClose: () => void;
  title?: string;
  subtitle?: string;
  datasetName?: string;
  rowCount?: number;
  columnCount?: number;
  children?: React.ReactNode;
}

export function ContextDrawer({
  open,
  onClose,
  title = "Dataset Context",
  subtitle,
  datasetName,
  rowCount,
  columnCount,
  children,
}: ContextDrawerProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="fixed inset-0 bg-[#101D35]/20 backdrop-blur-[1px]"
        onClick={onClose}
        aria-hidden="true"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative z-10 flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white shadow-xl"
      >
        <div className="flex items-start justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className={WORKSPACE_HEADING_CLASSES}>{title}</h2>
            {subtitle && (
              <p className={`${WORKSPACE_SUBTEXT_CLASSES} mt-0.5`}>{subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close drawer"
            className="rounded-lg p-1.5 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
          >
            <svg
              className="h-4 w-4"
              viewBox="0 0 20 20"
              fill="currentColor"
              aria-hidden="true"
            >
              <path
                fillRule="evenodd"
                d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                clipRule="evenodd"
              />
            </svg>
          </button>
        </div>

        {(datasetName || rowCount !== undefined || columnCount !== undefined) && (
          <div className="border-b border-slate-100 bg-slate-50/70 px-5 py-3">
            {datasetName && (
              <p className="truncate text-xs font-medium text-[#101D35]">
                {datasetName}
              </p>
            )}
            <div className="mt-1.5 flex items-center gap-4 text-xs text-slate-500">
              {rowCount !== undefined && (
                <span>{rowCount.toLocaleString()} rows</span>
              )}
              {columnCount !== undefined && (
                <span>{columnCount.toLocaleString()} columns</span>
              )}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
      </aside>
    </div>
  );
}
