"""Auditable, non-destructive data cleaning helpers."""
from typing import List, Optional, Tuple
import pandas as pd


def clean_dataset(
    df: pd.DataFrame,
    remove_exact_duplicates: bool = True,
    standardize_casing: bool = True,
) -> Tuple[pd.DataFrame, List[str]]:
    cleaned = df.copy()
    log: List[str] = []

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
        cleaned[col] = cleaned[col].map(
            lambda value: value.strip() if isinstance(value, str) else value
        )
    if text_cols:
        log.append("Trimmed surrounding whitespace in text columns")

    if standardize_casing:
        for col in text_cols:
            if any(skip in col for skip in ["id", "code", "email", "url", "date"]):
                continue
            unique_ratio = cleaned[col].nunique(dropna=True) / max(len(cleaned), 1)
            if unique_ratio < 0.5:
                cleaned[col] = cleaned[col].map(
                    lambda value: value.title() if isinstance(value, str) else value
                )
                log.append(f"Standardized text casing (Title Case) in '{col}'")

    duplicate_count = int(cleaned.duplicated().sum())
    if remove_exact_duplicates and duplicate_count:
        cleaned = cleaned.drop_duplicates().copy()
        log.append(f"Removed {duplicate_count} exact duplicate rows")

    return cleaned, log


def handle_missing_values(
    df: pd.DataFrame,
    numeric_strategy: Optional[str] = None,
    text_fill_value: Optional[str] = None,
) -> Tuple[pd.DataFrame, List[str]]:
    result = df.copy()
    actions: List[str] = []
    for col in result.columns:
        missing_count = int(result[col].isna().sum())
        if missing_count == 0:
            continue
        if pd.api.types.is_numeric_dtype(result[col]) and numeric_strategy == "median":
            median_value = result[col].median()
            if pd.notna(median_value):
                result[col] = result[col].fillna(median_value)
                actions.append(f"{col}: filled {missing_count} missing values with median")
        elif text_fill_value is not None:
            result[col] = result[col].fillna(text_fill_value)
            actions.append(f"{col}: filled {missing_count} missing values with {text_fill_value!r}")
    return result, actions
