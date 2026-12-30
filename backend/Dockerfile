# API FastAPI da vitrine. Dependencias com uv. data/produtos.json entra por volume
# (montado em /data pelo compose), nao copiado — o caminho do seed bate em /data.
FROM python:3.12-slim

# Binario do uv (gestor de dependencias).
COPY --from=ghcr.io/astral-sh/uv:latest /uv /usr/local/bin/uv

WORKDIR /app

# Instala as dependencias (e o proprio projeto) a partir do pyproject.
COPY pyproject.toml ./
COPY app ./app
RUN uv sync --no-dev

ENV PORT=8000
EXPOSE 8000

# Sobe o Uvicorn; no arranque a app cria as tabelas e carrega os 200 produtos.
CMD ["uv", "run", "uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
