"""Endpoints publicos do catalogo (somente leitura).

Visibilidade (RF-01): por padrao so produtos com ativo=true. No modo demo
(config.demo_mostrar_todos) o catalogo inteiro aparece, e cada produto inativo
vem marcado com preview=true para o front avisar que e pre-visualizacao.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from ..config import config
from ..db import get_session
from ..models import Produto
from ..schemas import (
    ARDENCIA_PALAVRAS,
    ArdenciaInfo,
    Embalagem,
    Filtros,
    ProdutoDetalhe,
    ProdutoResumo,
    ardencia_info,
)

router = APIRouter(prefix="/api", tags=["catalogo"])


def _resumo(p: Produto) -> ProdutoResumo:
    """Converte um Produto ORM no resumo de catalogo."""
    return ProdutoResumo(
        codigo=p.codigo,
        nome=p.nome,
        linha=p.linha,
        embalagem=Embalagem(tipo=p.embalagem_tipo, tamanho=p.embalagem_tamanho),
        ardencia=ardencia_info(p.ardencia),
        conservacao=p.conservacao,
        preco=p.preco,
        sem_foto=p.foto_url is None,
        preview=not p.ativo,
    )


@router.get("/saude")
async def saude() -> dict[str, str]:
    """Checagem de saude usada pelo healthcheck do container."""
    return {"status": "ok"}


@router.get("/filtros", response_model=Filtros)
async def filtros(sessao: AsyncSession = Depends(get_session)) -> Filtros:
    """Devolve as facetas (linha, ardencia, conservacao) presentes no catalogo visivel."""
    consulta = select(Produto.linha, Produto.ardencia, Produto.conservacao)
    if not config.demo_mostrar_todos:
        consulta = consulta.where(Produto.ativo.is_(True))
    linhas: set[str] = set()
    ardencias: set[int] = set()
    conservacoes: set[str] = set()
    for linha, ardencia, conservacao in (await sessao.execute(consulta)).all():
        linhas.add(linha)
        if ardencia is not None:
            ardencias.add(ardencia)
        if conservacao is not None:
            conservacoes.add(conservacao)
    return Filtros(
        linhas=sorted(linhas),
        ardencias=[ArdenciaInfo(nivel=n, palavra=ARDENCIA_PALAVRAS[n]) for n in sorted(ardencias)],
        conservacoes=sorted(conservacoes),
    )


@router.get("/produtos", response_model=list[ProdutoResumo])
async def listar_produtos(
    sessao: AsyncSession = Depends(get_session),
    linha: str | None = Query(default=None),
    ardencia: int | None = Query(default=None, ge=1, le=5),
    conservacao: str | None = Query(default=None),
    busca: str | None = Query(default=None, description="Trecho do nome do produto"),
) -> list[ProdutoResumo]:
    """Lista o catalogo com filtros combinaveis por linha, ardencia e conservacao (RF-03)."""
    consulta = select(Produto)
    if not config.demo_mostrar_todos:
        consulta = consulta.where(Produto.ativo.is_(True))
    if linha:
        consulta = consulta.where(Produto.linha == linha)
    if ardencia is not None:
        consulta = consulta.where(Produto.ardencia == ardencia)
    if conservacao:
        consulta = consulta.where(Produto.conservacao == conservacao)
    if busca:
        consulta = consulta.where(Produto.nome.ilike(f"%{busca}%"))
    consulta = consulta.order_by(Produto.linha, Produto.nome)
    produtos = (await sessao.scalars(consulta)).all()
    return [_resumo(p) for p in produtos]


@router.get("/produtos/{codigo}", response_model=ProdutoDetalhe)
async def obter_produto(codigo: str, sessao: AsyncSession = Depends(get_session)) -> ProdutoDetalhe:
    """Pagina do produto: ingredientes sem quantidade, alergenos sugeridos, conservacao (RF-04)."""
    produto = await sessao.scalar(select(Produto).where(Produto.codigo == codigo.upper()))
    if produto is None or (not config.demo_mostrar_todos and not produto.ativo):
        raise HTTPException(status_code=404, detail="Produto nao encontrado")

    base = _resumo(produto)
    return ProdutoDetalhe(
        **base.model_dump(),
        origem=produto.origem,
        descricao=produto.descricao,
        ingredientes=[pi.ingrediente.nome for pi in produto.ingredientes],
        alergenos=[pa.alergeno.nome for pa in produto.alergenos],
        alergenos_sao_sugestao=not produto.revisado_por_ela,
        contem_alcool=produto.contem_alcool,
        # Prazo so aparece quando a Jana validou aquele produto (RF-10).
        prazo=produto.prazo_texto if produto.prazo_validado else None,
    )


@router.get("/combos")
async def listar_combos() -> list[dict]:
    """Combos ativos (RF-07).

    Ainda sem dados: combos sao montados no painel (Fase 2). O front mostra um
    estado vazio ate definirmos se semeamos os combos de partida como demo.
    """
    return []
