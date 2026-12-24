import pandas as pd
from analytics_core import (
    data_profiling,
    clean_dataset,
    handle_missing_values,
    data_quality_engine,
    calculate_quality_score,
    detect_outliers,
    detect_pii_columns,
    redact_pii_records,
)


def _sample_df():
    return pd.DataFrame({
        "Order ID": ["O1", "O1", "O2", "O3"],
        "Region": ["east ", "east ", "west", None],
        "Amount": [100.0, 100.0, 200.0, 5000.0],
        "Email": ["a@b.com", "a@b.com", "c@d.com", "e@f.com"],
    })


def test_profiling_cleaning_and_qa():
    df = _sample_df()
    assert len(data_profiling(df)) == 4
    cleaned, log = clean_dataset(df)
    assert len(cleaned) == 3
    assert "region" in cleaned.columns
    assert log
    filled, actions = handle_missing_values(cleaned, numeric_strategy="median", text_fill_value="Unknown")
    assert int(filled.isna().sum().sum()) == 0
    assert actions
    score, status = calculate_quality_score(data_quality_engine(filled, primary_key="order_id"))
    assert score == 100.0
    assert status == "APPROVED"


def test_outliers_and_pii():
    df = _sample_df()
    assert "Amount" in detect_outliers(df)["Column"].tolist()
    pii = detect_pii_columns(df)
    assert "Email" in pii
    redacted = redact_pii_records(df.to_dict(orient="records"), pii)
    assert all("Email" not in r for r in redacted)
