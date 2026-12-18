from __future__ import annotations

from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from ..db import get_db
from ..models import AdminUser, AuditLog
from ..ratelimit import client_ip, login_limiter
from ..schemas import LoginIn
from ..security import DUMMY_HASH, create_token, current_user, verify_password

router = APIRouter(prefix="/auth", tags=["auth"])
MAX_FAILS, LOCK_MINUTES = 5, 15


def _aware(dt: datetime | None) -> datetime | None:
    return dt.replace(tzinfo=timezone.utc) if dt and dt.tzinfo is None else dt


@router.post("/login")
def login(body: LoginIn, request: Request, db: Session = Depends(get_db)) -> dict:
    login_limiter.check(client_ip(request))
    user = db.query(AdminUser).filter_by(username=body.username.strip()).first()
    now = datetime.now(timezone.utc)
    if not user:
        verify_password(body.password, DUMMY_HASH)
        raise HTTPException(401, "Username or password is incorrect.")
    if _aware(user.locked_until) and _aware(user.locked_until) > now:
        raise HTTPException(429, "Too many failed attempts. Try again later.")
    if not verify_password(body.password, user.password_hash) or not user.active:
        user.failed_attempts += 1
        if user.failed_attempts >= MAX_FAILS:
            user.locked_until, user.failed_attempts = now + timedelta(minutes=LOCK_MINUTES), 0
        db.commit()
        raise HTTPException(401, "Username or password is incorrect.")
    user.failed_attempts, user.locked_until, user.last_login_at = 0, None, now
    db.add(AuditLog(username=user.username, action="login", target=user.username))
    db.commit()
    return {"access_token": create_token(user), "token_type": "bearer", "username": user.username, "role": user.role}


@router.get("/me")
def me(user: AdminUser = Depends(current_user)) -> dict:
    return {"username": user.username, "role": user.role}
