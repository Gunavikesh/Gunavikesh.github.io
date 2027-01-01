"""Create PrepStack workspace tables.

Revision ID: 0001_workspace
Revises:
"""
from alembic import op
import sqlalchemy as sa
from sqlalchemy import inspect

revision = "0001_workspace"
down_revision = None
branch_labels = None
depends_on = None

def upgrade():
    bind = op.get_bind()
    inspector = inspect(bind)
    if not inspector.has_table("progress"):
        op.create_table(
            "progress",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("user_id", sa.String(length=255), nullable=False),
            sa.Column("item_id", sa.String(length=120), nullable=False),
            sa.Column("completed", sa.Boolean(), nullable=False, server_default=sa.false()),
            sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
            sa.UniqueConstraint("user_id", "item_id", name="uq_progress_user_item"),
        )
        op.create_index("ix_progress_user_id", "progress", ["user_id"])
    else:
        op.alter_column("progress", "user_id", existing_type=sa.String(length=80),
                        type_=sa.String(length=255), existing_nullable=False)

    inspector = inspect(bind)
    if not inspector.has_table("notes"):
        op.create_table(
            "notes",
            sa.Column("id", sa.Integer(), primary_key=True),
            sa.Column("user_id", sa.String(length=255), nullable=False),
            sa.Column("item_id", sa.String(length=120), nullable=False),
            sa.Column("content", sa.Text(), nullable=False, server_default=""),
            sa.Column("updated_at", sa.DateTime(timezone=True), nullable=False),
            sa.UniqueConstraint("user_id", "item_id", name="uq_note_user_item"),
        )
        op.create_index("ix_notes_user_id", "notes", ["user_id"])
    else:
        op.alter_column("notes", "user_id", existing_type=sa.String(length=80),
                        type_=sa.String(length=255), existing_nullable=False)

def downgrade():
    op.drop_table("notes")
    op.drop_table("progress")
