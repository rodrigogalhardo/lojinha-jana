# TODO — Painel, sub-fase 1 (base do backend)

Feature `feature/painel-backend-base` (a partir de `develop`). Entrega a base do
backend do painel: Alembic + tabela de usuário + autenticação por sessão. **Sem
UI ainda.** Não muda o comportamento da vitrine pública.

- **Plano:** [docs/plano-subfase1-backend-base.md](plano-subfase1-backend-base.md)
- **Design (Fase 2):** [docs/design-fase2-painel.md](design-fase2-painel.md) — aprovado 2026-12-31

## Roadmap do painel (design §13 — cada sub-fase tem seu próprio TODO)

1. **Base do backend** — Alembic + tabelas + login. ← **esta sub-fase**
2. Esqueleto do painel (app `painel/` React+Vite PWA, login, layout desktop).
3. Pedido real (`POST /api/pedidos` + vitrine enviando de verdade + `wa.me`).
4. Gestão de pedidos no painel (fila, detalhe, baixa de status).
5. Manutenção de produtos (ativar/cadastrar/revisar + upload de foto).
6. Custo, preço e combos (folha de custo, markup, montador de combo).
7. (Fase B, depois) Evolution API self-hosted na VPS — infra à parte.

## Fases desta sub-fase

### 1. Alembic + baseline do schema atual — ✅ feito (`05b24fc`)

- [x] Dependência `alembic`, `alembic.ini` e `env.py` (usam `app.config`/`app.models`)
- [x] `0001_baseline` reproduz o schema atual da vitrine (== `Base.metadata`, conferido offline)
- [x] `main.py` sem `create_all` (schema agora é responsabilidade das migrações)
- [x] `Dockerfile` roda `alembic upgrade head` no arranque e copia `alembic/`

### 2. Tabela `usuario` — ✅ feito (`3af72d8`)

- [x] Modelo `Usuario` (email único, `senha_hash` nunca sai em API, papel, ativo)
- [x] Migração `0002_usuario` (só cria `usuario` + índice único de email)

### 3. Hash de senha + bootstrap do admin — ✅ feito (`b973eab`)

- [x] `seguranca.py`: `gerar_hash`/`conferir_senha` (argon2id; nunca levanta)
- [x] Config: `secret_key`, `cookie_secure`, `admin_email`/`admin_senha`/`admin_nome`
- [x] `garantir_admin` idempotente no lifespan (cria super_admin do `.env` se não existir)

### 4. Login por sessão + guarda de rota — ✅ feito (`5209352`)

- [x] `POST /api/auth/login` (401 genérico), `POST /logout` (204), `GET /eu`
- [x] `dependencias.usuario_atual` (401 sem sessão / usuário inexistente / inativo)
- [x] `SessionMiddleware`; `UsuarioSaida` sem `senha_hash` (conferido no OpenAPI)

### 5. Deploy + cutover de produção — ✅ feito (2026-12-31)

- [x] `deploy/docker-compose.yml`: env `SECRET_KEY`, `COOKIE_SECURE`, `ADMIN_*` no backend
- [x] `deploy/.env` na VPS (chmod 600, fora do Git): `SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_SENHA` (gerados no servidor)
- [x] Backup `pg_dump` em `/opt/casa-cumari/backup-pre-painel-2026-12-31-194319.sql`
- [x] `alembic stamp 0001_baseline` (schema existente marcado, sem recriar)
- [x] `alembic upgrade head` (aplicou só `0002_usuario`)
- [x] Login real conferido por HTTPS (200 + 401 genérico + sem senha_hash); todos os inquilinos `Up`
- [x] `SEED_ON_STARTUP`/`DEMO_MOSTRAR_TODOS` seguem ligados (decisão (E) fica para depois)

**Produção agora roda a branch `develop`** (antes era `feature/vitrine`). super_admin inicial:
`admin@casacumari.etherealnexusinstitute.com` (senha no `deploy/.env` da VPS). O e-mail
próprio do Rodrigo entra como admin pelo painel, numa sub-fase futura.

## Decisões ainda em aberto (design §11)

- **(E)** Confirmar que o banco de produção não tem dados curados a preservar além
  do seed, e quando virar `DEMO_MOSTRAR_TODOS`. Vira relevante ao desligar o demo.
- **(F)** Número de WhatsApp da Jana — só na sub-fase 3.

## Notas de verificação

Sem Docker/Postgres local nesta máquina, as tasks 1–4 foram verificadas **offline**
(DDL do Alembic × `Base.metadata`, imports, roundtrip argon2, rotas via OpenAPI). A
verificação de runtime (migração aplicada, login via curl, idempotência do admin)
acontece **na VPS**, no cutover. Sem testes automatizados (regra 9) — perguntar ao
Rodrigo se quer pytest para o auth.
