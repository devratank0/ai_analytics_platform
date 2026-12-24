"""Deterministic business KPIs, grouped performance, and monthly trends."""
from typing import Dict, List, Optional
import numpy as np
import pandas as pd


def _find_column(column_map: Dict[str, str], possible_names: List[str]) -> Optional[str]:
    for name in possible_names:
        if name.lower() in column_map:
            return column_map[name.lower()]
    return None


def build_business_analytics(df: pd.DataFrame) -> Dict[str, object]:
    """Compute schema-aware revenue, profit, KPIs, and grouped performance tables."""
    if not isinstance(df, pd.DataFrame) or df.empty:
        raise ValueError("Input must be a non-empty pandas DataFrame.")

    data = df.copy()
    column_map = {str(col).strip().lower(): col for col in data.columns}

    date_col = _find_column(column_map, ["date", "order_date", "order date", "transaction date"])
    category_col = _find_column(column_map, ["category", "product category", "product_category"])
    product_col = _find_column(column_map, ["product", "product name", "item"])
    region_col = _find_column(column_map, ["region", "location", "city"])
    quantity_col = _find_column(column_map, ["quantity", "qty"])
    revenue_col = _find_column(column_map, ["revenue", "sales", "total amount", "total_amount", "net sales"])
    price_col = _find_column(column_map, ["unit_price_inr", "price per unit", "unit price", "selling price"])
    discount_col = _find_column(column_map, ["discount_pct", "discount percent", "discount"])
    cost_col = _find_column(column_map, ["unit_cost_inr", "unit cost", "cost per unit"])

    if revenue_col:
        data["_Revenue"] = pd.to_numeric(data[revenue_col], errors="coerce")
    elif quantity_col and price_col:
        qty = pd.to_numeric(data[quantity_col], errors="coerce")
        price = pd.to_numeric(data[price_col], errors="coerce")
        gross = qty * price
        if discount_col:
            disc = pd.to_numeric(data[discount_col], errors="coerce").fillna(0)
            if disc.max() > 1:
                disc = disc / 100.0
            data["_Revenue"] = gross * (1 - disc.clip(0, 1))
        else:
            data["_Revenue"] = gross
    else:
        data["_Revenue"] = np.nan

    if quantity_col and cost_col and data["_Revenue"].notna().any():
        data["_Profit"] = data["_Revenue"] - (
            pd.to_numeric(data[quantity_col], errors="coerce")
            * pd.to_numeric(data[cost_col], errors="coerce")
        )
    else:
        data["_Profit"] = np.nan

    kpis = pd.DataFrame([
        ["Total Transactions", len(data)],
        ["Total Revenue", float(data["_Revenue"].sum()) if data["_Revenue"].notna().any() else np.nan],
        ["Average Transaction Revenue", float(data["_Revenue"].mean()) if data["_Revenue"].notna().any() else np.nan],
        ["Total Profit", float(data["_Profit"].sum()) if data["_Profit"].notna().any() else np.nan],
        ["Average Order Quantity", float(pd.to_numeric(data[quantity_col], errors="coerce").mean()) if quantity_col else np.nan],
    ], columns=["Metric", "Value"])

    def _grouped(col: Optional[str]) -> pd.DataFrame:
        if not col:
            return pd.DataFrame()
        return (
            data.groupby(col, dropna=False)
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
        data["_Date"] = pd.to_datetime(data[date_col], errors="coerce")
        monthly = (
            data.dropna(subset=["_Date"])
            .assign(Month=lambda x: x["_Date"].dt.to_period("M").astype(str))
            .groupby("Month")
            .agg(Transactions=("_Revenue", "count"), Revenue=("_Revenue", "sum"))
            .reset_index()
            .sort_values("Month")
        )

    return {
        "business_kpis": kpis,
        "category_performance": _grouped(category_col),
        "product_performance": _grouped(product_col),
        "region_performance": _grouped(region_col),
        "monthly_performance": monthly,
        "detected_columns": {
            "date": date_col,
            "category": category_col,
            "product": product_col,
            "region": region_col,
            "quantity": quantity_col,
            "revenue": revenue_col or ("Calculated from quantity * price" if quantity_col and price_col else None),
            "cost": cost_col,
        },
    }
