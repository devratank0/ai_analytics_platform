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
    page_title="AI Data Analytics Platform",
    page_icon="📊",
    layout="wide",
    initial_sidebar_state="expanded",
)

# ---------------------------------------------------------------------------
# Professional SaaS Styling
# ---------------------------------------------------------------------------
st.markdown(
    """
    <style>
    .block-container {
        padding-top: 1.8rem;
        padding-bottom: 2.5rem;
        max-width: 1280px;
    }
    .eyebrow {
        display: inline-block;
        padding: 0.25rem 0.7rem;
        border-radius: 999px;
        background: rgba(16, 185, 129, 0.14);
        border: 1px solid rgba(16, 185, 129, 0.35);
        color: #34D399;
        font-size: 0.78rem;
        font-weight: 700;
        letter-spacing: 0.04em;
        text-transform: uppercase;
        margin-bottom: 0.85rem;
    }
    .hero-box {
        padding: 2.4rem 2.2rem;
        border-radius: 16px;
        background: radial-gradient(circle at top right, rgba(16, 185, 129, 0.18), transparent 45%),
                    linear-gradient(135deg, #0F172A 0%, #1E293B 100%);
        border: 1px solid #334155;
        margin-bottom: 1.5rem;
        box-shadow: 0 12px 32px rgba(0, 0, 0, 0.25);
    }
    .hero-title {
        font-size: 2.25rem;
        font-weight: 800;
        color: #F8FAFC;
        line-height: 1.2;
        margin-bottom: 0.6rem;
    }
    .hero-sub {
        font-size: 1.05rem;
        color: #CBD5E1;
        max-width: 780px;
        line-height: 1.55;
    }
    .feature-card {
        padding: 1.3rem 1.2rem;
        border-radius: 14px;
        background: #1E293B;
        border: 1px solid #334155;
        height: 100%;
    }
    .feature-num {
        display: inline-block;
        width: 28px;
        height: 28px;
        line-height: 28px;
        text-align: center;
        border-radius: 8px;
        background: rgba(16, 185, 129, 0.15);
        color: #34D399;
        font-weight: 700;
        font-size: 0.85rem;
        margin-bottom: 0.65rem;
    }
    .feature-title {
        font-weight: 700;
        font-size: 1.02rem;
        color: #F8FAFC;
        margin-bottom: 0.35rem;
    }
    .feature-desc {
        font-size: 0.89rem;
        color: #94A3B8;
        line-height: 1.45;
    }
    .step-strip {
        display: flex;
        flex-wrap: wrap;
        gap: 0.5rem;
        margin: 0.6rem 0 1.1rem 0;
    }
    .step-pill {
        padding: 0.35rem 0.85rem;
        border-radius: 999px;
        background: #1E293B;
        border: 1px solid #334155;
        color: #CBD5E1;
        font-size: 0.82rem;
        font-weight: 600;
    }
    .privacy-strip {
        margin-top: 1.8rem;
        padding: 0.85rem 1.1rem;
        border-radius: 10px;
        background: rgba(16, 185, 129, 0.08);
        border: 1px solid rgba(16, 185, 129, 0.25);
        color: #A7F3D0;
        font-size: 0.88rem;
        text-align: center;
    }
    div[data-testid="stMetric"] {
        background: #1E293B;
        border: 1px solid #334155;
        padding: 0.9rem 1rem;
        border-radius: 12px;
    }
    div[data-testid="stMetricValue"] {
        font-size: 1.4rem !important;
        white-space: normal !important;
        overflow-wrap: break-word !important;
    }
    .stTabs [data-baseweb="tab-list"] {
        gap: 0.5rem;
        border-bottom: 1px solid #334155;
        padding-bottom: 0.25rem;
    }
    .stTabs [data-baseweb="tab"] {
        background: transparent;
        border-radius: 8px 8px 0 0;
        padding: 0.55rem 1rem;
        font-weight: 600;
        color: #94A3B8;
    }
    .stTabs [aria-selected="true"] {
        color: #10B981 !important;
    }
    .app-footer {
        margin-top: 2rem;
        padding-top: 1rem;
        border-top: 1px solid #334155;
        color: #64748B;
        font-size: 0.8rem;
        text-align: center;
    }
    </style>
    """,
    unsafe_allow_html=True,
)

