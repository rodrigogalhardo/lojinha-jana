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

    # --- Autenticacao do painel (Fase 2) ---

    # Segredo que assina o cookie de sessao (Starlette SessionMiddleware). Em dev
    # usa um placeholder OBVIAMENTE inseguro; em producao vem do .env — o compose
    # exige SECRET_KEY com ${SECRET_KEY:?}, falhando o deploy se faltar.
    secret_key: str = "dev-inseguro"

    # Cookie Secure (so trafega por HTTPS). Em dev (HTTP localhost) fica False,
    # senao o navegador nao envia o cookie e o login "nao gruda". Em prod: true.
    cookie_secure: bool = False

    # Administrador inicial, semeado do ambiente no arranque (garantir_admin, de
    # forma idempotente). Em dev ficam None e nenhum admin e criado; em prod vem
    # do .env (ADMIN_EMAIL / ADMIN_SENHA / ADMIN_NOME).
    admin_email: str | None = None
    admin_senha: str | None = None
    admin_nome: str = "Administrador"


config = Config()
