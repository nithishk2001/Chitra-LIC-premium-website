"""Settings read from environment variables. Nothing secret is hard-coded."""
from __future__ import annotations

import os
import secrets
import warnings
from dataclasses import dataclass, field
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]


def _load_dotenv() -> None:
    """Load backend/.env if present (simple KEY=VALUE lines), without overriding real env vars."""
    path = Path(__file__).resolve().parents[1] / ".env"
    if not path.exists():
        return
    for line in path.read_text(encoding="utf-8").splitlines():
        line = line.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))


_load_dotenv()


def _list(name: str, default: str) -> list[str]:
    return [x.strip() for x in os.getenv(name, default).split(",") if x.strip()]


@dataclass(frozen=True)
class Settings:
    env: str = field(default_factory=lambda: os.getenv("APP_ENV", "development"))
    database_url: str = field(default_factory=lambda: os.getenv("DATABASE_URL", f"sqlite:///{(ROOT / 'backend' / 'chitra.db').as_posix()}"))
    secret_key: str = field(default_factory=lambda: os.getenv("SECRET_KEY", ""))
    token_ttl_minutes: int = field(default_factory=lambda: int(os.getenv("TOKEN_TTL_MINUTES", "120")))
    allowed_origins: list[str] = field(default_factory=lambda: _list("ALLOWED_ORIGINS", "http://localhost:5173,http://127.0.0.1:5173"))
    catalogue_path: Path = field(default_factory=lambda: Path(os.getenv("CATALOGUE_PATH", str(ROOT / "catalogue" / "catalogue.full.json"))))
    enquiry_limit: int = field(default_factory=lambda: int(os.getenv("ENQUIRY_LIMIT", "5")))
    enquiry_window_s: int = field(default_factory=lambda: int(os.getenv("ENQUIRY_WINDOW_SECONDS", "600")))
    login_limit: int = field(default_factory=lambda: int(os.getenv("LOGIN_LIMIT", "10")))
    login_window_s: int = field(default_factory=lambda: int(os.getenv("LOGIN_WINDOW_SECONDS", "900")))
    trust_proxy: bool = field(default_factory=lambda: os.getenv("TRUST_PROXY", "false").lower() == "true")

    def __post_init__(self) -> None:
        if not self.secret_key:
            if self.env == "production":
                raise RuntimeError("SECRET_KEY must be set in production. Generate one with: python -c \"import secrets; print(secrets.token_urlsafe(48))\"")
            # Development only: a random key per process, so sessions end when the server restarts.
            object.__setattr__(self, "secret_key", secrets.token_urlsafe(48))
            warnings.warn("SECRET_KEY is not set; using a temporary key (development only).", stacklevel=2)
        elif len(self.secret_key) < 32:
            raise RuntimeError("SECRET_KEY must be at least 32 characters.")


settings = Settings()
