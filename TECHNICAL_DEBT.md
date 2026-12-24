# Technical Debt

1. **Monolithic `app.py`:** UI rendering, Streamlit session state, deterministic analytics, and Gemini calls are coupled in one file.
2. **Tail / Encoding Hygiene:** Reported line/text extraction showed duplicate-tail artifacts that require raw verification.
3. **PII Detection Scope:** Keyword + email regex detection does not cover all indirect identifiers, free-text notes, or cross-table joins.
4. **Session-Only Quotas:** `MAX_AI_QUERIES_PER_SESSION` resets on reload/worker restart; no server-side auth or billing enforcement exists yet.
5. **PDF Rendering:** Historical export checks flagged glyph/title rendering (`Al` vs `AI`) that must be verified on current downloads.
