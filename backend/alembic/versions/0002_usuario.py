"""tabela usuario (login do painel)

Revision ID: 0002_usuario
Revises: 0001_baseline
Create Date: 2026-12-31

Cria a tabela `usuario`, usada so pelo login do painel administrativo. Nao toca
nas tabelas do catalogo. `email` ganha indice unico (um login por e-mail).
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# Identificadores da revisao, usados pelo Alembic.
revision: str = "0002_usuario"
down_revision: Union[str, Sequence[str], None] = "0001_baseline"
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Cria a tabela `usuario` e o indice unico de e-mail."""
    op.create_table(
        "usuario",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("nome", sa.String(length=120), nullable=False),
        sa.Column("email", sa.String(length=180), nullable=False),
        sa.Column("senha_hash", sa.String(length=255), nullable=False),
        sa.Column("papel", sa.String(length=16), nullable=False),
        sa.Column("ativo", sa.Boolean(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_usuario_email", "usuario", ["email"], unique=True)


def downgrade() -> None:
    """Remove a tabela `usuario` e seu indice."""
    op.drop_index("ix_usuario_email", table_name="usuario")
    op.drop_table("usuario")
