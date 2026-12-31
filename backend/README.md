# Casa Cumari — API da vitrine

API do catálogo público (leitura) e da autenticação do painel (FastAPI + SQLAlchemy
async + PostgreSQL), gerida com `uv`. A vitrine nunca expõe custo nem markup (RNF-04),
e a API nunca serializa `senha_hash`.

## Rodar local

Precisa de um PostgreSQL acessível pela `DATABASE_URL`.

```bash
cd backend
uv sync
uv run alembic upgrade head   # cria/atualiza o schema (migrações versionadas)
uv run uvicorn app.main:app --reload --port 8000
```

O schema é criado pelas **migrações do Alembic** (`alembic upgrade head`), não mais por
`create_all`. No arranque, se `SEED_ON_STARTUP=true`, os 200 produtos de
`../data/produtos.json` são carregados (idempotente); e se `ADMIN_EMAIL`/`ADMIN_SENHA`
estiverem definidos, um super_admin inicial é semeado (idempotente). Docs em `/docs`.

## Variáveis de ambiente (`backend/.env`)

| Variável | Padrão | O que faz |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql+asyncpg://casa_cumari:devpassword@localhost:5432/casa_cumari` | Conexão (driver asyncpg) |
| `DEMO_MOSTRAR_TODOS` | `true` | Modo pré-visualização: mostra o catálogo inteiro, inclusive inativos. Em produção real (com painel): `false` |
| `SEED_ON_STARTUP` | `true` | Carrega os 200 produtos se faltarem (idempotente). **Não** cria tabelas — isso é do Alembic |
| `ALLOWED_ORIGINS` | `["http://localhost:5173","http://localhost:4173"]` | Origens do front em dev (em produção o nginx faz proxy de `/api`, same-origin) |
| `SECRET_KEY` | `dev-inseguro` | Assina o cookie de sessão. Em produção vem do `.env` (obrigatório) |
| `COOKIE_SECURE` | `false` | Cookie de sessão só por HTTPS. Produção: `true` |
| `ADMIN_EMAIL` | — | E-mail do super_admin inicial (bootstrap). Vazio = nenhum admin criado |
| `ADMIN_SENHA` | — | Senha inicial do super_admin (bootstrap) |
| `ADMIN_NOME` | `Administrador` | Nome do super_admin inicial |

## Endpoints

| Método | Rota | Para quê |
| --- | --- | --- |
| GET | `/api/saude` | Healthcheck do container |
| GET | `/api/filtros` | Facetas dos ChipFiltro: linhas, ardências, conservações presentes |
| GET | `/api/produtos` | Catálogo com filtros `linha`, `ardencia`, `conservacao`, `busca` |
| GET | `/api/produtos/{codigo}` | Página do produto: ingredientes sem quantidade, alérgenos, conservação |
| GET | `/api/combos` | Combos ativos (vazio por ora — combos nascem no painel, Fase 2) |
| POST | `/api/auth/login` | Login do painel (e-mail + senha); abre a sessão em cookie. 401 genérico |
| POST | `/api/auth/logout` | Encerra a sessão (204) |
| GET | `/api/auth/eu` | Usuário logado (sem `senha_hash`); 401 se não autenticado |

## Migrações (Alembic)

O schema é versionado em `backend/alembic/`. O `env.py` lê a `DATABASE_URL` da config e o
metadata de `app.models`.

- Aplicar tudo: `uv run alembic upgrade head` (o container também roda isso no arranque).
- Nova migração: `uv run alembic revision -m "..."` (num banco já com o schema, dá para usar `--autogenerate`).
- **Produção com schema pré-existente** (vitrine já no ar antes do Alembic): rodar
  `uv run alembic stamp 0001_baseline` **uma vez** antes do primeiro `upgrade`, senão o
  Alembic tenta recriar as tabelas que já existem e falha.

## Pendências conhecidas

- **Preço**: `preco` é nulo em todos os produtos (vem do painel). O front mostra "Sob consulta".
- **Alérgenos**: são sugestão automática não revisada — a API marca `alergenos_sao_sugestao`.
