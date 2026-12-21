import io
import json
import os

import numpy as np
import pandas as pd
import plotly.express as px
import streamlit as st
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

st.set_page_config(
    page_title="AI-Powered Data Analytics Platform",
    page_icon="📊",
    layout="wide",
)

# ---------------------------------------------------------------------------
# Core Functions (from AI_Data_Analytics_Automation_.ipynb)
# ---------------------------------------------------------------------------
def data_profiling(df: pd.DataFrame) -> pd.DataFrame:
    return pd.DataFrame({
        "Column": df.columns.astype(str),
        "Data_Type": df.dtypes.astype(str).values,
        "Missing_Count": df.isna().sum().values,
        "Missing_Percentage": (df.isna().mean().values * 100).round(2),
        "Unique_Count": df.nunique(dropna=True).values,
    })


def clean_dataset(df: pd.DataFrame, remove_exact_duplicates: bool = True, standardize_casing: bool = True):
    cleaned = df.copy()
    log = []

    old_columns = cleaned.columns.astype(str).tolist()
    new_columns = (
        pd.Index(old_columns)
        .str.strip()
        .str.lower()
        .str.replace(r"[^0-9a-zA-Z]+", "_", regex=True)
        .str.strip("_")
    )
    seen = {}
    unique_columns = []
    for name in new_columns:
        count = seen.get(name, 0)
        unique_columns.append(name if count == 0 else f"{name}_{count + 1}")
        seen[name] = count + 1
    cleaned.columns = unique_columns
    if old_columns != unique_columns:
        log.append("Standardized column names")

    text_cols = cleaned.select_dtypes(include=["object", "string"]).columns.tolist()
    for col in text_cols:
        cleaned[col] = cleaned[col].map(lambda v: v.strip() if isinstance(v, str) else v)
    if text_cols:
        log.append("Trimmed surrounding whitespace in text columns")

    if standardize_casing:
        for col in text_cols:
            if any(skip in col for skip in ["id", "code", "email", "url", "date"]):
                continue
            unique_ratio = cleaned[col].nunique(dropna=True) / max(len(cleaned), 1)
            if unique_ratio < 0.5:
                cleaned[col] = cleaned[col].map(lambda v: v.title() if isinstance(v, str) else v)
                log.append(f"Standardized text casing (Title Case) in '{col}'")

    duplicate_count = int(cleaned.duplicated().sum())
    if remove_exact_duplicates and duplicate_count:
        cleaned = cleaned.drop_duplicates().copy()
        log.append(f"Removed {duplicate_count} exact duplicate rows")

    return cleaned, log


def data_quality_engine(df: pd.DataFrame) -> pd.DataFrame:
    total = len(df)
    results = []

    def add_result(check, issue_count, severity="Warning", details=""):
        status = "PASS" if issue_count == 0 else ("FAIL" if severity == "Critical" else "WARNING")
        results.append({
            "Check": check,
            "Issues": int(issue_count),
            "Total_Records": int(total),
            "Severity": severity,
            "Status": status,
            "Details": details,
        })

    add_result("Missing cells", int(df.isna().sum().sum()), "Warning", "Count of null cells across all columns")
    add_result("Exact duplicate rows", int(df.duplicated().sum()), "Warning", "Identical full rows")
    return pd.DataFrame(results)


def calculate_quality_score(qa_report: pd.DataFrame):
    if qa_report.empty:
        return 100.0, "APPROVED"
    passed = int((qa_report["Status"] == "PASS").sum())
    score = round((passed / len(qa_report)) * 100, 2)
    if (qa_report["Status"] == "FAIL").any():
        approval = "NOT APPROVED"
    elif (qa_report["Status"] == "WARNING").any():
        approval = "REVIEW REQUIRED"
    else:
        approval = "APPROVED"
    return score, approval


def detect_outliers(df: pd.DataFrame) -> pd.DataFrame:
    numeric = df.select_dtypes(include=np.number)
    rows = []
    for col in numeric.columns:
        values = numeric[col].dropna()
        if values.empty:
            continue
        q1, q3 = values.quantile(0.25), values.quantile(0.75)
        iqr = q3 - q1
        lower, upper = q1 - 1.5 * iqr, q3 + 1.5 * iqr
        rows.append({
            "Column": col,
            "Q1": round(q1, 2),
            "Q3": round(q3, 2),
            "IQR": round(iqr, 2),
            "Lower_Limit": round(lower, 2),
            "Upper_Limit": round(upper, 2),
            "Outlier_Count": int(((values < lower) | (values > upper)).sum()),
        })
    return pd.DataFrame(rows)


