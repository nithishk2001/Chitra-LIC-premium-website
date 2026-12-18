"""Load the LIC catalogue into the database: python -m app.seed"""
from __future__ import annotations

import sys

from sqlalchemy import inspect

from .config import settings
from .db import SessionLocal, engine
from .policies import seed

if __name__ == "__main__":
    if not inspect(engine).has_table("policies"):
        sys.exit("The database has no tables yet. Run the migrations first: python -m alembic upgrade head")
    with SessionLocal() as db:
        print(seed(db, settings.catalogue_path))
