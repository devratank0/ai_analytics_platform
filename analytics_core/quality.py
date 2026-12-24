"""Data quality engine and approval gate scoring."""
from typing import List, Optional, Tuple
import pandas as pd


def data_quality_engine(
    df: pd.DataFrame,
    primary_key: Optional[str] = None,
    required_columns: Optional[List[str]] = None,
) -> pd.DataFrame:
    results = []
    total = len(df)

    def add_result(check: str, issue_count: int, severity: str = "Warning", details: str = "") -> None:
        if issue_count == 0:
            status = "PASS"
        elif severity == "Critical":
            status = "FAIL"
        else:
            status = "WARNING"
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

    for col in (required_columns or []):
        if col not in df.columns:
            add_result(f"Required column: {col}", 1, "Critical", "Column is absent")
        else:
            add_result(f"Missing values in required column: {col}", int(df[col].isna().sum()), "Critical", "Required field must be populated")

    if primary_key:
        if primary_key not in df.columns:
            add_result(f"Primary key exists: {primary_key}", 1, "Critical", "Column is absent")
        else:
            add_result(f"Null primary keys: {primary_key}", int(df[primary_key].isna().sum()), "Critical")
            add_result(f"Duplicate primary keys: {primary_key}", int(df[primary_key].duplicated().sum()), "Critical")

    return pd.DataFrame(results)


def calculate_quality_score(qa_report: pd.DataFrame) -> Tuple[float, str]:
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