def build_business_analytics(df: pd.DataFrame) -> dict:
    df = df.copy()
    column_map = {str(col).strip().lower(): col for col in df.columns}

    def find_column(names):
        for name in names:
            if name.lower() in column_map:
                return column_map[name.lower()]
        return None

    date_col = find_column(["date", "order_date", "order date", "transaction date"])
    category_col = find_column(["category", "product category", "product_category"])
    product_col = find_column(["product", "product name", "item"])
    region_col = find_column(["region", "location", "city"])
    quantity_col = find_column(["quantity", "qty"])
    revenue_col = find_column(["revenue", "sales", "total amount", "total_amount", "net sales"])
    price_col = find_column(["unit_price_inr", "price per unit", "unit price", "selling price"])
    discount_col = find_column(["discount_pct", "discount percent", "discount"])
    cost_col = find_column(["unit_cost_inr", "unit cost", "cost per unit"])

    if revenue_col:
        df["_Revenue"] = pd.to_numeric(df[revenue_col], errors="coerce")
    elif quantity_col and price_col:
        gross = pd.to_numeric(df[quantity_col], errors="coerce") * pd.to_numeric(df[price_col], errors="coerce")
        if discount_col:
            disc = pd.to_numeric(df[discount_col], errors="coerce").fillna(0)
            if disc.max() > 1:
                disc = disc / 100
            df["_Revenue"] = gross * (1 - disc.clip(0, 1))
        else:
            df["_Revenue"] = gross
    else:
        df["_Revenue"] = np.nan

    if quantity_col and cost_col and df["_Revenue"].notna().any():
        df["_Profit"] = df["_Revenue"] - (
            pd.to_numeric(df[quantity_col], errors="coerce") * pd.to_numeric(df[cost_col], errors="coerce")
        )
    else:
        df["_Profit"] = np.nan

    kpis = pd.DataFrame([
        ["Total Transactions", len(df)],
        ["Total Revenue", df["_Revenue"].sum()],
        ["Average Transaction Revenue", df["_Revenue"].mean()],
        ["Total Profit", df["_Profit"].sum()],
        ["Average Order Quantity", pd.to_numeric(df[quantity_col], errors="coerce").mean() if quantity_col else np.nan],
    ], columns=["Metric", "Value"])

    def grouped(group_col):
        if not group_col:
            return pd.DataFrame()
        return (
            df.groupby(group_col, dropna=False)
            .agg(
                Transactions=("_Revenue", "count"),
                Revenue=("_Revenue", "sum"),
                Average_Revenue=("_Revenue", "mean"),
                Profit=("_Profit", "sum"),
            )
            .reset_index()
            .sort_values("Revenue", ascending=False)
        )

    monthly = pd.DataFrame()
    if date_col:
        df["_Date"] = pd.to_datetime(df[date_col], errors="coerce")
        monthly = (
            df.dropna(subset=["_Date"])
            .assign(Month=lambda x: x["_Date"].dt.to_period("M").astype(str))
            .groupby("Month")
            .agg(Transactions=("_Revenue", "count"), Revenue=("_Revenue", "sum"))
            .reset_index()
            .sort_values("Month")
        )

    return {
        "business_kpis": kpis,
        "category_performance": grouped(category_col),
        "product_performance": grouped(product_col),
        "region_performance": grouped(region_col),
        "monthly_performance": monthly,
    }


def make_excel_bytes(raw_df, cleaned_df, profile, qa_report, biz) -> bytes:
    buf = io.BytesIO()
    with pd.ExcelWriter(buf, engine="openpyxl") as writer:
        raw_df.to_excel(writer, sheet_name="Original Data", index=False)
        cleaned_df.to_excel(writer, sheet_name="Cleaned Data", index=False)
        profile.to_excel(writer, sheet_name="Data Profile", index=False)
        qa_report.to_excel(writer, sheet_name="QA Report", index=False)
        biz["business_kpis"].to_excel(writer, sheet_name="Business KPIs", index=False)
        if not biz["category_performance"].empty:
            biz["category_performance"].to_excel(writer, sheet_name="By Category", index=False)
        if not biz["region_performance"].empty:
            biz["region_performance"].to_excel(writer, sheet_name="By Region", index=False)
        if not biz["product_performance"].empty:
            biz["product_performance"].to_excel(writer, sheet_name="By Product", index=False)
    return buf.getvalue()


