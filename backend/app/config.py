"""Configuracao da API, lida do ambiente (.env) via pydantic-settings.

Mantem num so lugar as chaves que mudam entre o seu PC e a VPS: a URL do banco,
se o catalogo roda em modo pre-visualizacao (mostrando produtos inativos) e as
origens liberadas para o front em desenvolvimento.
"""
from pydantic_settings import BaseSettings, SettingsConfigDict


class Config(BaseSettings):
    # Le variaveis do arquivo .env na pasta backend/ e do ambiente do processo.
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # Conexao com o PostgreSQL. Em producao vem do .env do inquilino na VPS.
    database_url: str = "postgresql+asyncpg://casa_cumari:devpassword@localhost:5432/casa_cumari"

    # Modo pre-visualizacao: mostra o catalogo inteiro, inclusive produtos com
    # ativo=false. Serve para o Rodrigo ver o demo antes de a Jana ligar os produtos.
    # Em producao real (quando o painel existir) isto fica false.
    demo_mostrar_todos: bool = True

    # Cria as tabelas e carrega data/produtos.json ao subir, se ainda nao houver dados.
    # Simples e idempotente para o demo; migracoes Alembic entram antes da Fase 2 (painel).
    seed_on_startup: bool = True

    # Origens liberadas para chamadas diretas do front em desenvolvimento local.
    # Em producao o proprio nginx do front faz proxy de /api (same-origin, sem CORS).
    allowed_origins: list[str] = [
        "http://localhost:5173",
        "http://localhost:4173",
    ]


config = Config()
