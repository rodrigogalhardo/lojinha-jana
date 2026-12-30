"""Camada de acesso ao banco: engine assincrono, fabrica de sessoes e a Base ORM.

Usa SQLAlchemy 2.0 em modo assincrono com asyncpg, o mesmo motor adotado nos
outros inquilinos do ENI, para manter o padrao da VPS.
"""
from collections.abc import AsyncIterator

from sqlalchemy.ext.asyncio import AsyncSession, async_sessionmaker, create_async_engine
from sqlalchemy.orm import DeclarativeBase

from .config import config

# Um unico engine por processo; o pool de conexoes fica a cargo do SQLAlchemy.
engine = create_async_engine(config.database_url, echo=False, pool_pre_ping=True)

# Fabrica de sessoes assincronas. expire_on_commit=False para poder ler os objetos
# depois de fechar a transacao sem disparar nova consulta.
SessionLocal = async_sessionmaker(engine, class_=AsyncSession, expire_on_commit=False)


class Base(DeclarativeBase):
    """Base declarativa compartilhada por todos os modelos ORM."""


async def get_session() -> AsyncIterator[AsyncSession]:
    """Dependencia do FastAPI: entrega uma sessao e garante o fechamento dela."""
    async with SessionLocal() as sessao:
        yield sessao
