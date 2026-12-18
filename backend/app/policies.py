"""Turning admin input into a safe policy record, and seeding from the catalogue file."""
from __future__ import annotations

import json
import re
from pathlib import Path

from fastapi import HTTPException
from sqlalchemy.orm import Session

from .models import Policy
from .schemas import (BENEFIT_KEYS, ELIGIBILITY_KEYS, OFFICIAL_URL, POLICY_CATEGORIES, POLICY_LIST_FIELDS, POLICY_STATUSES,
                      POLICY_TEXT_FIELDS, SOURCE_KEYS, clean_text)

CONFIRM = "Please confirm with LIC."
ID_RE = re.compile(r"^[a-z0-9][a-z0-9\-]{1,158}$")


def _txt(v, limit=4000) -> str:
    if v is None:
        return ""
    if not isinstance(v, (str, int, float)):
        raise HTTPException(422, "Text fields must be text.")
    v = clean_text(str(v)) or ""
    if len(v) > limit:
        raise HTTPException(422, "A text field is too long.")
    return v


def merge_policy(current: dict, incoming: dict) -> dict:
    """Return `current` updated with the allowed fields from `incoming`, validated."""
    out = dict(current)
    for k in POLICY_TEXT_FIELDS:
        if k in incoming:
            out[k] = _txt(incoming[k])
    for k in POLICY_LIST_FIELDS:
        if k in incoming:
            items = incoming[k] or []
            if not isinstance(items, list) or len(items) > 60:
                raise HTTPException(422, f"{k} must be a list.")
            out[k] = [x for x in (_txt(i, 1000) for i in items) if x]
    if "status" in incoming:
        if incoming["status"] not in POLICY_STATUSES:
            raise HTTPException(422, "Unknown status.")
        out["status"] = incoming["status"]
    if "category" in incoming:
        if incoming["category"] not in POLICY_CATEGORIES:
            raise HTTPException(422, "Unknown category.")
        out["category"] = incoming["category"]
    if "marketLinked" in incoming:
        out["marketLinked"] = bool(incoming["marketLinked"])
    for group, keys in (("eligibility", ELIGIBILITY_KEYS), ("benefits", BENEFIT_KEYS)):
        if isinstance(incoming.get(group), dict):
            base = dict(out.get(group) or {})
            for k in keys:
                if k in incoming[group]:
                    base[k] = _txt(incoming[group][k]) or CONFIRM
            out[group] = base
    if isinstance(incoming.get("sources"), dict):
        src = dict(out.get("sources") or {})
        for k in SOURCE_KEYS:
            if k in incoming["sources"]:
                url = _txt(incoming["sources"][k], 1000)
                if url and not OFFICIAL_URL.match(url):
                    raise HTTPException(422, "Document links must point to https://licindia.in/.")
                src[k] = url
        out["sources"] = src
    # Business rules from the brief.
    if out["category"] == "withdrawn" and out["status"] != "withdrawn":
        raise HTTPException(422, "A plan in the withdrawn archive must have the status 'withdrawn'.")
    if out["status"] == "withdrawn":
        out["goals"] = ["existing"]
    if not out.get("name"):
        raise HTTPException(422, "Name is required.")
    return out


def to_row(p: dict, row: Policy | None = None) -> Policy:
    row = row or Policy(id=p["id"])
    row.category, row.status, row.data = p["category"], p["status"], p
    return row


def seed(db: Session, path: Path) -> dict[str, int]:
    """Insert new catalogue products and refresh unedited ones. Admin-edited rows are left alone."""
    data = json.loads(path.read_text(encoding="utf-8"))
    stats = {"added": 0, "updated": 0, "kept_edited": 0}
    existing = {p.id: p for p in db.query(Policy).all()}
    for p in data["products"]:
        if not ID_RE.match(p["id"]):
            continue
        row = existing.get(p["id"])
        if row is None:
            db.add(to_row(p))
            stats["added"] += 1
        elif row.edited:
            stats["kept_edited"] += 1
        elif row.data != p:
            to_row(p, row)
            stats["updated"] += 1
    db.commit()
    return stats
