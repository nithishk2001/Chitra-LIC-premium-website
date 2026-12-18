from __future__ import annotations

from fastapi import APIRouter, Depends, HTTPException, Request, status
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import ContentOverride, Enquiry, Policy
from ..ratelimit import client_ip, enquiry_limiter
from ..schemas import EnquiryIn

router = APIRouter(tags=["public"])


@router.get("/health")
def health() -> dict:
    return {"status": "ok"}


@router.get("/policies")
def list_policies(include_withdrawn: bool = False, db: Session = Depends(get_db)) -> list[dict]:
    q = db.query(Policy)
    if not include_withdrawn:
        q = q.filter(Policy.status != "withdrawn")
    return [p.data for p in q.order_by(Policy.id).all()]


@router.get("/policies/{policy_id}")
def get_policy(policy_id: str, db: Session = Depends(get_db)) -> dict:
    p = db.get(Policy, policy_id)
    if not p:
        raise HTTPException(404, "Plan not found.")
    return p.data


@router.get("/content")
def content(db: Session = Depends(get_db)) -> dict[str, dict[str, str]]:
    return {c.key: {"en": c.en, "ta": c.ta} for c in db.query(ContentOverride).all()}


@router.post("/enquiries", status_code=status.HTTP_201_CREATED)
def create_enquiry(body: EnquiryIn, request: Request, db: Session = Depends(get_db)) -> dict:
    enquiry_limiter.check(client_ip(request))
    if body.website:  # honeypot filled in: a bot. Answer as if accepted, store nothing.
        return {"ok": True}
    policy_id = body.policy_id if body.policy_id and db.get(Policy, body.policy_id) else None
    e = Enquiry(name=body.name, mobile=body.mobile, category=body.category, policy_id=policy_id, language=body.language,
                preferred_time=body.preferred_time, question=body.question)
    db.add(e)
    db.commit()
    return {"ok": True}
