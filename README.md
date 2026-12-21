# AI-Powered Data Analytics Automation Platform

An end-to-end Google Colab analytics pipeline that lets you upload any CSV or Excel dataset, automatically profile and clean it, validate data quality, calculate schema-aware business KPIs, query results with Gemini, and export Excel and PDF reports.

## Pipeline Overview

1. **00 — Environment Setup:** Installs and imports `pandas`, `numpy`, `openpyxl`, `plotly`, `scikit-learn`, `reportlab`, `google-genai`, and `ipywidgets`.
2. **01 — Core Functions:** Data profiling, cleaning (column normalization, whitespace trimming, Title Case standardization for low-cardinality text columns, duplicate removal), transformation rules, and a data quality engine.
3. **02 — EDA, Statistics & Business Analytics:** Automated EDA, IQR outlier detection, Plotly visualizations, and schema-aware KPI calculation (revenue, profit, category, region, product, and monthly trends).
4. **03 — Upload & Run:** Single upload path for CSV/Excel files that runs the consolidated pipeline once.
5. **04 — Interactive Cleaning Approval Centre:** Review and toggle duplicate removal, whitespace trimming, and missing-value imputation; applying approved changes refreshes QA scores, KPIs, and Gemini context.
6. **05 — Business Performance Dashboard:** KPI summary cards, category/region bar charts, monthly revenue trend line, and top-10 products table.
7. **06 — Gemini AI Business Analyst:** Interactive Q&A widget powered by `gemini-3.5-flash-lite` using full summary tables instead of truncated slices.
8. **07 — Export Deliverables:** Generates and downloads `AI_Data_Analytics_Final_Report.xlsx` (multi-sheet workbook) and `AI_Data_Analytics_Summary.pdf`.

## How to Run

1. Open the notebook in Google Colab.
2. *(Optional)* Add `GEMINI_API_KEY` in **Colab Secrets** (or as an environment variable) to enable Section 06. The core analytics engine works without an API key.
3. Run all cells from top to bottom and upload a CSV or Excel dataset in Section 03.
4. Review and click **Apply Approved Cleaning** in Section 04 to refresh downstream metrics to a clean QA score.
