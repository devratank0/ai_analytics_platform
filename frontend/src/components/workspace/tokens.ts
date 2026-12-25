import type { WorkspaceMode } from "@/lib/types";

export type NavSection =
  | "overview"
  | "ai"
  | "quality"
  | "cleaning"
  | "business"
  | "exports";

export const NAV_GROUPS: {
  label: string;
  items: { id: NavSection; label: string }[];
}[] = [
  {
    label: "Core",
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

export const WORKSPACE_MODES: {
  id: WorkspaceMode;
  label: string;
  desc: string;
}[] = [
  { id: "explore", label: "Explore", desc: "Profiling, missing values & outliers" },
  { id: "analyze", label: "Analyze", desc: "QA scoring & human-approved cleaning" },
  { id: "business", label: "Business", desc: "Revenue, profit & category KPIs" },
];

export const SUGGESTED_QUESTIONS = [
  "What drives the most revenue and profit?",
  "Which region has the highest average order value?",
  "Are there any data quality risks I should fix first?",
];

export function formatValue(metric: string, value: number | null): string {
  if (value === null || Number.isNaN(value)) return "N/A";
  if (metric.includes("Revenue") || metric.includes("Profit")) {
    return `₹${value.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
  return value.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}
