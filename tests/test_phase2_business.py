import pandas as pd
from analytics_core.business_analytics import build_business_analytics
from analytics_core.exporters import export_excel_bytes, export_pdf_bytes
from ai_services import prepare_analytics_context, build_analyst_prompt


def _retail_df():
    return pd.DataFrame({
        "Order_Date": ["2025-01-10", "2025-01-20", "2025-02-05"],
        "Category": ["Electronics", "Electronics", "Clothing"],
        "Product": ["Laptop", "Mouse", "Jacket"],
        "Region": ["East", "West", "East"],
        "Quantity": [2, 5, 1],
        "Unit_Price_INR": [50000, 1000, 3000],
        "Discount_Pct": [0.10, 0.0, 0.0],
        "Unit_Cost_INR": [40000, 500, 1500],
        "Email": ["a@b.com", "c@d.com", "e@f.com"],
    })


def test_business_analytics_and_exports():
    df = _retail_df()
    biz = build_business_analytics(df)
    kpis = biz["business_kpis"]
    rev = float(kpis.loc[kpis["Metric"] == "Total Revenue", "Value"].iloc[0])
    assert rev == 98000.0
    assert not biz["category_performance"].empty
    assert not biz["monthly_performance"].empty

    xlsx = export_excel_bytes({"KPIs": kpis, "By_Category": biz["category_performance"]})
    assert xlsx[:2] == b"PK"

    pdf = export_pdf_bytes("AI Data Analytics Summary", 100.0, "APPROVED", kpis)
    assert pdf[:4] == b"%PDF"


def test_ai_context_redacts_pii():
    df = _retail_df()
    ctx = prepare_analytics_context({"raw_data": df, "sample": df}, pii_columns=["Email"])
    assert "raw_data" not in ctx
    assert all("Email" not in r for r in ctx["sample"])
    prompt = build_analyst_prompt("What is total revenue?", ctx)
    assert "Direct Answer" in prompt