def make_pdf_bytes(quality_score, approval, biz) -> bytes:
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4)
    styles = getSampleStyleSheet()
    story = [
        Paragraph("AI Data Analytics Summary", styles["Title"]),
        Spacer(1, 14),
        Paragraph(f"Quality Score: {quality_score}% | Status: {approval}", styles["Heading2"]),
        Spacer(1, 10),
    ]
    rows = [["Metric", "Value"]]
    for _, r in biz["business_kpis"].iterrows():
        val = r["Value"]
        if pd.isna(val):
            fmt = "N/A"
        elif "Revenue" in r["Metric"] or "Profit" in r["Metric"]:
            fmt = f"INR {val:,.2f}"
        else:
            fmt = f"{val:,.2f}"
        rows.append([str(r["Metric"]), fmt])
    tbl = Table(rows, repeatRows=1)
    tbl.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.lightgrey),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
        ("PADDING", (0, 0), (-1, -1), 6),
    ]))
    story.append(tbl)
    doc.build(story)
    return buf.getvalue()


# ---------------------------------------------------------------------------
# Streamlit UI
# ---------------------------------------------------------------------------
st.title("📊 AI-Powered Data Analytics Platform")
st.caption("Upload a CSV or Excel dataset to profile, clean, validate, analyze, ask Gemini AI, and export Excel/PDF reports.")

with st.sidebar:
    st.header("1. Upload Dataset")
    uploaded_file = st.file_uploader("Upload CSV or Excel", type=["csv", "xlsx", "xls"])

if uploaded_file is None:
    st.info("👈 Upload a CSV or Excel file from the left sidebar to begin.")
    st.stop()

file_key = f"{uploaded_file.name}_{uploaded_file.size}"
if st.session_state.get("file_key") != file_key:
    if uploaded_file.name.lower().endswith(".csv"):
        raw_df = pd.read_csv(uploaded_file)
    else:
        raw_df = pd.read_excel(uploaded_file)
    st.session_state["file_key"] = file_key
    st.session_state["raw_df"] = raw_df
    st.session_state["active_df"] = clean_dataset(raw_df)[0]

raw_df = st.session_state["raw_df"]
active_df = st.session_state["active_df"]

profile_df = data_profiling(active_df)
qa_report = data_quality_engine(active_df)
quality_score, approval = calculate_quality_score(qa_report)
outliers_df = detect_outliers(active_df)
biz = build_business_analytics(active_df)

tab1, tab2, tab3, tab4 = st.tabs([
    "1. Profile & QA",
    "2. Review & Clean",
    "3. Business Dashboard",
    "4. AI Analyst & Export",
])

with tab1:
    c1, c2, c3, c4 = st.columns(4)
    c1.metric("Rows", f"{len(active_df):,}")
    c2.metric("Columns", f"{active_df.shape[1]:,}")
    c3.metric("Quality Score", f"{quality_score}%")
    c4.metric("QA Status", approval)
    st.subheader("Column Profile")
    st.dataframe(profile_df, use_container_width=True)
    st.subheader("Data Quality Checks")
    st.dataframe(qa_report, use_container_width=True)
    if not outliers_df.empty:
        st.subheader("Outlier Detection (IQR)")
        st.dataframe(outliers_df, use_container_width=True)

with tab2:
    st.subheader("Data Cleaning Approval Centre")
    dup_count = int(raw_df.duplicated().sum())
    rm_dups = st.checkbox(f"Remove {dup_count} exact duplicate rows", value=True)
    std_case = st.checkbox("Standardize text casing (Title Case) for categorical columns", value=True)
    fill_missing = st.checkbox("Fill missing values (median for numeric, mode for text)", value=True)

    if st.button("Apply Approved Cleaning", type="primary"):
        df_clean, logs = clean_dataset(raw_df, remove_exact_duplicates=rm_dups, standardize_casing=std_case)
        if fill_missing:
            for col in df_clean.columns:
                if df_clean[col].isna().sum() == 0:
                    continue
                if pd.api.types.is_numeric_dtype(df_clean[col]):
                    val = df_clean[col].median()
                    if pd.notna(val):
                        df_clean[col] = df_clean[col].fillna(val)
                        logs.append(f"Filled missing values in '{col}' with median")
                else:
                    modes = df_clean[col].mode(dropna=True)
                    if not modes.empty:
                        df_clean[col] = df_clean[col].fillna(modes.iloc[0])
                        logs.append(f"Filled missing values in '{col}' with mode")
        st.session_state["active_df"] = df_clean
        st.success("Cleaning applied! Refreshing all tabs.")
        for item in logs:
            st.write(f"- {item}")
        st.rerun()

    st.subheader("Active Dataset Preview")
    st.dataframe(active_df.head(20), use_container_width=True)

