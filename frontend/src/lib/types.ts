export interface HealthResponse {
  status: string;
  version: string;
}

export interface ProfileColumn {
  Column: string;
  Data_Type: string;
  Missing_Count: number;
  Missing_Percentage: number;
  Unique_Count: number;
}

export interface OutlierRow {
  Column: string;
  Q1: number;
  Q3: number;
  IQR: number;
  Lower_Limit: number;
  Upper_Limit: number;
  Outlier_Count: number;
}

export interface ProfileResponse {
  rows: number;
  columns: number;
  profile: ProfileColumn[];
  pii_columns: string[];
  outliers: OutlierRow[];
}

export interface QAReportRow {
  Check: string;
  Issues: number;
  Total_Records: number;
  Severity: string;
  Status: "PASS" | "WARNING" | "FAIL";
  Details: string;
}

export interface CleanResponse {
  rows: number;
  columns: string[];
  cleaning_log: string[];
  quality_score: number;
  qa_status: "APPROVED" | "REVIEW REQUIRED" | "NOT APPROVED";
  qa_report: QAReportRow[];
}

export interface KPIRow {
  Metric: string;
  Value: number | null;
}

export interface GroupedPerformanceRow {
  Transactions: number;
  Revenue: number;
  Average_Revenue: number;
  Profit: number;
  [key: string]: string | number;
}

export interface MonthlyPerformanceRow {
  Month: string;
  Transactions: number;
  Revenue: number;
}

export interface BusinessKPIResponse {
  detected_columns: Record<string, string | null>;
  business_kpis: KPIRow[];
  category_performance: GroupedPerformanceRow[];
  region_performance: GroupedPerformanceRow[];
  monthly_performance: MonthlyPerformanceRow[];
}

export interface AIPromptResponse {
  pii_redacted: string[];
  prompt_preview: string;
}

export type WorkspaceMode = "explore" | "analyze" | "business";
