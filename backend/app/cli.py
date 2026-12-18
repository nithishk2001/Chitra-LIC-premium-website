"""Admin user management from the command line.

    python -m app.cli create-admin <username> [--role admin|editor|viewer]

The password is read from the ADMIN_PASSWORD environment variable if set,
otherwise asked for interactively. It is never stored in plain text."""
from __future__ import annotations

import argparse
import getpass
import os
import sys

from .db import SessionLocal
from .models import AdminUser
from .security import hash_password, password_problem


def main(argv: list[str] | None = None) -> int:
    ap = argparse.ArgumentParser(prog="python -m app.cli")
    sub = ap.add_subparsers(dest="cmd", required=True)
    c = sub.add_parser("create-admin", help="create a user, or reset an existing user's password")
    c.add_argument("username")
    c.add_argument("--role", default="admin", choices=["admin", "editor", "viewer"])
    args = ap.parse_args(argv)

    password = os.environ.get("ADMIN_PASSWORD") or getpass.getpass("Password (12+ characters, letters and numbers): ")
    if problem := password_problem(password):
        print(problem, file=sys.stderr)
        return 1
    with SessionLocal() as db:
        user = db.query(AdminUser).filter_by(username=args.username).first()
        if user:
            user.password_hash, user.role, user.active, user.failed_attempts, user.locked_until = hash_password(password), args.role, True, 0, None
            print(f"Updated {args.username} ({args.role}).")
        else:
            db.add(AdminUser(username=args.username, password_hash=hash_password(password), role=args.role))
            print(f"Created {args.username} ({args.role}).")
        db.commit()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
