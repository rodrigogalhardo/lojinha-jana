"""Modelos ORM do catalogo.

Subconjunto do modelo de docs/arquitetura.md necessario para a vitrine (leitura).
Regra de ouro (RNF-04): o banco NAO guarda quantidade de ingrediente, modo de
preparo, tempos nem rendimento. produto_ingrediente guarda so o nome e a ordem.
"""
from __future__ import annotations

from decimal import Decimal

from sqlalchemy import Boolean, ForeignKey, Integer, Numeric, String, Text, UniqueConstraint
from sqlalchemy.orm import Mapped, mapped_column, relationship

from .db import Base


class Produto(Base):
    __tablename__ = "produto"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    codigo: Mapped[str] = mapped_column(String(16), unique=True, index=True)  # ex.: CON-001
    nome: Mapped[str] = mapped_column(String(160))
    linha: Mapped[str] = mapped_column(String(40), index=True)  # Conservas, Molhos de pimenta...
    origem: Mapped[str] = mapped_column(String(10))  # 'receita' ou 'outro'
    ativo: Mapped[bool] = mapped_column(Boolean, default=False, index=True)

    # Embalagem (opcional: o catalogo nao e so de conservas).
    embalagem_tipo: Mapped[str | None] = mapped_column(String(20), nullable=True)
    embalagem_tamanho: Mapped[str | None] = mapped_column(String(40), nullable=True)

    # Atributos de alimento em vidro (opcionais).
    ardencia: Mapped[int | None] = mapped_column(Integer, nullable=True)  # 1 a 5 ou nulo
    conservacao: Mapped[str | None] = mapped_column(String(12), nullable=True)  # despensa|geladeira
    # Referencia interna da Jana sobre conservacao/prazo. NUNCA sai na API publica.
    conservacao_referencia: Mapped[str | None] = mapped_column(Text, nullable=True)
    prazo_texto: Mapped[str | None] = mapped_column(String(80), nullable=True)
    prazo_validado: Mapped[bool] = mapped_column(Boolean, default=False)
    contem_alcool: Mapped[bool] = mapped_column(Boolean, default=False)

    descricao: Mapped[str | None] = mapped_column(Text, nullable=True)  # descricao de uso
    # Preco vem da conta de custo x markup feita no painel (Fase 2). Nulo = "Sob consulta".
    preco: Mapped[Decimal | None] = mapped_column(Numeric(10, 2), nullable=True)
    foto_url: Mapped[str | None] = mapped_column(String(300), nullable=True)
    revisado_por_ela: Mapped[bool] = mapped_column(Boolean, default=False)

    # Ingredientes (sem quantidade) e alergenos, em ordem de exibicao.
    ingredientes: Mapped[list[ProdutoIngrediente]] = relationship(
        back_populates="produto",
        order_by="ProdutoIngrediente.ordem",
        cascade="all, delete-orphan",
        lazy="selectin",
    )
    alergenos: Mapped[list[ProdutoAlergeno]] = relationship(
        back_populates="produto",
        cascade="all, delete-orphan",
        lazy="selectin",
    )


class Ingrediente(Base):
    __tablename__ = "ingrediente"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nome: Mapped[str] = mapped_column(String(120), unique=True, index=True)


class ProdutoIngrediente(Base):
    """Liga produto a ingrediente. Sem coluna de quantidade, de proposito (RNF-04)."""
    __tablename__ = "produto_ingrediente"
    __table_args__ = (UniqueConstraint("produto_id", "ingrediente_id", name="uq_produto_ingrediente"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    produto_id: Mapped[int] = mapped_column(ForeignKey("produto.id", ondelete="CASCADE"), index=True)
    ingrediente_id: Mapped[int] = mapped_column(ForeignKey("ingrediente.id", ondelete="CASCADE"))
    ordem: Mapped[int] = mapped_column(Integer, default=0)

    produto: Mapped[Produto] = relationship(back_populates="ingredientes")
    ingrediente: Mapped[Ingrediente] = relationship(lazy="selectin")


class Alergeno(Base):
    __tablename__ = "alergeno"
    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nome: Mapped[str] = mapped_column(String(80), unique=True, index=True)


class ProdutoAlergeno(Base):
    """Alergenos do produto. No demo sao apenas SUGESTAO (nao revisada pela Jana)."""
    __tablename__ = "produto_alergeno"
    __table_args__ = (UniqueConstraint("produto_id", "alergeno_id", name="uq_produto_alergeno"),)

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    produto_id: Mapped[int] = mapped_column(ForeignKey("produto.id", ondelete="CASCADE"), index=True)
    alergeno_id: Mapped[int] = mapped_column(ForeignKey("alergeno.id", ondelete="CASCADE"))

    produto: Mapped[Produto] = relationship(back_populates="alergenos")
    alergeno: Mapped[Alergeno] = relationship(lazy="selectin")


class Usuario(Base):
    """Login do painel administrativo (a Jana e, se preciso, um super admin).

    NAO tem endpoint publico e `senha_hash` NUNCA sai em resposta de API — os
    schemas de saida (UsuarioSaida) omitem o campo de proposito. O `email` e
    guardado em minusculas; a normalizacao acontece no fluxo de login (auth).
    """
    __tablename__ = "usuario"

    id: Mapped[int] = mapped_column(Integer, primary_key=True)
    nome: Mapped[str] = mapped_column(String(120))
    email: Mapped[str] = mapped_column(String(180), unique=True, index=True)
    senha_hash: Mapped[str] = mapped_column(String(255))
    # Papel de acesso: 'jana' (dona da loja) ou 'super_admin' (suporte/manutencao).
    papel: Mapped[str] = mapped_column(String(16))
    ativo: Mapped[bool] = mapped_column(Boolean, default=True)
