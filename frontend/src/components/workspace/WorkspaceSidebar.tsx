"use client";

import React from "react";
import { NAV_GROUPS, type NavSection } from "./tokens";

export interface WorkspaceSidebarProps {
  activeSection: NavSection;
  onSelectSection: (section: NavSection) => void;
  datasetName?: string;
  badgeCounts?: Partial<Record<NavSection, string | number>>;
}

export function WorkspaceSidebar({
  activeSection,
  onSelectSection,
  datasetName,
  badgeCounts,
}: WorkspaceSidebarProps) {
  return (
    <aside className="flex w-60 shrink-0 flex-col border-r border-slate-200 bg-white">
      {datasetName && (
        <div className="border-b border-slate-100 px-4 py-3.5">
          <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
            Active Dataset
          </p>
          <p
            className="mt-1 truncate text-xs font-semibold text-[#101D35]"
            title={datasetName}
          >
            {datasetName}
          </p>
        </div>
      )}

      <nav className="flex-1 space-y-5 overflow-y-auto px-3 py-4" aria-label="Workspace navigation">
        {NAV_GROUPS.map((group) => (
          <div key={group.label}>
            <p className="px-2.5 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              {group.label}
            </p>
            <ul className="mt-1.5 space-y-0.5">
              {group.items.map((item) => {
                const isActive = activeSection === item.id;
                const badge = badgeCounts?.[item.id];
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectSection(item.id)}
                      aria-current={isActive ? "page" : undefined}
                      className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                        isActive
                          ? "bg-[#2563EB]/10 font-semibold text-[#2563EB]"
                          : "font-medium text-slate-600 hover:bg-slate-50 hover:text-[#101D35]"
                      }`}
                    >
                      <span className="truncate">{item.label}</span>
                      {badge !== undefined && (
                        <span
                          className={`ml-2 rounded-full px-1.5 py-0.5 text-[10px] font-medium ${
                            isActive
                              ? "bg-[#2563EB]/15 text-[#2563EB]"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {badge}
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>
    </aside>
  );
}
