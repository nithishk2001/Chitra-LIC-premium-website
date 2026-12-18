from __future__ import annotations

import csv
import io
from collections import Counter
from datetime import date, datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Response
from sqlalchemy import or_
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import AdminUser, AuditLog, ContentOverride, Enquiry, Note, Policy
from ..policies import ID_RE, merge_policy, to_row
from ..schemas import ContentIn, EnquiryDetail, EnquiryOut, EnquiryPatch, NoteIn, UserIn, UserOut, UserPatch, clean_text
from ..security import hash_password, password_problem, require

router = APIRouter(prefix="/admin", tags=["admin"])
viewer, editor, admin = require("viewer"), require("editor"), require("admin")


def audit(db: Session, user: AdminUser, action: str, target: str, detail: str | None = None) -> None:
    db.add(AuditLog(username=user.username, action=action, target=target, detail=detail))


# ---------- enquiries ----------
@router.get("/enquiries", response_model=list[EnquiryOut])
def enquiries(q: str = "", status: str = "", due: bool = False, limit: int = 500, db: Session = Depends(get_db), _: AdminUser = Depends(viewer)):
    query = db.query(Enquiry)
    if q:
        like = f"%{q.strip()[:80]}%"
        query = query.filter(or_(Enquiry.name.ilike(like), Enquiry.mobile.ilike(like), Enquiry.question.ilike(like)))
    if status:
        query = query.filter(Enquiry.status == status)
    if due:
        query = query.filter(Enquiry.follow_up_on.is_not(None), Enquiry.follow_up_on <= date.today(), Enquiry.status.not_in(["converted", "closed"]))
    return query.order_by(Enquiry.created_at.desc()).limit(min(max(limit, 1), 2000)).all()


def _csv_safe(v) -> str:
    s = "" if v is None else str(v)
    return "'" + s if s[:1] in ("=", "+", "-", "@", "\t", "\r") else s  # stop spreadsheet formula injection


@router.get("/enquiries/export.csv")
def export_csv(db: Session = Depends(get_db), user: AdminUser = Depends(editor)) -> Response:
    buf = io.StringIO()
    w = csv.writer(buf)
    cols = ["id", "created_at", "name", "mobile", "category", "policy_id", "language", "preferred_time", "question", "status", "follow_up_on"]
    w.writerow(cols)
    for e in db.query(Enquiry).order_by(Enquiry.created_at.desc()).all():
        w.writerow([_csv_safe(getattr(e, c)) for c in cols])
    audit(db, user, "export", "enquiries")
    db.commit()
    return Response("\ufeff" + buf.getvalue(), media_type="text/csv; charset=utf-8", headers={"Content-Disposition": 'attachment; filename="enquiries.csv"', "Cache-Control": "no-store"})


def _enquiry(db: Session, eid: int) -> Enquiry:
    e = db.get(Enquiry, eid)
    if not e:
        raise HTTPException(404, "Enquiry not found.")
    return e


@router.get("/enquiries/{eid}", response_model=EnquiryDetail)
def enquiry(eid: int, db: Session = Depends(get_db), _: AdminUser = Depends(viewer)):
    return _enquiry(db, eid)


@router.patch("/enquiries/{eid}", response_model=EnquiryOut)
def update_enquiry(eid: int, body: EnquiryPatch, db: Session = Depends(get_db), user: AdminUser = Depends(editor)):
    e = _enquiry(db, eid)
    changes = body.model_dump(exclude_unset=True)
    for k, v in changes.items():
        if k == "status" and v is None:
            continue
        setattr(e, k, v)
    audit(db, user, "update_enquiry", str(eid), ", ".join(f"{k}={v}" for k, v in changes.items()))
    db.commit()
    return e


@router.post("/enquiries/{eid}/notes", response_model=EnquiryDetail, status_code=201)
def add_note(eid: int, body: NoteIn, db: Session = Depends(get_db), user: AdminUser = Depends(editor)):
    e = _enquiry(db, eid)
    text = clean_text(body.body)
    if not text:
        raise HTTPException(422, "Note is empty.")
    e.notes.append(Note(author=user.username, body=text))
    db.commit()
    db.refresh(e)
    return e


@router.delete("/enquiries/{eid}", status_code=204)
def delete_enquiry(eid: int, db: Session = Depends(get_db), user: AdminUser = Depends(admin)) -> Response:
    e = _enquiry(db, eid)
    db.delete(e)
    audit(db, user, "delete_enquiry", str(eid))  # no personal data in the log
    db.commit()
    return Response(status_code=204)


# ---------- policies ----------
@router.get("/policies")
def policies(db: Session = Depends(get_db), _: AdminUser = Depends(viewer)) -> list[dict]:
    return [{**p.data, "edited": p.edited} for p in db.query(Policy).order_by(Policy.category, Policy.id).all()]


@router.put("/policies/{pid}")
def update_policy(pid: str, body: dict, db: Session = Depends(get_db), user: AdminUser = Depends(editor)) -> dict:
    row = db.get(Policy, pid)
    if not row:
        raise HTTPException(404, "Plan not found.")
    updated = merge_policy(row.data, body)
    to_row(updated, row)
    row.edited, row.updated_by = True, user.username
    audit(db, user, "update_policy", pid, f"status={updated['status']}")
    db.commit()
    return {**row.data, "edited": True}


