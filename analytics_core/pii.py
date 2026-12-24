"""Pre-AI PII column detection and record redaction."""
import re
from typing import Any, Dict, List
import pandas as pd

_PII_KEYWORDS = ("email", "phone", "mobile", "pan", "aadhaar", "ssn", "address", "card", "password")
_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def detect_pii_columns(df: pd.DataFrame) -> List[str]:
    flagged = []
    for col in df.columns:
        col_l = str(col).lower()
        if any(kw in col_l for kw in _PII_KEYWORDS):
            flagged.append(str(col))
            continue
        if df[col].dtype == "object" or str(df[col].dtype) == "string":
            sample = df[col].dropna().astype(str).head(25)
            if not sample.empty and sample.apply(lambda v: bool(_EMAIL_RE.match(v.strip()))).any():
                flagged.append(str(col))
    return flagged


def redact_pii_records(records: List[Dict[str, Any]], pii_columns: List[str]) -> List[Dict[str, Any]]:
    pii_set = {c.lower() for c in pii_columns}
    return [
        {k: v for k, v in row.items() if str(k).lower() not in pii_set}
        for row in records
    ]
