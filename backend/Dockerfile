# API FastAPI da vitrine. Dependencias com uv. data/produtos.json entra por volume
# (montado em /data pelo compose), nao copiado — o caminho do seed bate em /data.
FROM python:3.12-slim

# Binario do uv (gestor de dependencias).
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

WORKDIR /app

# Dependencias + o proprio projeto (precisa de app/ para instalar o pacote).
# Copia o uv.lock e usa --frozen para um build reprodutivel (versoes travadas).
COPY pyproject.toml uv.lock ./
COPY app ./app
RUN uv sync --no-dev --frozen

# Artefatos de migracao do Alembic (usados no arranque para aplicar o schema).
COPY alembic ./alembic
COPY alembic.ini ./

ENV PORT=8000
EXPOSE 8000

# No arranque: aplica as migracoes pendentes (o schema deixou de ser criado pela
# app) e SO ENTAO sobe o Uvicorn. Se a migracao falhar, o container sai (fail
# fast), em vez de servir contra um schema errado.
CMD ["sh", "-c", "uv run alembic upgrade head && uv run uvicorn app.main:app --host 0.0.0.0 --port 8000"]
