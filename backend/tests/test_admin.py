from datetime import date

from app.security import hash_password, verify_password


def test_password_hashing():
    h = hash_password("correct horse 42")
    assert h.startswith("scrypt$") and "correct" not in h
    assert verify_password("correct horse 42", h)
    assert not verify_password("wrong", h)
    assert hash_password("same") != hash_password("same")  # salted


def test_admin_requires_login(client):
    for path in ("/api/admin/enquiries", "/api/admin/policies", "/api/admin/analytics", "/api/admin/users"):
        assert client.get(path).status_code == 401
    assert client.get("/api/admin/enquiries", headers={"Authorization": "Bearer forged.token.value"}).status_code == 401


def test_wrong_password_and_lockout(client):
    for _ in range(5):
        assert client.post("/api/auth/login", json={"username": "reader", "password": "nope"}).status_code == 401
    # locked now, even with the right password
    assert client.post("/api/auth/login", json={"username": "reader", "password": "reader-Passw0rd-123"}).status_code == 429
    from app.db import SessionLocal
    from app.models import AdminUser

    with SessionLocal() as db:
        u = db.query(AdminUser).filter_by(username="reader").one()
        u.locked_until = None
        db.commit()


def test_unknown_user(client):
    assert client.post("/api/auth/login", json={"username": "ghost", "password": "x"}).status_code == 401


def test_roles(client, as_viewer, as_editor, as_admin):
    assert client.get("/api/admin/enquiries", headers=as_viewer).status_code == 200
    assert client.get("/api/admin/users", headers=as_viewer).status_code == 403
    assert client.put("/api/admin/policies/siip", json={"status": "active"}, headers=as_viewer).status_code == 403
    assert client.get("/api/admin/users", headers=as_editor).status_code == 403
    assert client.get("/api/admin/users", headers=as_admin).status_code == 200


def test_enquiry_workflow(client, as_editor, as_admin):
    client.post("/api/enquiries", json={"name": "Murugan", "mobile": "9123456780", "consent": True, "policy_id": "jeevan-labh"})
    e = client.get("/api/admin/enquiries?q=Murugan", headers=as_editor).json()[0]
    assert e["policy_id"] == "jeevan-labh" and e["status"] == "new"
    r = client.patch(f"/api/admin/enquiries/{e['id']}", json={"status": "follow-up", "follow_up_on": date.today().isoformat()}, headers=as_editor)
    assert r.json()["status"] == "follow-up"
    assert any(x["id"] == e["id"] for x in client.get("/api/admin/enquiries?due=true", headers=as_editor).json())
    d = client.post(f"/api/admin/enquiries/{e['id']}/notes", json={"body": "Called, sending quote Monday"}, headers=as_editor).json()
    assert d["notes"][0]["author"] == "helper"
    assert client.delete(f"/api/admin/enquiries/{e['id']}", headers=as_editor).status_code == 403
    assert client.delete(f"/api/admin/enquiries/{e['id']}", headers=as_admin).status_code == 204
    assert client.get(f"/api/admin/enquiries/{e['id']}", headers=as_admin).status_code == 404


def test_csv_export_escapes_formulas(client, as_editor):
    client.post("/api/enquiries", json={"name": "Ravi", "mobile": "9000000001", "consent": True, "question": "=HYPERLINK(\"x\")"})
    r = client.get("/api/admin/enquiries/export.csv", headers=as_editor)
    assert r.status_code == 200 and r.headers["content-type"].startswith("text/csv")
    assert "'=HYPERLINK" in r.text


def test_policy_edit_rules(client, as_editor):
    r = client.put("/api/admin/policies/siip", json={"status": "unavailable", "statusNote": "Paused by LIC", "evil": "x"}, headers=as_editor)
    assert r.status_code == 200 and r.json()["status"] == "unavailable" and "evil" not in r.json()
    assert client.get("/api/policies/siip").json()["status"] == "unavailable"
    bad_link = client.put("/api/admin/policies/siip", json={"sources": {"brochureUrl": "https://evil.example/x.pdf"}}, headers=as_editor)
    assert bad_link.status_code == 422
    bad_status = client.put("/api/admin/policies/siip", json={"status": "best-seller"}, headers=as_editor)
    assert bad_status.status_code == 422
    # A plan cannot sit in the withdrawn archive while marked available.
    w = client.put("/api/admin/policies/siip", json={"category": "withdrawn", "status": "active"}, headers=as_editor)
    assert w.status_code == 422
    client.put("/api/admin/policies/siip", json={"status": "active", "statusNote": ""}, headers=as_editor)


def test_edited_policies_survive_reseed(client, as_editor):
    from app.config import settings
    from app.db import SessionLocal
    from app.policies import seed

    client.put("/api/admin/policies/jeevan-tarun", json={"statusNote": "Checked by Chitra"}, headers=as_editor)
    with SessionLocal() as db:
        stats = seed(db, settings.catalogue_path)
    assert stats["kept_edited"] >= 1
    assert client.get("/api/policies/jeevan-tarun").json()["statusNote"] == "Checked by Chitra"


def test_content_overrides(client, as_editor):
    assert client.put("/api/admin/content/hero.title", json={"en": "New title", "ta": "புதிய தலைப்பு"}, headers=as_editor).status_code == 200
    assert client.get("/api/content").json()["hero.title"]["ta"] == "புதிய தலைப்பு"
    assert client.delete("/api/admin/content/hero.title", headers=as_editor).status_code == 204
    assert "hero.title" not in client.get("/api/content").json()


def test_user_management(client, as_admin):
    weak = client.post("/api/admin/users", json={"username": "newbie", "password": "short", "role": "viewer"}, headers=as_admin)
    assert weak.status_code == 422
    nodigit = client.post("/api/admin/users", json={"username": "newbie", "password": "onlylettershere", "role": "viewer"}, headers=as_admin)
    assert nodigit.status_code == 422
    ok = client.post("/api/admin/users", json={"username": "newbie", "password": "Strong-pass-2026", "role": "viewer"}, headers=as_admin)
    assert ok.status_code == 201 and "password" not in ok.text
    uid = ok.json()["id"]
    assert client.patch(f"/api/admin/users/{uid}", json={"active": False}, headers=as_admin).json()["active"] is False
    assert client.post("/api/auth/login", json={"username": "newbie", "password": "Strong-pass-2026"}).status_code == 401


def test_analytics(client, as_viewer):
    d = client.get("/api/admin/analytics", headers=as_viewer).json()
    assert d["policies"]["by_category"]["withdrawn"] == 237
    assert d["enquiries"]["total"] >= 1


def test_times_are_utc(client, as_viewer):
    client.post("/api/enquiries", json={"name": "Time Check", "mobile": "9000000002", "consent": True})
    e = client.get("/api/admin/enquiries?q=Time", headers=as_viewer).json()[0]
    assert e["created_at"].endswith("Z") or e["created_at"].endswith("+00:00")
