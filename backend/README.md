# Casa Cumari — API da vitrine

API pública **somente leitura** do catálogo (FastAPI + SQLAlchemy async + PostgreSQL),
gerida com `uv`. Nunca expõe custo nem markup (RNF-04).

## Rodar local

Precisa de um PostgreSQL acessível pela `DATABASE_URL`.

```bash
cd backend
uv sync
uv run uvicorn app.main:app --reload --port 8000
```

No arranque, se o banco estiver vazio, as tabelas são criadas e os 200 produtos de
`../data/produtos.json` são carregados (idempotente). Docs interativas em `/docs`.

## Variáveis de ambiente (`backend/.env`)

| Variável | Padrão | O que faz |
| --- | --- | --- |
| `DATABASE_URL` | `postgresql+asyncpg://casa_cumari:devpassword@localhost:5432/casa_cumari` | Conexão (driver asyncpg) |
| `DEMO_MOSTRAR_TODOS` | `true` | Modo pré-visualização: mostra o catálogo inteiro, inclusive inativos. Em produção real (com painel): `false` |
| `SEED_ON_STARTUP` | `true` | Cria tabelas e carrega os 200 produtos se o banco estiver vazio |
| `ALLOWED_ORIGINS` | `["http://localhost:5173","http://localhost:4173"]` | Origens do front em dev (em produção o nginx faz proxy de `/api`, same-origin) |

## Endpoints

| Método | Rota | Para quê |
| --- | --- | --- |
| GET | `/api/saude` | Healthcheck do container |
| GET | `/api/filtros` | Facetas dos ChipFiltro: linhas, ardências, conservações presentes |
| GET | `/api/produtos` | Catálogo com filtros `linha`, `ardencia`, `conservacao`, `busca` |
| GET | `/api/produtos/{codigo}` | Página do produto: ingredientes sem quantidade, alérgenos, conservação |
| GET | `/api/combos` | Combos ativos (vazio por ora — combos nascem no painel, Fase 2) |

## Pendências conhecidas

- **Migrações Alembic**: por ora o esquema é criado com `create_all` no arranque. Antes
  da Fase 2 (painel, que escreve no banco) trocar por migrações versionadas.
- **Preço**: `preco` é nulo em todos os produtos (vem do painel). O front mostra "Sob consulta".
- **Alérgenos**: são sugestão automática não revisada — a API marca `alergenos_sao_sugestao`.
