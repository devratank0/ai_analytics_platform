"""FastAPI backend exposing analytics_core and ai_services."""

import io
from typing import List, Optional

import pandas as pd
from fastapi.middleware.cors import CORSMiddleware
from fastapi import FastAPI, File, HTTPException, Query, UploadFile
from fastapi.responses import Response

from analytics_core import (
    calculate_quality_score,
    clean_dataset,
    data_profiling,
    data_quality_engine,
    detect_outliers,
    detect_pii_columns,
    handle_missing_values,
)
from analytics_core.business_analytics import build_business_analytics
from analytics_core.exporters import export_excel_bytes, export_pdf_bytes
from ai_services import build_analyst_prompt, prepare_analytics_context

app = FastAPI(title="AI Data Analytics Platform API", version="0.3.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
        "https://ai-analytics-platform-theta.vercel.app",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _read_upload(filename: str, content: bytes) -> pd.DataFrame:
    lower = (filename or "").lower()
    if lower.endswith(".csv"):
        return pd.read_csv(io.BytesIO(content))
    if lower.endswith((".xlsx", ".xls")):
        return pd.read_excel(io.BytesIO(content))
    raise HTTPException(
        status_code=400, detail="Unsupported file type. Upload CSV or Excel."
    )


def _records(df: pd.DataFrame) -> list:
    if df is None or df.empty:
        return []
    return df.astype(object).where(pd.notna(df), None).to_dict(orient="records")


@app.get("/health")
def health():
    return {"status": "ok", "version": "0.3.0"}


@app.post("/api/v1/profile")
async def profile_dataset(file: UploadFile = File(...)):
    df = _read_upload(file.filename, await file.read())
    profile = data_profiling(df)
    pii = detect_pii_columns(df)
    outliers = detect_outliers(df)
    return {
        "rows": int(len(df)),
        "columns": int(len(df.columns)),
        "profile": _records(profile),
        "pii_columns": pii,
        "outliers": _records(outliers),
    }


@app.post("/api/v1/clean")
async def clean_uploaded_dataset(
    file: UploadFile = File(...),
    fill_missing: bool = Query(default=True),
    primary_key: Optional[str] = Query(default=None),
):
    df = _read_upload(file.filename, await file.read())
    cleaned, log = clean_dataset(df)
    if fill_missing:
        cleaned, fill_log = handle_missing_values(
            cleaned, numeric_strategy="median", text_fill_value="Unknown"
        )
        log.extend(fill_log)
    qa = data_quality_engine(cleaned, primary_key=primary_key)
    score, status = calculate_quality_score(qa)
    return {
        "rows": int(len(cleaned)),
        "columns": cleaned.columns.astype(str).tolist(),
        "cleaning_log": log,
        "quality_score": score,
        "qa_status": status,
        "qa_report": _records(qa),
    }


@app.post("/api/v1/business-kpis")
async def business_kpis(file: UploadFile = File(...)):
    df = _read_upload(file.filename, await file.read())
    cleaned, _ = clean_dataset(df)
    biz = build_business_analytics(cleaned)
    return {
        "detected_columns": biz["detected_columns"],
        "business_kpis": _records(biz["business_kpis"]),
        "category_performance": _records(biz["category_performance"]),
        "region_performance": _records(biz["region_performance"]),
        "monthly_performance": _records(biz["monthly_performance"]),
    }


@app.post("/api/v1/ai-prompt")
async def build_prompt_preview(
    file: UploadFile = File(...),
    question: str = Query(..., min_length=3),
):
    df = _read_upload(file.filename, await file.read())
    cleaned, _ = clean_dataset(df)
    pii: List[str] = detect_pii_columns(cleaned)
    biz = build_business_analytics(cleaned)
    ctx = prepare_analytics_context(
        {"business_kpis": biz["business_kpis"], "sample": cleaned},
        pii_columns=pii,
    )
    return {"pii_redacted": pii, "prompt_preview": build_analyst_prompt(question, ctx)}


@app.post("/api/v1/export/excel")
async def export_excel(file: UploadFile = File(...)):
    df = _read_upload(file.filename, await file.read())
    cleaned, _ = clean_dataset(df)
    biz = build_business_analytics(cleaned)
    data = export_excel_bytes(
        {"Cleaned_Data": cleaned, "KPIs": biz["business_kpis"]}
    )
    return Response(
        content=data,
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        headers={
            "Content-Disposition": 'attachment; filename="AI_Analytics_Report.xlsx"'
        },
    )


@app.post("/api/v1/export/pdf")
async def export_pdf(file: UploadFile = File(...)):
    df = _read_upload(file.filename, await file.read())
    cleaned, _ = clean_dataset(df)
    qa = data_quality_engine(cleaned)
    score, status = calculate_quality_score(qa)
    biz = build_business_analytics(cleaned)
    data = export_pdf_bytes(
        "AI Data Analytics Summary", score, status, biz["business_kpis"]
    )
    return Response(
        content=data,
        media_type="application/pdf",
        headers={
            "Content-Disposition": 'attachment; filename="AI_Analytics_Summary.pdf"'
        },
    )
