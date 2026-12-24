import ast
from pathlib import Path


def test_app_py_exists_and_parses():
    app_path = Path("app.py")
    assert app_path.exists(), "app.py is missing"
    source = app_path.read_text(encoding="utf-8")
    tree = ast.parse(source)
    assert tree is not None


def test_phase1_guards_present_in_app_py():
    source = Path("app.py").read_text(encoding="utf-8")
    assert source.count("set_page_config") == 1
    assert "MAX_AI_QUERIES_PER_SESSION" in source
    assert "detect_pii_columns" in source
    assert "redact_pii_records" in source
    assert "GEMINI_API_KEY" in source
