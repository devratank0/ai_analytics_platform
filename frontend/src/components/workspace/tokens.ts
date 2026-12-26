export type NavSection =
  | "overview"
  | "ai"
  | "quality"
  | "cleaning"
  | "dictionary"
  | "business"
  | "exports";

export interface NavItem {
  id: NavSection;
  label: string;
}

export interface NavGroup {
  label: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    label: "Workspace",
    items: [
      { id: "overview", label: "Overview" },
      { id: "ai", label: "AI Analyst" },
    ],
  },
  {
    label: "Data Prep",
    items: [
      { id: "quality", label: "Data Quality" },
      { id: "cleaning", label: "Data Cleaning" },
      { id: "dictionary", label: "Data Dictionary" },
    ],
  },
  {
    label: "Intelligence",
    items: [
      { id: "business", label: "Business Intelligence" },
      { id: "exports", label: "Reports & Exports" },
    ],
  },
];

export const WORKSPACE_COLORS = {
  navy: "#101D35",
  accent: "#2563EB",
  surface: "#FFFFFF",
  surfaceMuted: "#F8FAFC",
  border: "#E2E8F0",
  textPrimary: "#101D35",
  textSecondary: "#475569",
  textMuted: "#64748B",
} as const;

export const WORKSPACE_CARD_CLASSES =
  "rounded-xl border border-slate-200 bg-white shadow-[0_1px_2px_rgba(16,29,53,0.04)]";

export const WORKSPACE_CARD_HEADER_CLASSES =
  "border-b border-slate-100 px-5 py-3.5";

export const WORKSPACE_HEADING_CLASSES =
  "text-sm font-semibold text-[#101D35]";

export const WORKSPACE_SUBTEXT_CLASSES = "text-xs text-slate-500";
