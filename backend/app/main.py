"""Ponto de entrada da API da vitrine Casa Cumari.

No arranque: cria as tabelas (se faltarem) e carrega os 200 produtos, quando
config.seed_on_startup estiver ligado. Em producao o proxy do front fala com
/api, entao o CORS abaixo serve so para o desenvolvimento local.
"""
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from .config import config
from .db import Base, SessionLocal, engine
from .routers import catalogo
from .seed import semear


@asynccontextmanager
async def ciclo_de_vida(app: FastAPI):
    """Prepara o banco e a carga inicial antes de atender requisicoes."""
    if config.seed_on_startup:
        async with engine.begin() as conexao:
            await conexao.run_sync(Base.metadata.create_all)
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
