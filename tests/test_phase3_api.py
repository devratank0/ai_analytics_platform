from fastapi.testclient import TestClient
from api.main import app

client = TestClient(app)

SAMPLE_CSV = (
    "Order_Date,Category,Product,Region,Quantity,Unit_Price_INR,Discount_Pct,Unit_Cost_INR,Email\n"
    "2025-01-10,Electronics,Laptop,East,2,50000,0.10,40000,a@b.com\n"
    "2025-01-20,Electronics,Mouse,West,5,1000,0.0,500,c@d.com\n"
    "2025-02-05,Clothing,Jacket,East,1,3000,0.0,1500,e@f.com\n"
).encode("utf-8")


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_profile_and_clean():
    r = client.post("/api/v1/profile", files={"file": ("sample.csv", SAMPLE_CSV, "text/csv")})
    assert r.status_code == 200
    assert r.json()["rows"] == 3
    assert "Email" in r.json()["pii_columns"]

    c = client.post("/api/v1/clean", files={"file": ("sample.csv", SAMPLE_CSV, "text/csv")})
    assert c.status_code == 200
    assert c.json()["quality_score"] == 100.0


def test_business_kpis_and_exports():
    k = client.post("/api/v1/business-kpis", files={"file": ("sample.csv", SAMPLE_CSV, "text/csv")})
    assert k.status_code == 200
    assert len(k.json()["business_kpis"]) == 5

    x = client.post("/api/v1/export/excel", files={"file": ("sample.csv", SAMPLE_CSV, "text/csv")})
    assert x.status_code == 200
    assert x.content[:2] == b"PK"

    p = client.post("/api/v1/export/pdf", files={"file": ("sample.csv", SAMPLE_CSV, "text/csv")})
    assert p.status_code == 200
    assert p.content[:4] == b"%PDF"
