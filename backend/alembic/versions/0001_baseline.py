"""baseline do schema atual da vitrine (produto, ingrediente, alergeno e ligacoes)

Revision ID: 0001_baseline
Revises:
Create Date: 2026-12-31

Cria exatamente as 5 tabelas que a vitrine ja usava (antes geridas por
Base.metadata.create_all no arranque). Nenhuma tabela nova aqui: este e o ponto
de partida do historico de migracoes. As revisoes seguintes (ex.: usuario) saem
daqui como filhas (down_revision = "0001_baseline").
"""
from typing import Sequence, Union

from alembic import op
import sqlalchemy as sa

# Identificadores da revisao, usados pelo Alembic.
revision: str = "0001_baseline"
down_revision: Union[str, Sequence[str], None] = None
branch_labels: Union[str, Sequence[str], None] = None
depends_on: Union[str, Sequence[str], None] = None


def upgrade() -> None:
    """Cria as tabelas do catalogo (equivalente ao create_all anterior)."""
    op.create_table(
        "produto",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("codigo", sa.String(length=16), nullable=False),
        sa.Column("nome", sa.String(length=160), nullable=False),
        sa.Column("linha", sa.String(length=40), nullable=False),
        sa.Column("origem", sa.String(length=10), nullable=False),
        sa.Column("ativo", sa.Boolean(), nullable=False),
        sa.Column("embalagem_tipo", sa.String(length=20), nullable=True),
        sa.Column("embalagem_tamanho", sa.String(length=40), nullable=True),
        sa.Column("ardencia", sa.Integer(), nullable=True),
        sa.Column("conservacao", sa.String(length=12), nullable=True),
        sa.Column("conservacao_referencia", sa.Text(), nullable=True),
        sa.Column("prazo_texto", sa.String(length=80), nullable=True),
        sa.Column("prazo_validado", sa.Boolean(), nullable=False),
        sa.Column("contem_alcool", sa.Boolean(), nullable=False),
        sa.Column("descricao", sa.Text(), nullable=True),
        sa.Column("preco", sa.Numeric(precision=10, scale=2), nullable=True),
        sa.Column("foto_url", sa.String(length=300), nullable=True),
        sa.Column("revisado_por_ela", sa.Boolean(), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_produto_ativo", "produto", ["ativo"], unique=False)
    op.create_index("ix_produto_codigo", "produto", ["codigo"], unique=True)
    op.create_index("ix_produto_linha", "produto", ["linha"], unique=False)

    op.create_table(
        "ingrediente",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("nome", sa.String(length=120), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_ingrediente_nome", "ingrediente", ["nome"], unique=True)

    op.create_table(
        "alergeno",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("nome", sa.String(length=80), nullable=False),
        sa.PrimaryKeyConstraint("id"),
    )
    op.create_index("ix_alergeno_nome", "alergeno", ["nome"], unique=True)

    op.create_table(
        "produto_ingrediente",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("produto_id", sa.Integer(), nullable=False),
        sa.Column("ingrediente_id", sa.Integer(), nullable=False),
        sa.Column("ordem", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["ingrediente_id"], ["ingrediente.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["produto_id"], ["produto.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("produto_id", "ingrediente_id", name="uq_produto_ingrediente"),
    )
    op.create_index(
        "ix_produto_ingrediente_produto_id", "produto_ingrediente", ["produto_id"], unique=False
    )

    op.create_table(
        "produto_alergeno",
        sa.Column("id", sa.Integer(), nullable=False),
        sa.Column("produto_id", sa.Integer(), nullable=False),
        sa.Column("alergeno_id", sa.Integer(), nullable=False),
        sa.ForeignKeyConstraint(["alergeno_id"], ["alergeno.id"], ondelete="CASCADE"),
        sa.ForeignKeyConstraint(["produto_id"], ["produto.id"], ondelete="CASCADE"),
        sa.PrimaryKeyConstraint("id"),
        sa.UniqueConstraint("produto_id", "alergeno_id", name="uq_produto_alergeno"),
    )
    op.create_index(
        "ix_produto_alergeno_produto_id", "produto_alergeno", ["produto_id"], unique=False
    )


def downgrade() -> None:
    """Remove as tabelas do catalogo, na ordem inversa das dependencias."""
    op.drop_index("ix_produto_alergeno_produto_id", table_name="produto_alergeno")
    op.drop_table("produto_alergeno")

    op.drop_index("ix_produto_ingrediente_produto_id", table_name="produto_ingrediente")
    op.drop_table("produto_ingrediente")

    op.drop_index("ix_alergeno_nome", table_name="alergeno")
    op.drop_table("alergeno")

    op.drop_index("ix_ingrediente_nome", table_name="ingrediente")
    op.drop_table("ingrediente")

    op.drop_index("ix_produto_linha", table_name="produto")
    op.drop_index("ix_produto_codigo", table_name="produto")
    op.drop_index("ix_produto_ativo", table_name="produto")
    op.drop_table("produto")