MAX_AI_QUERIES_PER_SESSION = 10


# ---------------------------------------------------------------------------
# Sample Data & Cached Loaders
# ---------------------------------------------------------------------------
@st.cache_data
def load_sample_data() -> pd.DataFrame:
    rows = [
        ("ORD10001", "2025-01-12", "CUST1001", "Central", "Clothing", "Jacket", 5, 3299, 0.00, 1750, "Credit Card"),
        ("ORD10002", "2025-01-25", "CUST1002", "east", "Clothing", "Jacket", 4, 3299, 0.20, 1750, "Net Banking"),
        ("ORD10003", "2025-02-04", "CUST1003", "North", "Electronics", "Laptop", 2, 52000, 0.05, 41000, "Credit Card"),
        ("ORD10004", "2025-02-18", "CUST1004", "South", "Home & Kitchen", "Cookware Set", 4, 2200, 0.20, 1200, "UPI"),
        ("ORD10005", "2025-03-03", "CUST1005", "West", "Furniture", "Office Chair", 3, 7500, 0.10, 4800, "Debit Card"),
        ("ORD10006", "2025-03-19", "CUST1006", "Central", "Electronics", "Headphones", 5, 2999, 0.15, 1800, "UPI"),
        ("ORD10007", "2025-04-08", "CUST1007", "East", "Furniture", "Desk", 2, 12500, 0.00, 8900, "Credit Card"),
        ("ORD10008", "2025-04-22", "CUST1008", None, "Clothing", "Jeans", 3, 1799, 0.05, 850, "Cash"),
        ("ORD10009", "2025-05-05", "CUST1009", "North", "Electronics", "Laptop", 1, 52000, 0.10, 41000, "Net Banking"),
        ("ORD10010", "2025-05-17", "CUST1010", "South", "Home & Kitchen", "Mixer Grinder", 3, 3200, 0.05, 2100, "Debit Card"),
        ("ORD10011", "2025-06-02", "CUST1011", "west", "Furniture", "Bookshelf", 2, 4800, 0.00, 3100, "UPI"),
        ("ORD10012", "2025-06-15", "CUST1012", "Central", "Clothing", "T-Shirt", 6, 699, 0.25, 450, None),
        ("ORD10013", "2025-07-09", "CUST1013", "East", "Electronics", "Keyboard", 5, 1500, 0.00, 800, "Credit Card"),
        ("ORD10014", "2025-07-21", "CUST1014", "North", "Electronics", "Laptop", 2, 52000, 0.00, 41000, "Credit Card"),
        ("ORD10015", "2025-08-11", "CUST1015", "South", "Furniture", "Desk", 1, 12500, 0.15, 8900, "UPI"),
        ("ORD10016", "2025-08-29", "CUST1016", "West", "Home & Kitchen", "Water Bottle", 8, 499, 0.10, 180, "Cash"),
        ("ORD10017", "2025-09-14", "CUST1017", "Central", "Furniture", "Office Chair", 4, 7500, 0.05, 4800, "Debit Card"),
        ("ORD10018", "2025-09-27", "CUST1018", "East", "Clothing", "Jacket", 3, 3299, 0.18, 1750, "UPI"),
        ("ORD10018", "2025-09-27", "CUST1018", "East", "Clothing", "Jacket", 3, 3299, 0.18, 1750, "UPI"),
    ]
    return pd.DataFrame(
        rows,
        columns=[
            "Order_ID", "Order_Date", "Customer_ID", "Region", "Category",
            "Product", "Quantity", "Unit_Price_INR", "Discount_Pct",
            "Unit_Cost_INR", "Payment_Mode",
        ],
    )


@st.cache_data
def load_uploaded_file(file_bytes: bytes, file_name: str) -> pd.DataFrame:
    buf = io.BytesIO(file_bytes)
    if file_name.lower().endswith(".csv"):
        return pd.read_csv(buf)
    return pd.read_excel(buf)


# ---------------------------------------------------------------------------
# Core Analytics Engine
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


