"""IQR-based outlier detection."""
import numpy as np
import pandas as pd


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
        count = int(((values < lower) | (values > upper)).sum())
        rows.append({
            "Column": col,
            "Q1": float(q1),
            "Q3": float(q3),
            "IQR": float(iqr),
            "Lower_Limit": float(lower),
            "Upper_Limit": float(upper),
            "Outlier_Count": count,
        })
    return pd.DataFrame(rows)