with tab3:
    st.subheader("Business Performance Dashboard")
    kpis = biz["business_kpis"]
    cols = st.columns(len(kpis))
    for i, (_, row) in enumerate(kpis.iterrows()):
        val = row["Value"]
        if pd.isna(val):
            fmt = "N/A"
        elif "Revenue" in row["Metric"] or "Profit" in row["Metric"]:
            fmt = f"₹{val:,.2f}"
        else:
            fmt = f"{val:,.2f}"
        cols[i].metric(row["Metric"], fmt)

    c_left, c_right = st.columns(2)
    if not biz["category_performance"].empty:
        cat_tbl = biz["category_performance"]
        c_left.plotly_chart(px.bar(cat_tbl, x=cat_tbl.columns[0], y="Revenue", title="Revenue by Category"), use_container_width=True)
    if not biz["region_performance"].empty:
        reg_tbl = biz["region_performance"]
        c_right.plotly_chart(px.bar(reg_tbl, x=reg_tbl.columns[0], y="Revenue", title="Revenue by Region"), use_container_width=True)

    if not biz["monthly_performance"].empty:
        st.plotly_chart(px.line(biz["monthly_performance"], x="Month", y="Revenue", markers=True, title="Monthly Revenue Trend"), use_container_width=True)

    if not biz["product_performance"].empty:
        st.subheader("Top 10 Products by Revenue")
        st.dataframe(biz["product_performance"].head(10), use_container_width=True)

with tab4:
    st.subheader("Ask Gemini AI Business Analyst")
    question = st.text_area("Ask a question about your data:", placeholder="Which category and region generate the highest revenue?")
    if st.button("Ask AI Analyst"):
        api_key = st.secrets.get("GEMINI_API_KEY") if "GEMINI_API_KEY" in st.secrets else os.environ.get("GEMINI_API_KEY")
        if not api_key:
            st.warning("Add GEMINI_API_KEY in Streamlit Secrets (Settings → Secrets) to enable AI analysis.")
        elif not question.strip():
            st.warning("Please enter a question first.")
        else:
            from google import genai
            client = genai.Client(api_key=api_key)
            context = {
                "business_kpis": biz["business_kpis"].to_dict(orient="records"),
                "category_performance": biz["category_performance"].to_dict(orient="records"),
                "region_performance": biz["region_performance"].to_dict(orient="records"),
                "monthly_performance": biz["monthly_performance"].to_dict(orient="records"),
                "qa_report": qa_report.to_dict(orient="records"),
            }
            prompt = (
                "You are an experienced Retail Business Analyst. "
                f"Analyze these verified analytics results:\n{json.dumps(context, default=str)}\n\n"
                f"USER QUESTION: {question}\n\n"
                "Answer using ONLY exact numbers from the supplied data. "
                "Structure as: Direct Answer, Data Evidence, Business Interpretation, Recommendations."
            )
            with st.spinner("Analyzing with Gemini..."):
                resp = client.models.generate_content(model="gemini-3.5-flash-lite", contents=prompt)
                st.markdown(resp.text)

    st.divider()
    st.subheader("Export Reports")
    d1, d2 = st.columns(2)
    d1.download_button(
        "📥 Download Excel Report (.xlsx)",
        data=make_excel_bytes(raw_df, active_df, profile_df, qa_report, biz),
        file_name="AI_Data_Analytics_Final_Report.xlsx",
        mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )
    d2.download_button(
        "📄 Download PDF Summary (.pdf)",
        data=make_pdf_bytes(quality_score, approval, biz),
        file_name="AI_Data_Analytics_Summary.pdf",
        mime="application/pdf",
    )
