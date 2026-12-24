"""Deterministic dataset profiling helpers."""
import pandas as pd


def data_profiling(df: pd.DataFrame) -> pd.DataFrame:
    """Return a column-level profile table for a DataFrame."""
    if not isinstance(df, pd.DataFrame):
        raise TypeError("Input must be a pandas DataFrame.")
    return pd.DataFrame({
        "Column": df.columns.astype(str),
        "Data_Type": df.dtypes.astype(str).values,
        "Missing_Count": df.isna().sum().values,
        "Missing_Percentage": (df.isna().mean().values * 100).round(2),
        "Unique_Count": df.nunique(dropna=True).values,
    })
