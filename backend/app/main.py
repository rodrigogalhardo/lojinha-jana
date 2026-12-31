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
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from starlette.middleware.sessions import SessionMiddleware

from .config import config
from .db import SessionLocal
from .models import Usuario
from .routers import auth, catalogo
from .seed import semear
from .seguranca import gerar_hash


async def garantir_admin(sessao: AsyncSession) -> None:
    """Cria o administrador inicial a partir do ambiente, de forma idempotente.

    Se ADMIN_EMAIL e ADMIN_SENHA estao definidos e ainda nao existe usuario com
    esse e-mail, cria um super_admin ativo. Se o usuario ja existe, NAO faz nada
    (nao reescreve a senha). Trocar a senha depois e pelo painel (sub-fase
    futura), nunca reeditando o .env. Em dev as credenciais ficam None e nada e
    criado.
    """
    if not (config.admin_email and config.admin_senha):
        return
    email = config.admin_email.strip().lower()
    existente = await sessao.scalar(select(Usuario).where(Usuario.email == email))
    if existente is not None:
        return
    sessao.add(
        Usuario(
            nome=config.admin_nome,
            email=email,
            senha_hash=gerar_hash(config.admin_senha),
            papel="super_admin",
            ativo=True,
        )
    )
    await sessao.commit()


@asynccontextmanager
async def ciclo_de_vida(app: FastAPI):
    """Carrega dados iniciais e garante o admin antes de atender requisicoes.

    O schema e criado pelas migracoes do Alembic (rodadas no arranque do
    container, ver Dockerfile), nao mais por Base.metadata.create_all. A
    semeadura dos produtos continua opcional (seed_on_startup); o bootstrap do
    admin roda sempre, mas so cria algo se ADMIN_EMAIL/ADMIN_SENHA vierem do
    ambiente (idempotente).
    """
    if config.seed_on_startup:
        async with SessionLocal() as sessao:
            await semear(sessao)
    async with SessionLocal() as sessao:
        await garantir_admin(sessao)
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

# Sessao assinada em cookie (login do painel). https_only=cookie_secure faz o
# cookie so trafegar por HTTPS em producao (em dev HTTP fica False, senao o
# login nao "gruda"); same_site="lax" da uma protecao basica contra CSRF.
app.add_middleware(
    SessionMiddleware,
    secret_key=config.secret_key,
    https_only=config.cookie_secure,
    same_site="lax",
)

app.include_router(catalogo.router)
app.include_router(auth.router)
