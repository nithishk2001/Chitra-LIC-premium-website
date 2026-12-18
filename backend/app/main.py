"""FastAPI application: public catalogue and enquiry API plus the admin CRM API."""
from __future__ import annotations

import logging

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from .config import settings
from .routers import admin, auth, public

log = logging.getLogger("chitra")

app = FastAPI(
    title="Chitra LIC Advisor API",
    docs_url=None if settings.env == "production" else "/api/docs",
    redoc_url=None,
    openapi_url=None if settings.env == "production" else "/api/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=False,
    allow_methods=["GET", "POST", "PUT", "PATCH", "DELETE"],
    allow_headers=["Authorization", "Content-Type"],
)

MAX_BODY = 64 * 1024


@app.middleware("http")
async def guard(request: Request, call_next):
    length = request.headers.get("content-length")
    if length and length.isdigit() and int(length) > MAX_BODY:
        return JSONResponse({"detail": "Request is too large."}, status_code=413)
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("X-Frame-Options", "DENY")
    response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
    if request.url.path.startswith("/api/admin") or request.url.path.startswith("/api/auth"):
        response.headers["Cache-Control"] = "no-store"
    return response


@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, exc: RequestValidationError):
    # Return field messages only; never echo the submitted values back.
    errors = [{"field": ".".join(str(p) for p in e["loc"][1:]), "message": str(e.get("ctx", {}).get("error", e["msg"]))} for e in exc.errors()]
    return JSONResponse({"detail": "Some details need correcting.", "errors": errors}, status_code=422)


@app.exception_handler(Exception)
async def unexpected(_: Request, exc: Exception):
    log.exception("Unhandled error", exc_info=exc)
    return JSONResponse({"detail": "Something went wrong on the server."}, status_code=500)


for r in (public.router, auth.router, admin.router):
    app.include_router(r, prefix="/api")
