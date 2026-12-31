"""Ponto de entrada da API da vitrine Casa Cumari.

No arranque: carrega os 200 produtos quando config.seed_on_startup estiver
ligado. O schema do banco agora e responsabilidade do Alembic (migracoes
aplicadas no arranque do container, ver backend/Dockerfile), nao mais de
Base.metadata.create_all. Em producao o proxy do front fala com /api, entao o
CORS abaixo serve so para o desenvolvimento local.
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import config
from .db import SessionLocal
from .routers import catalogo
from .seed import semear


@asynccontextmanager
async def ciclo_de_vida(app: FastAPI):
    """Carrega os dados iniciais antes de atender requisicoes.

    O schema e criado pelas migracoes do Alembic (rodadas no arranque do
    container, ver Dockerfile), nao mais por Base.metadata.create_all. A
    semeadura dos produtos continua opcional, guardada por seed_on_startup
    (vira false em producao depois do baseline carregar os dados).
    """
    if config.seed_on_startup:
        async with SessionLocal() as sessao:
            await semear(sessao)
    yield


app = FastAPI(
    title="Casa Cumari — API da vitrine",
    version="0.1.0",
    lifespan=ciclo_de_vida,
)

# Em desenvolvimento o front (Vite) chama a API de outra porta; libera so GET.
app.add_middleware(
    CORSMiddleware,
    allow_origins=config.allowed_origins,
    allow_methods=["GET"],
    allow_headers=["*"],
)

app.include_router(catalogo.router)
