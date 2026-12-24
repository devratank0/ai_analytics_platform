"""Pure-Python context preparation and prompt builder for Gemini AI Analyst."""
import json
from typing import Any, Dict, List
import pandas as pd

from analytics_core.pii import redact_pii_records


def prepare_analytics_context(
    results: Dict[str, Any],
    pii_columns: List[str] | None = None,
    row_limit: int = 30,
) -> Dict[str, Any]:
    """Serialize summary tables only (never raw full datasets) with PII redacted."""
    excluded = {"raw_data", "cleaned_data", "transformed_data", "analysis_data", "approved_cleaned_data"}
    pii = pii_columns or []
    context: Dict[str, Any] = {}
    for key, value in results.items():
        if key in excluded:
            continue
        if isinstance(value, pd.DataFrame):
            records = value.head(row_limit).to_dict(orient="records")
            context[key] = redact_pii_records(records, pii) if pii else records
        elif isinstance(value, pd.Series):
            context[key] = value.to_dict()
        else:
            try:
                json.dumps(value)
                context[key] = value
            except (TypeError, ValueError):
                context[key] = str(value)[:1000]
    return context


def build_analyst_prompt(question: str, context: Dict[str, Any]) -> str:
    """Create a grounded prompt that separates verified facts from recommendations."""
    payload = json.dumps(context, indent=2, default=str)
    return (
        "You are an experienced Business Analyst.\n"
        "Analyze ONLY the verified analytics results below:\n"
        f"{payload}\n\n"
        f"USER QUESTION: {question}\n\n"
        "INSTRUCTIONS:\n"
        "1. Answer using ONLY the supplied numbers.\n"
        "2. Do not invent missing figures.\n"
        "3. Structure as: Direct Answer, Data Evidence, Business Interpretation, Recommendations."
    )