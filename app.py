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
# Subtle UI Styling
# ---------------------------------------------------------------------------
st.markdown(
    """
    <style>
    .hero-box {
        padding: 2rem 2rem 1.5rem 2rem;
        border-radius: 14px;
        background: linear-gradient(135deg, #0F172A 0%, #1E293B 100%);
        border: 1px solid #334155;
        margin-bottom: 1.5rem;
    }
    .hero-title {
        font-size: 2.1rem;
        font-weight: 800;
        color: #F8FAFC;
        margin-bottom: 0.4rem;
    }
    .hero-sub {
        font-size: 1.05rem;
        color: #CBD5E1;
        margin-bottom: 0.8rem;
    }
    .feature-card {
        padding: 1.15rem;
        border-radius: 12px;
        background-color: #1E293B;
        border: 1px solid #334155;
        height: 100%;
    }
    .feature-title {
        font-weight: 700;
        font-size: 1rem;
        color: #10B981;
        margin-bottom: 0.35rem;
    }
    .feature-desc {
        font-size: 0.9rem;
        color: #CBD5E1;
    }
    .privacy-strip {
        margin-top: 1.5rem;
        padding: 0.75rem 1rem;
        border-radius: 8px;
        background-color: rgba(16, 185, 129, 0.08);
        border: 1px solid rgba(16, 185, 129, 0.25);
        color: #A7F3D0;
        font-size: 0.88rem;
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
        # Intentional exact duplicate row to demonstrate QA & cleaning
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
# Core Analytics Functions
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

    # Margin Leakage Audit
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

    # ABC Product Segmentation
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
