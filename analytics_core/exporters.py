"""Excel workbook and PDF summary report exporters."""
import io
from typing import Dict, Optional
import pandas as pd
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle


def export_excel_bytes(sheets: Dict[str, pd.DataFrame]) -> bytes:
    """Write multiple DataFrames into an in-memory .xlsx workbook."""
    buf = io.BytesIO()
    with pd.ExcelWriter(buf, engine="openpyxl") as writer:
        for name, df in sheets.items():
            if isinstance(df, pd.DataFrame) and not df.empty:
                df.to_excel(writer, sheet_name=name[:31], index=False)
    return buf.getvalue()


def export_pdf_bytes(
    title: str,
    quality_score: float,
    status: str,
    kpis: Optional[pd.DataFrame] = None,
) -> bytes:
    """Build an executive PDF summary using ReportLab."""
    buf = io.BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4)
    styles = getSampleStyleSheet()
    story = [
        Paragraph(title, styles["Title"]),
        Spacer(1, 14),
        Paragraph(f"Status: {status} | Quality Score: {quality_score:.1f}%", styles["Heading2"]),
        Spacer(1, 10),
    ]
    if isinstance(kpis, pd.DataFrame) and not kpis.empty:
        rows = [["Metric", "Value"]]
        for _, r in kpis.iterrows():
            val = r["Value"]
            metric = str(r["Metric"])
            if pd.isna(val):
                fmt = "N/A"
            elif "Revenue" in metric or "Profit" in metric:
                fmt = f"INR {val:,.2f}"
            else:
                fmt = f"{val:,.2f}"
            rows.append([metric, fmt])
        tbl = Table(rows, repeatRows=1)
        tbl.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), colors.lightgrey),
            ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
            ("PADDING", (0, 0), (-1, -1), 6),
        ]))
        story.append(tbl)
    doc.build(story)
    return buf.getvalue()
