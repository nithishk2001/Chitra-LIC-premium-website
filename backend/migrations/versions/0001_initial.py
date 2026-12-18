"""Initial schema: admin users, policies, enquiries, notes, content overrides, audit log.

Revision ID: 0001
Revises:
Create Date: 2026-12-18
"""
import sqlalchemy as sa
from alembic import op

revision = "0001"
down_revision = None
branch_labels = None
depends_on = None

TS = sa.DateTime(timezone=True)


def upgrade() -> None:
    op.create_table(
        "admin_users",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("username", sa.String(40), nullable=False),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column("role", sa.String(10), nullable=False),
        sa.Column("active", sa.Boolean, nullable=False),
        sa.Column("failed_attempts", sa.Integer, nullable=False),
        sa.Column("locked_until", TS, nullable=True),
        sa.Column("created_at", TS, nullable=False),
        sa.Column("last_login_at", TS, nullable=True),
    )
    op.create_index("ix_admin_users_username", "admin_users", ["username"], unique=True)
    op.create_table(
        "policies",
        sa.Column("id", sa.String(160), primary_key=True),
        sa.Column("category", sa.String(20), nullable=False),
        sa.Column("status", sa.String(20), nullable=False),
        sa.Column("data", sa.JSON, nullable=False),
        sa.Column("edited", sa.Boolean, nullable=False),
        sa.Column("updated_at", TS, nullable=False),
        sa.Column("updated_by", sa.String(40), nullable=True),
    )
    op.create_index("ix_policies_category", "policies", ["category"])
    op.create_index("ix_policies_status", "policies", ["status"])
    op.create_table(
        "enquiries",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("created_at", TS, nullable=False),
        sa.Column("name", sa.String(80), nullable=False),
        sa.Column("mobile", sa.String(10), nullable=False),
        sa.Column("category", sa.String(20), nullable=True),
        sa.Column("policy_id", sa.String(160), nullable=True),
        sa.Column("language", sa.String(2), nullable=False),
        sa.Column("preferred_time", sa.String(10), nullable=False),
        sa.Column("question", sa.Text, nullable=True),
        sa.Column("consent_at", TS, nullable=False),
        sa.Column("status", sa.String(12), nullable=False),
        sa.Column("follow_up_on", sa.Date, nullable=True),
        sa.Column("updated_at", TS, nullable=False),
    )
    for col in ("created_at", "mobile", "status", "follow_up_on"):
        op.create_index(f"ix_enquiries_{col}", "enquiries", [col])
    op.create_table(
        "notes",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("enquiry_id", sa.Integer, sa.ForeignKey("enquiries.id", ondelete="CASCADE"), nullable=False),
        sa.Column("author", sa.String(40), nullable=False),
        sa.Column("body", sa.Text, nullable=False),
        sa.Column("created_at", TS, nullable=False),
    )
    op.create_index("ix_notes_enquiry_id", "notes", ["enquiry_id"])
    op.create_table(
        "content_overrides",
        sa.Column("key", sa.String(80), primary_key=True),
        sa.Column("en", sa.Text, nullable=False),
        sa.Column("ta", sa.Text, nullable=False),
        sa.Column("updated_at", TS, nullable=False),
        sa.Column("updated_by", sa.String(40), nullable=True),
    )
    op.create_table(
        "audit_log",
        sa.Column("id", sa.Integer, primary_key=True),
        sa.Column("at", TS, nullable=False),
        sa.Column("username", sa.String(40), nullable=False),
        sa.Column("action", sa.String(40), nullable=False),
        sa.Column("target", sa.String(160), nullable=False),
        sa.Column("detail", sa.Text, nullable=True),
    )
    op.create_index("ix_audit_log_at", "audit_log", ["at"])


def downgrade() -> None:
    for t in ("audit_log", "content_overrides", "notes", "enquiries", "policies", "admin_users"):
        op.drop_table(t)
