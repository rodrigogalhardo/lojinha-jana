"""Carga inicial do catalogo a partir de data/produtos.json.

Sao produtos reais, todos com ativo=false. Nao e mock (regra 10): e a carga de
catalogo que a Jana vai revisar e ligar no painel. A carga e idempotente por
codigo (upsert): insere os produtos que faltam e sincroniza a foto dos que ja
existem, sem duplicar.
"""
import json
from pathlib import Path

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from .models import Alergeno, Ingrediente, Produto, ProdutoAlergeno, ProdutoIngrediente

# data/produtos.json fica na raiz do repo: backend/app/seed.py -> ../../data
CAMINHO_PADRAO = Path(__file__).resolve().parents[2] / "data" / "produtos.json"


async def semear(sessao: AsyncSession, caminho: Path | None = None) -> int:
    """Carrega os produtos se o banco estiver vazio. Devolve quantos inseriu."""
    arquivo = Path(caminho) if caminho else CAMINHO_PADRAO
    dados = json.loads(arquivo.read_text(encoding="utf-8"))

    # Upsert por codigo: insere os que faltam e sincroniza foto_url dos existentes.
    existentes = {p.codigo: p for p in (await sessao.scalars(select(Produto))).all()}

    # Caches em memoria para nao consultar o mesmo ingrediente/alergeno varias vezes.
    cache_ingredientes: dict[str, Ingrediente] = {}
    cache_alergenos: dict[str, Alergeno] = {}

    async def pegar_ingrediente(nome: str) -> Ingrediente:
        ing = cache_ingredientes.get(nome)
        if ing is None:
            ing = Ingrediente(nome=nome)
            sessao.add(ing)
            await sessao.flush()  # garante o id antes de ligar ao produto
            cache_ingredientes[nome] = ing
        return ing

    async def pegar_alergeno(nome: str) -> Alergeno:
        ale = cache_alergenos.get(nome)
        if ale is None:
            ale = Alergeno(nome=nome)
            sessao.add(ale)
            await sessao.flush()
            cache_alergenos[nome] = ale
        return ale

    inseridos = 0
    for item in dados:
        atual = existentes.get(item["codigo"])
        if atual is not None:
            # Produto ja existe: so sincroniza a foto (campo seguro de atualizar;
            # o resto a Jana edita pelo painel). Nao duplica ingredientes.
            atual.foto_url = item.get("foto_url")
            continue
        embalagem = item.get("embalagem") or {}
        produto = Produto(
            codigo=item["codigo"],
            nome=item["nome"],
            linha=item["linha"],
            origem=item.get("origem", "receita"),
            ativo=item.get("ativo", False),
            embalagem_tipo=embalagem.get("tipo"),
            embalagem_tamanho=embalagem.get("tamanho"),
            ardencia=item.get("ardencia"),
            conservacao=item.get("conservacao"),
            conservacao_referencia=item.get("conservacao_referencia"),
            prazo_validado=item.get("prazo_validado", False),
            contem_alcool=item.get("contem_alcool", False),
            revisado_por_ela=item.get("revisado_por_ela", False),
            foto_url=item.get("foto_url"),
        )
        for ordem, nome in enumerate(item.get("ingredientes", [])):
            produto.ingredientes.append(
                ProdutoIngrediente(ingrediente=await pegar_ingrediente(nome), ordem=ordem)
            )
        for nome in item.get("alergenos_sugeridos", []):
            produto.alergenos.append(ProdutoAlergeno(alergeno=await pegar_alergeno(nome)))
        sessao.add(produto)
        inseridos += 1

    await sessao.commit()
    return inseridos
