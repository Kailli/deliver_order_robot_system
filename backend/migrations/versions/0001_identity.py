"""Create user and role tables with initial roles."""

import sqlalchemy as sa
from alembic import op

revision = "0001_identity"
down_revision = None
branch_labels = None
depends_on = None


def upgrade() -> None:
    roles = op.create_table("roles", sa.Column("name", sa.String(20), primary_key=True))
    op.bulk_insert(
        roles, [{"name": "admin"}, {"name": "kitchen"}, {"name": "customer"}]
    )
    op.create_table(
        "users",
        sa.Column("id", sa.Integer(), primary_key=True),
        sa.Column("username", sa.String(64), nullable=False, unique=True),
        sa.Column("password_hash", sa.String(255), nullable=False),
        sa.Column(
            "role_name", sa.String(20), sa.ForeignKey("roles.name"), nullable=False
        ),
        sa.Column("active", sa.Boolean(), nullable=False, server_default="true"),
        sa.Column(
            "created_at", sa.DateTime(), nullable=False, server_default=sa.func.now()
        ),
        sa.CheckConstraint(
            "username = lower(username)", name="ck_users_username_lower"
        ),
    )
    op.create_index("ix_users_role_name", "users", ["role_name"])


def downgrade() -> None:
    op.drop_table("users")
    op.drop_table("roles")
