"""Schemas Pydantic (contrato da API publica).

Regra RNF-04/arquitetura: a API da vitrine NUNCA expoe custo nem markup. Aqui so
existem campos de catalogo. preco pode ser nulo (o front mostra "Sob consulta").
"""
from __future__ import annotations

from decimal import Decimal

from pydantic import BaseModel

# Palavra fixa de cada nivel de ardencia (identica ao Design System).
ARDENCIA_PALAVRAS: dict[int, str] = {
    1: "Suave",
    2: "Média",
    3: "Ardida",
    4: "Muito ardida",
    5: "Só para corajosos",
}


def ardencia_info(nivel: int | None) -> "ArdenciaInfo | None":
    """Monta o selo de ardencia a partir do nivel, ou None se o produto nao arde."""
    if nivel is None or nivel not in ARDENCIA_PALAVRAS:
        return None
    return ArdenciaInfo(nivel=nivel, palavra=ARDENCIA_PALAVRAS[nivel])


class Embalagem(BaseModel):
    tipo: str | None = None
    tamanho: str | None = None


class ArdenciaInfo(BaseModel):
    nivel: int
    palavra: str


class ProdutoResumo(BaseModel):
    """Forma do produto no card do catalogo (RF-02)."""
    codigo: str
    nome: str
    linha: str
    embalagem: Embalagem
    ardencia: ArdenciaInfo | None = None
    conservacao: str | None = None  # 'despensa' | 'geladeira' | None
    preco: Decimal | None = None  # None => "Sob consulta" (preco vem do painel, Fase 2)
    foto_url: str | None = None  # URL da foto; None => o front mostra "Sem foto"
    # True quando o produto aparece so por estar no modo pre-visualizacao (ativo=false).
    preview: bool = False


class ProdutoDetalhe(ProdutoResumo):
    """Forma da pagina do produto (RF-04)."""
    origem: str
    descricao: str | None = None
    ingredientes: list[str] = []
    alergenos: list[str] = []
    # No demo os alergenos sao sugestao automatica, nao declaracao revisada pela Jana.
    alergenos_sao_sugestao: bool = True
    contem_alcool: bool = False
    prazo: str | None = None  # so preenchido quando prazo_validado = true (RF-10)


class Filtros(BaseModel):
    """Facetas disponiveis para os ChipFiltro do catalogo."""
    linhas: list[str] = []
    ardencias: list[ArdenciaInfo] = []
    conservacoes: list[str] = []


# --- Autenticacao do painel (Fase 2) ---


class LoginEntrada(BaseModel):
    """Corpo do POST /api/auth/login."""
    email: str
    senha: str


class UsuarioSaida(BaseModel):
    """Usuario logado exposto pela API. NUNCA inclui senha_hash.

    from_attributes permite construir direto do ORM Usuario; combinado ao
    response_model das rotas, garante que so id/nome/email/papel saem na resposta
    (senha_hash fica de fora por nao existir neste schema).
    """
    model_config = {"from_attributes": True}

    id: int
    nome: str
    email: str
    papel: str