@st.cache_data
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

    if discount_col:
        disc_series = pd.to_numeric(df[discount_col], errors="coerce").fillna(0)
        if disc_series.max() > 1:
            disc_series = disc_series / 100
        df["_Discount"] = disc_series.clip(0, 1)
    else:
        df["_Discount"] = 0.0

    if revenue_col:
        df["_Revenue"] = pd.to_numeric(df[revenue_col], errors="coerce")
    elif quantity_col and price_col:
        gross = pd.to_numeric(df[quantity_col], errors="coerce") * pd.to_numeric(df[price_col], errors="coerce")
        df["_Revenue"] = gross * (1 - df["_Discount"])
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

    margin_leakage = pd.DataFrame()
    if price_col and cost_col:
        price_num = pd.to_numeric(df[price_col], errors="coerce")
        cost_num = pd.to_numeric(df[cost_col], errors="coerce")
        net_unit_price = price_num * (1 - df["_Discount"])
        leak_mask = (df["_Discount"] >= 0.15) | (net_unit_price < cost_num)
        if leak_mask.any():
            keep_cols = [c for c in [date_col, region_col, category_col, product_col, quantity_col, price_col, discount_col, cost_col] if c]
            leak_df = df.loc[leak_mask, keep_cols].copy()
            leak_df["Net_Unit_Price"] = net_unit_price[leak_mask].round(2)
            leak_df["Risk_Reason"] = np.where(
                net_unit_price[leak_mask] < cost_num[leak_mask],
                "Sold Below Cost",
                "High Discount (>=15%)",
            )
            margin_leakage = leak_df.head(50)

    product_perf = grouped(product_col)
    abc_table = pd.DataFrame()
    if not product_perf.empty and product_perf["Revenue"].sum() > 0:
        abc_table = product_perf.copy()
        total_rev = abc_table["Revenue"].sum()
        abc_table["Revenue_Share_Pct"] = (abc_table["Revenue"] / total_rev * 100).round(2)
        abc_table["Cumulative_Pct"] = abc_table["Revenue_Share_Pct"].cumsum().round(2)
        abc_table["ABC_Tier"] = abc_table["Cumulative_Pct"].apply(
            lambda x: "A (Top 80%)" if x <= 80 else ("B (Next 15%)" if x <= 95 else "C (Last 5%)")
        )

    return {
        "business_kpis": kpis,
        "category_performance": grouped(category_col),
        "product_performance": product_perf,
        "region_performance": grouped(region_col),
        "monthly_performance": monthly,
        "margin_leakage": margin_leakage,
        "abc_analysis": abc_table,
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
        if not biz["abc_analysis"].empty:
            biz["abc_analysis"].to_excel(writer, sheet_name="ABC Analysis", index=False)
        if not biz["margin_leakage"].empty:
            biz["margin_leakage"].to_excel(writer, sheet_name="Margin Leakage", index=False)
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
    story.append(Spacer(1, 24))
    story.append(
        Paragraph(
            "Generated with AI Data Analytics Platform — analyze your own CSV/Excel free.",
            styles["Italic"],
        )
    )
    doc.build(story)
    return buf.getvalue()


def style_chart(fig):
    fig.update_layout(
        template="plotly_dark",
        paper_bgcolor="rgba(0,0,0,0)",
        plot_bgcolor="rgba(30,41,59,0.55)",
        font=dict(color="#E2E8F0"),
        title_font=dict(size=15, color="#F8FAFC"),
        margin=dict(l=20, r=20, t=48, b=20),
    )
    return fig


# ---------------------------------------------------------------------------
# Sidebar
# ---------------------------------------------------------------------------
with st.sidebar:
    st.markdown("### 📊 Data Analytics Studio")
    st.caption("Upload a spreadsheet or load the demo dataset to start.")
    st.divider()
    uploaded_file = st.file_uploader("Upload CSV or Excel", type=["csv", "xlsx", "xls"])
    if st.button("🚀 Try Sample Dataset", use_container_width=True, type="primary"):
        sample_df = load_sample_data()
        st.session_state["file_key"] = "sample_retail_dataset"
        st.session_state["raw_df"] = sample_df
        st.session_state["active_df"] = clean_dataset(sample_df)[0]
        st.rerun()
    if st.session_state.get("raw_df") is not None:
        if st.button("🔄 Reset / Clear Data", use_container_width=True):
            for k in ["file_key", "raw_df", "active_df"]:
                st.session_state.pop(k, None)
            st.rerun()
    st.divider()
    st.caption("🔒 Session-only processing. Files are kept in memory and never stored.")

if uploaded_file is not None:
    file_key = f"{uploaded_file.name}_{uploaded_file.size}"
    if st.session_state.get("file_key") != file_key:
        raw_df = load_uploaded_file(uploaded_file.getvalue(), uploaded_file.name)
        st.session_state["file_key"] = file_key
        st.session_state["raw_df"] = raw_df
        st.session_state["active_df"] = clean_dataset(raw_df)[0]

# ---------------------------------------------------------------------------
# Landing View (No Dataset Loaded)
# ---------------------------------------------------------------------------
if st.session_state.get("raw_df") is None:
    st.markdown(
        """
        <div class="hero-box">
            <div class="eyebrow">Automated Business Intelligence</div>
            <div class="hero-title">Turn Messy Excel Sheets into Board-Ready Reports in 30 Seconds</div>
            <div class="hero-sub">
                Profile raw spreadsheets, audit data quality, detect margin leakage and ABC product tiers,
                ask plain-English business questions, and export polished Excel &amp; PDF reports.
            </div>
        </div>
        """,
        unsafe_allow_html=True,
    )

    cta1, cta2 = st.columns([1, 2])
    with cta1:
        if st.button("🚀 Launch Sample Dataset", type="primary", use_container_width=True):
            sample_df = load_sample_data()
            st.session_state["file_key"] = "sample_retail_dataset"
            st.session_state["raw_df"] = sample_df
            st.session_state["active_df"] = clean_dataset(sample_df)[0]
            st.rerun()
    with cta2:
        st.info("👈 Or upload your own **CSV / Excel** file from the left sidebar.")

    st.write("")
    f1, f2, f3, f4 = st.columns(4)
    cards = [
        ("01", "Auto-Clean & QA", "Flags missing cells, exact duplicates, and casing errors with an instant quality score."),
        ("02", "Interactive KPIs", "Tracks revenue, profit, category, region, monthly trends, ABC tiers, and margin risks."),
        ("03", "AI Business Analyst", "Answers plain-English questions backed strictly by your verified analytics summary tables."),
        ("04", "Excel & PDF Exports", "Generates multi-sheet Excel workbooks and executive PDF summaries in one click."),
    ]
    for col, (num, title, desc) in zip([f1, f2, f3, f4], cards):
        with col:
            st.markdown(
                f'<div class="feature-card">'
                f'<div class="feature-num">{num}</div>'
                f'<div class="feature-title">{title}</div>'
                f'<div class="feature-desc">{desc}</div>'
                f'</div>',
                unsafe_allow_html=True,
            )

    st.markdown(
        '<div class="privacy-strip">🔒 <b>Privacy first:</b> Your data stays in memory during your session — never stored, shared, or sold.</div>',
        unsafe_allow_html=True,
    )
    st.stop()

# ---------------------------------------------------------------------------
# Main App Workflow (Dataset Loaded)
# ---------------------------------------------------------------------------
raw_df = st.session_state["raw_df"]
active_df = st.session_state["active_df"]

profile_df = data_profiling(active_df)
qa_report = data_quality_engine(active_df)
quality_score, approval = calculate_quality_score(qa_report)
outliers_df = detect_outliers(active_df)
biz = build_business_analytics(active_df)

st.markdown("## 📊 AI Data Analytics Platform")
st.markdown(
    """
    <div class="step-strip">
        <span class="step-pill">1. Profile &amp; QA</span>
        <span class="step-pill">2. Review &amp; Clean</span>
        <span class="step-pill">3. Business Dashboard</span>
        <span class="step-pill">4. AI Analyst &amp; Export</span>
    </div>
    """,
    unsafe_allow_html=True,
)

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

    btn_col1, btn_col2 = st.columns([1, 3])
    with btn_col1:
        if st.button("Apply Approved Cleaning", type="primary", use_container_width=True):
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

    with btn_col2:
        if st.button("Revert to Raw Dataset"):
            st.session_state["active_df"] = raw_df.copy()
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

    st.write("")
    c_left, c_right = st.columns(2)
    if not biz["category_performance"].empty:
        cat_tbl = biz["category_performance"]
        fig_cat = style_chart(
            px.bar(
                cat_tbl,
                x=cat_tbl.columns[0],
                y="Revenue",
                title="Revenue by Category",
                color_discrete_sequence=["#10B981"],
            )
        )
        c_left.plotly_chart(fig_cat, use_container_width=True)
    if not biz["region_performance"].empty:
        reg_tbl = biz["region_performance"]
        fig_reg = style_chart(
            px.bar(
                reg_tbl,
                x=reg_tbl.columns[0],
                y="Revenue",
                title="Revenue by Region",
                color_discrete_sequence=["#38BDF8"],
            )
        )
        c_right.plotly_chart(fig_reg, use_container_width=True)

    if not biz["monthly_performance"].empty:
        fig_month = style_chart(
            px.line(
                biz["monthly_performance"],
                x="Month",
                y="Revenue",
                markers=True,
                title="Monthly Revenue Trend",
                color_discrete_sequence=["#10B981"],
            )
        )
        st.plotly_chart(fig_month, use_container_width=True)

    if not biz["product_performance"].empty:
        st.subheader("Top 10 Products by Revenue")
        st.dataframe(biz["product_performance"].head(10), use_container_width=True)

    st.divider()
    a_col, m_col = st.columns(2)
    with a_col:
        st.subheader("ABC Product Segmentation")
        if not biz["abc_analysis"].empty:
            st.dataframe(biz["abc_analysis"], use_container_width=True)
        else:
            st.info("Upload a dataset with product and revenue columns to see ABC tiers.")

    with m_col:
        st.subheader("Discount & Margin Leakage Audit")
        if not biz["margin_leakage"].empty:
            st.warning(f"Flagged {len(biz['margin_leakage'])} rows with high discounts (>=15%) or sold below cost.")
            st.dataframe(biz["margin_leakage"], use_container_width=True)
        else:
            st.success("No margin leakage or high-discount risks detected.")

with tab4:
    st.subheader("Ask AI Business Analyst")
    ai_calls = st.session_state.get("ai_calls", 0)
    st.caption(f"Session AI queries used: **{ai_calls} / {MAX_AI_QUERIES_PER_SESSION}**")

    question = st.text_area(
        "Ask a question about your data:",
        placeholder="Which category and region generate the highest revenue?",
    )
    if st.button("Ask AI Analyst", type="primary"):
        api_key = st.secrets.get("GEMINI_API_KEY") if "GEMINI_API_KEY" in st.secrets else os.environ.get("GEMINI_API_KEY")
        if ai_calls >= MAX_AI_QUERIES_PER_SESSION:
            st.warning(f"You have reached the session limit of {MAX_AI_QUERIES_PER_SESSION} AI queries.")
        elif not api_key:
            st.warning("AI analysis is currently unavailable. Please try again later.")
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
                "abc_analysis": biz["abc_analysis"].head(15).to_dict(orient="records") if not biz["abc_analysis"].empty else [],
                "margin_leakage_count": len(biz["margin_leakage"]),
            }
            prompt = (
                "You are an experienced Retail Business Analyst. "
                f"Analyze these verified analytics results:\n{json.dumps(context, default=str)}\n\n"
                f"USER QUESTION: {question}\n\n"
                "Answer using ONLY exact numbers from the supplied data. "
                "Format currency values in Indian Rupees (₹ / INR). "
                "Structure as: Direct Answer, Data Evidence, Business Interpretation, Recommendations."
            )
            with st.spinner("Analyzing your data..."):
                resp = client.models.generate_content(model="gemini-3.5-flash-lite", contents=prompt)
                st.session_state["ai_calls"] = ai_calls + 1
                st.markdown(resp.text)

    st.divider()
    st.subheader("Export Reports")
    d1, d2 = st.columns(2)
    d1.download_button(
        "📥 Download Excel Report (.xlsx)",
        data=make_excel_bytes(raw_df, active_df, profile_df, qa_report, biz),
        file_name="AI_Data_Analytics_Final_Report.xlsx",
        mime="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        use_container_width=True,
    )
    d2.download_button(
        "📄 Download PDF Summary (.pdf)",
        data=make_pdf_bytes(quality_score, approval, biz),
        file_name="AI_Data_Analytics_Summary.pdf",
        mime="application/pdf",
        use_container_width=True,
    )

st.markdown(
    '<div class="app-footer">AI Data Analytics Platform · Automated Profiling, QA, Business Intelligence &amp; Reporting</div>',
    unsafe_allow_html=True,
)