@router.post("/policies", status_code=201)
def create_policy(body: dict, db: Session = Depends(get_db), user: AdminUser = Depends(editor)) -> dict:
    pid = str(body.get("id", "")).strip()
    if not ID_RE.match(pid):
        raise HTTPException(422, "Give the plan an id of lowercase letters, numbers and hyphens.")
    if db.get(Policy, pid):
        raise HTTPException(409, "A plan with this id already exists.")
    blank = {"id": pid, "name": "", "planNo": "", "uin": "", "version": "", "category": "individual", "subcategory": "endowment", "status": "verification",
             "statusNote": "Added by hand; verify against LIC's official documents.", "tags": [], "marketLinked": False, "goals": ["save"],
             "productType": "Please confirm with LIC.", "channel": "", "summary": "", "summaryTa": "", "audience": [], "keyFeatures": [],
             "eligibility": None, "benefits": None, "riders": [], "ridersNote": "", "exclusions": [], "loan": "Please confirm with LIC.",
             "surrender": "Please confirm with LIC.", "riderPremium": "", "gracePeriod": "", "riskCommencement": "",
             "sources": {"productUrl": "", "brochureUrl": "", "policyDocUrl": "", "cisUrl": ""}, "effectiveDate": "Please confirm with LIC.", "lastVerified": ""}
    data = merge_policy(blank, body)
    row = to_row(data)
    row.edited, row.updated_by = True, user.username
    db.add(row)
    audit(db, user, "create_policy", pid)
    db.commit()
    return data


# ---------- site text ----------
@router.put("/content/{key}")
def put_content(key: str, body: ContentIn, db: Session = Depends(get_db), user: AdminUser = Depends(editor)) -> dict:
    if not key or len(key) > 80 or not all(c.isalnum() or c in "._-" for c in key):
        raise HTTPException(422, "Invalid text key.")
    row = db.get(ContentOverride, key) or ContentOverride(key=key)
    row.en, row.ta, row.updated_by = clean_text(body.en) or "", clean_text(body.ta) or "", user.username
    db.add(row)
    audit(db, user, "update_content", key)
    db.commit()
    return {"en": row.en, "ta": row.ta}


@router.delete("/content/{key}", status_code=204)
def delete_content(key: str, db: Session = Depends(get_db), user: AdminUser = Depends(editor)) -> Response:
    row = db.get(ContentOverride, key)
    if row:
        db.delete(row)
        audit(db, user, "reset_content", key)
        db.commit()
    return Response(status_code=204)


# ---------- users ----------
@router.get("/users", response_model=list[UserOut])
def users(db: Session = Depends(get_db), _: AdminUser = Depends(admin)):
    return db.query(AdminUser).order_by(AdminUser.username).all()


@router.post("/users", response_model=UserOut, status_code=201)
def create_user(body: UserIn, db: Session = Depends(get_db), user: AdminUser = Depends(admin)):
    if problem := password_problem(body.password):
        raise HTTPException(422, problem)
    if db.query(AdminUser).filter_by(username=body.username).first():
        raise HTTPException(409, "That username is taken.")
    u = AdminUser(username=body.username, password_hash=hash_password(body.password), role=body.role)
    db.add(u)
    audit(db, user, "create_user", body.username, body.role)
    db.commit()
    return u


@router.patch("/users/{uid}", response_model=UserOut)
def update_user(uid: int, body: UserPatch, db: Session = Depends(get_db), user: AdminUser = Depends(admin)):
    u = db.get(AdminUser, uid)
    if not u:
        raise HTTPException(404, "User not found.")
    if u.id == user.id:
        raise HTTPException(422, "You can't change your own access.")
    for k, v in body.model_dump(exclude_unset=True).items():
        if v is not None:
            setattr(u, k, v)
    audit(db, user, "update_user", u.username, str(body.model_dump(exclude_unset=True)))
    db.commit()
    return u


# ---------- analytics ----------
@router.get("/analytics")
def analytics(db: Session = Depends(get_db), _: AdminUser = Depends(viewer)) -> dict:
    es = db.query(Enquiry).all()
    since = datetime.now(timezone.utc) - timedelta(days=30)

    def aware(d: datetime) -> datetime:
        return d if d.tzinfo else d.replace(tzinfo=timezone.utc)

    names = {p.id: p.data.get("name", p.id) for p in db.query(Policy).filter(Policy.id.in_({e.policy_id for e in es if e.policy_id})).all()}
    ps = db.query(Policy.category, Policy.status).all()
    return {
        "enquiries": {
            "total": len(es),
            "last_30_days": sum(1 for e in es if aware(e.created_at) >= since),
            "followups_due": sum(1 for e in es if e.follow_up_on and e.follow_up_on <= date.today() and e.status not in ("converted", "closed")),
            "by_status": dict(Counter(e.status for e in es)),
            "by_category": dict(Counter(e.category or "not sure" for e in es)),
            "by_language": dict(Counter("Tamil" if e.language == "ta" else "English" for e in es)),
            "by_policy": dict(Counter(names.get(e.policy_id, e.policy_id) for e in es if e.policy_id).most_common(8)),
        },
        "policies": {"by_category": dict(Counter(c for c, _ in ps)), "by_status": dict(Counter(s for _, s in ps))},
    }
