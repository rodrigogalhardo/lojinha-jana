"""Ambiente de migracao do Alembic, ligado a aplicacao Casa Cumari.

Le os modelos ORM de app.models (via Base.metadata) para dar suporte ao
autogenerate, e usa a MESMA URL de banco da aplicacao
(app.config.config.database_url, que vem do .env em producao) em vez da que
estaria no alembic.ini. Assim PC e VPS migram contra a conexao definida no .env,
sem duplicar credencial. Mantem o runner assincrono (asyncpg) do template padrao.
"""
import asyncio
import os
import sys
from logging.config import fileConfig

from sqlalchemy import pool
from sqlalchemy.engine import Connection
from sqlalchemy.ext.asyncio import create_async_engine

from alembic import context

# Garante que o pacote `app` (em backend/) seja importavel independentemente do
# diretorio de onde o Alembic foi chamado.
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.config import config as app_config  # noqa: E402  (apos ajustar o sys.path)
from app.db import Base  # noqa: E402
import app.models  # noqa: E402  (importar registra os modelos no Base.metadata)

# Objeto de config do Alembic (le o alembic.ini: logging etc.).
config = context.config

# Logging a partir do .ini, se houver.
if config.config_file_name is not None:
    fileConfig(config.config_file_name)

# Metadata dos modelos, para o 'autogenerate' e para comparar com o banco.
target_metadata = Base.metadata


def run_migrations_offline() -> None:
    """Modo offline: emite o SQL sem conectar a banco (`alembic upgrade --sql`)."""
    context.configure(
        url=app_config.database_url,
        target_metadata=target_metadata,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )

    with context.begin_transaction():
        context.run_migrations()


def do_run_migrations(connection: Connection) -> None:
    """Aplica as migracoes dentro de uma conexao ja aberta."""
    context.configure(connection=connection, target_metadata=target_metadata)

    with context.begin_transaction():
        context.run_migrations()


async def run_async_migrations() -> None:
    """Modo online: cria o engine assincrono (asyncpg) a partir da URL da app."""
    connectable = create_async_engine(app_config.database_url, poolclass=pool.NullPool)

    async with connectable.connect() as connection:
        await connection.run_sync(do_run_migrations)

    await connectable.dispose()


def run_migrations_online() -> None:
    """Executa as migracoes em modo online (conectando ao banco)."""
    asyncio.run(run_async_migrations())


if context.is_offline_mode():
    run_migrations_offline()
else:
    run_migrations_online()
