import json

from app.config import settings

ENQ = {"name": "Lakshmi", "mobile": "+91 98765 43210", "category": "individual", "language": "ta", "preferred_time": "evening", "consent": True}


def test_health(client):
    assert client.get("/api/health").json() == {"status": "ok"}


def test_policies_match_catalogue(client):
    full = json.loads(settings.catalogue_path.read_text(encoding="utf-8"))["products"]
    current = client.get("/api/policies").json()
    everything = client.get("/api/policies?include_withdrawn=true").json()
    assert len(everything) == len(full)
    assert len(current) == sum(1 for p in full if p["status"] != "withdrawn")
    assert all(p["status"] != "withdrawn" for p in current)


def test_policy_detail_and_404(client):
    p = client.get("/api/policies/new-jeevan-anand").json()
    assert p["uin"] == "512N279V03" and p["planNo"] == "715"
    assert client.get("/api/policies/nope").status_code == 404


def test_enquiry_accepted_and_normalised(client, as_viewer):
    r = client.post("/api/enquiries", json={**ENQ, "question": "Is Jeevan Labh good for 15 years?"})
    assert r.status_code == 201
    rows = client.get("/api/admin/enquiries?q=Lakshmi", headers=as_viewer).json()
    assert rows[0]["mobile"] == "9876543210"


def test_enquiry_rejects_sensitive_numbers(client):
    for q in ("Aadhaar 1234 5678 9012", "PAN ABCDE1234F", "a/c 12345678901"):
        r = client.post("/api/enquiries", json={**ENQ, "question": q})
        assert r.status_code == 422, q
        assert q not in r.text  # submitted values are not echoed back


def test_enquiry_validation(client):
    assert client.post("/api/enquiries", json={**ENQ, "mobile": "12345"}).status_code == 422
    assert client.post("/api/enquiries", json={**ENQ, "consent": False}).status_code == 422
    assert client.post("/api/enquiries", json={**ENQ, "aadhaar": "x"}).status_code == 422  # unknown fields refused
    assert client.post("/api/enquiries", json={**ENQ, "name": "A"}).status_code == 422


def test_honeypot_stores_nothing(client, as_viewer):
    before = len(client.get("/api/admin/enquiries", headers=as_viewer).json())
    assert client.post("/api/enquiries", json={**ENQ, "name": "Bot Person", "website": "http://spam"}).status_code == 201
    assert len(client.get("/api/admin/enquiries", headers=as_viewer).json()) == before


def test_enquiry_rate_limit(client):
    codes = [client.post("/api/enquiries", json=ENQ).status_code for _ in range(4)]
    assert codes == [201, 201, 201, 429]


def test_security_headers_and_body_limit(client):
    r = client.get("/api/health")
    assert r.headers["x-content-type-options"] == "nosniff"
    assert r.headers["x-frame-options"] == "DENY"
    big = client.post("/api/enquiries", content=b"x" * 70000, headers={"content-type": "application/json"})
    assert big.status_code == 413
