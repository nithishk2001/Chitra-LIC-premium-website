import os
import tempfile
from pathlib import Path

# Configure before the app is imported: a throwaway database and a test-only key.
_tmp = Path(tempfile.mkdtemp())
os.environ["DATABASE_URL"] = f"sqlite:///{(_tmp / 'test.db').as_posix()}"
os.environ["SECRET_KEY"] = "test-key-" + "x" * 40
os.environ["ENQUIRY_LIMIT"] = "3"
os.environ["LOGIN_LIMIT"] = "50"

import pytest  # noqa: E402
from alembic import command  # noqa: E402
from alembic.config import Config  # noqa: E402
from fastapi.testclient import TestClient  # noqa: E402

BACKEND = Path(__file__).resolve().parents[1]


@pytest.fixture(scope="session", autouse=True)
def database():
    cfg = Config(str(BACKEND / "alembic.ini"))
    cfg.set_main_option("script_location", str(BACKEND / "migrations"))
    command.upgrade(cfg, "head")  # the real migration, so it is tested too
    from app.config import settings
    from app.db import SessionLocal
    from app.models import AdminUser
    from app.policies import seed
    from app.security import hash_password

    with SessionLocal() as db:
        seed(db, settings.catalogue_path)
        for name, role in (("chitra", "admin"), ("helper", "editor"), ("reader", "viewer")):
            db.add(AdminUser(username=name, password_hash=hash_password(f"{name}-Passw0rd-123"), role=role))
        db.commit()
    yield


@pytest.fixture(autouse=True)
def _reset_limits():
    from app.ratelimit import enquiry_limiter, login_limiter

    enquiry_limiter.reset()
    login_limiter.reset()


@pytest.fixture
def client():
    from app.main import app

    return TestClient(app)


def token(client, name):
    r = client.post("/api/auth/login", json={"username": name, "password": f"{name}-Passw0rd-123"})
    assert r.status_code == 200, r.text
    return {"Authorization": f"Bearer {r.json()['access_token']}"}


@pytest.fixture
def as_admin(client):
    return token(client, "chitra")


@pytest.fixture
def as_editor(client):
    return token(client, "helper")


@pytest.fixture
def as_viewer(client):
    return token(client, "reader")
