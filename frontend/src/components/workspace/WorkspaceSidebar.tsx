"use client";

import React from "react";
import { NAV_GROUPS, type NavSection } from "./tokens";

interface WorkspaceSidebarProps {
  section: NavSection;
  onSelectSection: (section: NavSection) => void;
  hasFile: boolean;
  onFileChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

function SectionIcon({ id }: { id: NavSection }) {
  switch (id) {
    case "overview":
      return (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "ai":
      return (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z" />
          <path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16z" />
        </svg>
      );
    case "quality":
      return (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3l7 4v5c0 5-3.5 8-7 9-3.5-1-7-4-7-9V7l7-4z" />
          <path d="M9 12l2 2 4-4" />
        </svg>
      );
    case "cleaning":
      return (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 6h16M7 12h10M10 18h4" />
        </svg>
      );
    case "business":
      return (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" />
        </svg>
      );
    case "exports":
      return (
        <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
          <path d="M12 3v12M7 10l5 5 5-5M5 21h14" />
        </svg>
      );
  }
}

export function WorkspaceSidebar({
  section,
  onSelectSection,
  hasFile,
  onFileChange,
}: WorkspaceSidebarProps) {
  return (
    <aside className="flex flex-col border-b border-slate-200 bg-white p-3 lg:border-b-0 lg:border-r">
      <nav className="flex flex-row gap-1 overflow-x-auto lg:flex-col lg:gap-4">
        {NAV_GROUPS.map((group) => (
          <div key={group.label} className="flex flex-row gap-1 lg:flex-col">
            <p className="hidden px-2.5 pb-1 text-[10px] font-semibold uppercase tracking-wider text-slate-400 lg:block">
              {group.label}
            </p>
            {group.items.map((item) => {
              const active = section === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => onSelectSection(item.id)}
                  className={`flex items-center gap-2.5 whitespace-nowrap rounded-lg px-2.5 py-2 text-left text-sm font-medium transition ${
                    active
                      ? "bg-blue-50 text-[#2563EB]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-[#101D35]"
                  }`}
                >
                  <span className={active ? "text-[#2563EB]" : "text-slate-400"}>
                    <SectionIcon id={item.id} />
                  </span>
                  {item.label}
                </button>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="mt-auto hidden border-t border-slate-100 pt-4 lg:block">
        <label className="block cursor-pointer rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-center transition hover:border-[#2563EB] hover:bg-blue-50/40">
          <span className="block text-xs font-semibold text-[#101D35]">
            {hasFile ? "Replace Dataset" : "Upload CSV / Excel"}
          </span>
          <span className="mt-1 block text-[11px] text-slate-500">
            .csv, .xlsx, .xls
          </span>
          <input
            type="file"
            accept=".csv,.xlsx,.xls"
            onChange={onFileChange}
            className="sr-only"
          />
        </label>
      </div>
    </aside>
  );
}
