# Sub-fase 1 — Base do backend (Alembic + `usuario` + login) — Plano de Implementação

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dar ao backend uma base de evolução — migrações Alembic preservando os dados atuais — e o login da Jana (senha com hash + sessão por cookie), sem ainda nenhuma UI e sem mudar o comportamento da vitrine pública.

**Architecture:** Introduz o Alembic sobre o schema que já existe (baseline por `stamp` em produção, `upgrade` em banco novo). Acrescenta a tabela `usuario` e autenticação por **sessão em cookie assinado** (`SessionMiddleware` do Starlette), com hash de senha **argon2**. O primeiro administrador é semeado do ambiente (`.env`), de forma idempotente. Endpoints de login vivem sob `/api/auth/**`; `/api/admin/**` virá nas próximas sub-fases, já protegido pela dependência criada aqui.

**Tech Stack:** FastAPI + SQLAlchemy 2.0 async + asyncpg + PostgreSQL 16; Alembic (template async); argon2-cffi; Starlette `SessionMiddleware` (+ itsdangerous); uv.

**Spec:** `docs/design-fase2-painel.md` (sub-fase 1 em §13; dados §6.3; status/migração §6.5; auth/segurança §9).

## Global Constraints

- Python com **uv**; nunca Yarn (CLAUDE.md regra 6).
- **Sem testes automatizados sem perguntar** (regra 9): este plano verifica por comando. Se o Rodrigo pedir pytest, os checks de verificação viram os primeiros testes.
- **Sem mocks/fallbacks/dados fictícios sem perguntar** (regra 10). O admin inicial vem de credenciais reais no `.env`, não é fixture.
- **Segredos só em `deploy/.env`** (chmod 600, fora do Git): `SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_SENHA`, `POSTGRES_PASSWORD`.
- **Preservar dados de produção** (volume `pgdata`): o baseline é aplicado por `alembic stamp`, **nunca recriando tabelas** (§6.5).
- **Não mudar o comportamento da vitrine pública** (regra 4/5): os endpoints `GET /api` do catálogo continuam idênticos; CORS segue só-GET para dev.
- **API nunca serializa `senha_hash`** nem segredos; `usuario` não tem endpoint público.
- Documentar funções e trechos criados em PT-BR (regra 7).
- Branch: `feature/painel-backend-base` a partir de `develop` (gitflow, regra 12).

## Review Focus

Entradas/condições que o design implica e que merecem verificação explícita (cada uma coberta na sua task):

- **Login com senha errada ou e-mail inexistente** → `401` genérico ("credenciais inválidas"), sem revelar qual dos dois falhou. (Task 4)
- **Acesso a rota protegida sem cookie de sessão** (ou usuário `ativo=false`) → `401`. (Task 4)
- **Cookie em dev (HTTP) vs prod (HTTPS):** `Secure` quebra o login em `http://localhost`; o flag precisa ser configurável por ambiente (`COOKIE_SECURE`). (Task 4)
- **Bootstrap do admin idempotente:** subir a app duas vezes não duplica o usuário nem reescreve a senha de um usuário que já existe. (Task 3)
- **`alembic upgrade` num banco que já tem as tabelas (produção):** não pode tentar recriá-las — exige o `stamp` do baseline antes. (Task 1 e Task 5)

---

### Task 1: Introduzir o Alembic e o baseline do schema atual

**Files:**
- Create: `backend/alembic.ini`, `backend/alembic/env.py`, `backend/alembic/script.py.mako`, `backend/alembic/versions/0001_baseline.py`
- Modify: `backend/pyproject.toml` (dep `alembic>=1.13`), `backend/app/main.py:18-26` (tirar `create_all` do `lifespan`), `backend/Dockerfile:18-19` (rodar `alembic upgrade head` antes do uvicorn)
- Verify: comando (banco Postgres descartável)

**Interfaces:**
- Produces: diretório Alembic configurado com `target_metadata = Base.metadata` lendo `config.database_url`; revisão `0001_baseline` que cria **todas as tabelas atuais** (`produto`, `ingrediente`, `produto_ingrediente`, `alergeno`, `produto_alergeno`). Tasks seguintes criam revisões filhas a partir de `head`.

- [ ] **Step 1: Adicionar a dependência** `alembic>=1.13` em `backend/pyproject.toml` e rodar `uv sync` em `backend/`.

- [ ] **Step 2: Inicializar o Alembic no template async** — `cd backend && uv run alembic init -t async alembic`. Gera `alembic.ini`, `alembic/env.py`, `alembic/script.py.mako`.

- [ ] **Step 3: Ligar o `env.py` ao projeto** — em `backend/alembic/env.py`: importar `from app.db import Base` e `import app.models` (para registrar os modelos), definir `target_metadata = Base.metadata`, e sobrescrever a URL com `config.database_url` (`from app.config import config`) em vez da lida de `alembic.ini`. Manter o runner assíncrono do template.

- [ ] **Step 4: Gerar o baseline** — com um Postgres **vazio** disponível, `uv run alembic revision --autogenerate -m "baseline"` e salvar como `versions/0001_baseline.py`. Conferir à mão que o `upgrade()` cria exatamente as 5 tabelas atuais e que o `downgrade()` as remove; nenhuma tabela nova aqui.

- [ ] **Step 5: Verificar em banco novo** — subir um Postgres descartável e aplicar:

```bash
docker run --rm -d --name cc-pg -e POSTGRES_PASSWORD=dev -e POSTGRES_USER=casa_cumari -e POSTGRES_DB=casa_cumari -p 5432:5432 postgres:16-alpine
cd backend && DATABASE_URL="postgresql+asyncpg://casa_cumari:dev@localhost:5432/casa_cumari" uv run alembic upgrade head
DATABASE_URL="postgresql+asyncpg://casa_cumari:dev@localhost:5432/casa_cumari" uv run alembic current
```
Esperado: `current` aponta para `0001_baseline (head)`; `\dt` mostra as 5 tabelas.

- [ ] **Step 6: Remover a criação de schema do arranque** — em `backend/app/main.py`, tirar o bloco `engine.begin() ... create_all` do `lifespan`. O schema passa a ser responsabilidade do Alembic. A semeadura (`semear`) continua chamável, ainda guardada por `config.seed_on_startup` (ver §6.5: vira `false` após o baseline). Documentar a mudança no docstring do `lifespan`.

- [ ] **Step 7: Rodar a migração no arranque do contêiner** — em `backend/Dockerfile`, trocar o `CMD` por um que rode `uv run alembic upgrade head` e **depois** suba o uvicorn (um script de entrada curto `docker-entrypoint.sh`, ou `CMD ["sh","-lc","uv run alembic upgrade head && uv run uvicorn app.main:app --host 0.0.0.0 --port 8000"]`). Garante que todo deploy aplica migrações pendentes.

- [ ] **Step 8: Verificar o arranque idempotente** — rodar `alembic upgrade head` de novo no mesmo banco: esperado "nada a fazer" (já em head), sem erro.

- [ ] **Step 9: Commit**

```bash
git add backend/alembic.ini backend/alembic backend/pyproject.toml backend/uv.lock backend/app/main.py backend/Dockerfile
git commit -m "feat(backend): introduz Alembic e baseline do schema atual"
```

---

### Task 2: Modelo e migração da tabela `usuario`

**Files:**
- Modify: `backend/app/models.py` (nova classe `Usuario`)
- Create: `backend/alembic/versions/0002_usuario.py`
- Verify: comando

**Interfaces:**
- Produces: ORM `Usuario` com colunas `id:int pk`, `nome:str(120)`, `email:str(180) unique index`, `senha_hash:str(255)`, `papel:str(16)` (`'jana'` | `'super_admin'`), `ativo:bool default True`. Tasks 3 e 4 consomem `Usuario`.

- [ ] **Step 1: Adicionar a classe `Usuario`** em `backend/app/models.py`, no mesmo estilo das demais (Mapped/mapped_column), com docstring explicando que é o login do painel e que `senha_hash` nunca sai em API. `email` guardado em minúsculas (normalização fica no auth, Task 4).

- [ ] **Step 2: Gerar a migração** — `uv run alembic revision --autogenerate -m "usuario"` → salvar como `versions/0002_usuario.py` (revisão filha de `0001`). Conferir que o `upgrade()` só cria `usuario` (e seu índice único de `email`), sem tocar nas outras tabelas.

- [ ] **Step 3: Verificar** — no Postgres descartável, `uv run alembic upgrade head` e conferir:

```bash
docker exec cc-pg psql -U casa_cumari -d casa_cumari -c "\d usuario"
```
Esperado: colunas acima presentes; `email` com índice único.

- [ ] **Step 4: Commit**

```bash
git add backend/app/models.py backend/alembic/versions/0002_usuario.py
git commit -m "feat(backend): tabela usuario para o login do painel"
```

---

### Task 3: Hash de senha (argon2) e bootstrap idempotente do admin

**Files:**
- Create: `backend/app/seguranca.py`
- Modify: `backend/app/config.py` (novos campos), `backend/app/main.py` (bootstrap no `lifespan`), `backend/pyproject.toml` (dep `argon2-cffi>=23`)
- Verify: comando

**Interfaces:**
- Produces:
  - `seguranca.gerar_hash(senha: str) -> str`
  - `seguranca.conferir_senha(hash_: str, senha: str) -> bool` (não levanta; retorna bool)
  - `config.secret_key: str`, `config.cookie_secure: bool = False`, `config.admin_email: str | None`, `config.admin_senha: str | None`, `config.admin_nome: str = "Administrador"`
  - `main.garantir_admin(sessao) -> None` (bootstrap idempotente), chamado no `lifespan`.

- [ ] **Step 1: Adicionar a dependência** `argon2-cffi>=23` ao `pyproject.toml`; `uv sync`.

- [ ] **Step 2: Implementar `backend/app/seguranca.py`** com um `PasswordHasher` de módulo (argon2). `gerar_hash` chama `ph.hash`; `conferir_senha` chama `ph.verify` dentro de `try/except (VerifyMismatchError, InvalidHash)` devolvendo `False`. Docstrings em PT-BR.

- [ ] **Step 3: Estender `config.py`** com os campos da Interface. `secret_key` sem default utilizável (string vazia → o bootstrap/arranque deve falhar claro se não vier do ambiente em produção; em dev pode ter um default óbvio tipo `"dev-inseguro"`). `cookie_secure=False` por padrão (dev HTTP).

- [ ] **Step 4: Implementar `garantir_admin`** em `main.py`: se `config.admin_email` e `config.admin_senha` estão definidos, procurar `Usuario` por esse e-mail (minúsculo); se **não existir**, criar com `papel="super_admin"`, `ativo=True`, `senha_hash=gerar_hash(admin_senha)`. Se **já existir, não faz nada** (não reescreve a senha). Chamar no `lifespan` após `upgrade`/seed. Documentar que trocar a senha depois é via painel (sub-fase posterior), não reeditando o `.env`.

- [ ] **Step 5: Verificar o bootstrap idempotente** — com o Postgres descartável migrado, subir a app uma vez com `ADMIN_EMAIL`/`ADMIN_SENHA`/`SECRET_KEY` no ambiente, derrubar, subir de novo, e conferir:

```bash
docker exec cc-pg psql -U casa_cumari -d casa_cumari -c "select count(*), max(papel) from usuario;"
```
Esperado: `count = 1` depois das duas subidas; `senha_hash` inalterado entre elas (conferir que o hash não muda — pode comparar `select senha_hash from usuario` antes/depois).

- [ ] **Step 6: Commit**

```bash
git add backend/app/seguranca.py backend/app/config.py backend/app/main.py backend/pyproject.toml backend/uv.lock
git commit -m "feat(backend): hash argon2 e bootstrap idempotente do admin"
```

---

### Task 4: Login por sessão em cookie + dependência de guarda

**Files:**
- Create: `backend/app/routers/auth.py`, `backend/app/dependencias.py`
- Modify: `backend/app/main.py` (`SessionMiddleware` + incluir o router), `backend/app/schemas.py` (schemas de login), `backend/pyproject.toml` (dep `itsdangerous>=2`)
- Verify: comando (`curl` contra a app rodando)

**Interfaces:**
- Consumes: `Usuario` (Task 2), `seguranca.conferir_senha` (Task 3), `config.secret_key`/`config.cookie_secure` (Task 3), `get_session` (`app/db.py`).
- Produces:
  - `schemas.LoginEntrada(email: str, senha: str)`, `schemas.UsuarioSaida(id:int, nome:str, email:str, papel:str)` — **sem** `senha_hash`.
  - `dependencias.usuario_atual(request, sessao) -> Usuario` — lê `request.session["usuario_id"]`; `401` se ausente, inexistente ou `ativo=false`. É a guarda que `/api/admin/**` usará nas próximas sub-fases.
  - Rotas em `auth.router` (prefix `/api/auth`): `POST /login`, `POST /logout`, `GET /eu`.

- [ ] **Step 1: Adicionar a dependência** `itsdangerous>=2` (requerida pelo `SessionMiddleware`); `uv sync`.

- [ ] **Step 2: Ligar o `SessionMiddleware`** em `main.py`: `app.add_middleware(SessionMiddleware, secret_key=config.secret_key, https_only=config.cookie_secure, same_site="lax")`. (Cookie já é HttpOnly por padrão.) Ordem: antes de incluir routers.

- [ ] **Step 3: Schemas de login** em `schemas.py`: `LoginEntrada` e `UsuarioSaida` conforme a Interface. `UsuarioSaida` nunca inclui `senha_hash`.

- [ ] **Step 4: Dependência `usuario_atual`** em `dependencias.py`: lê o id da sessão; carrega o `Usuario`; `raise HTTPException(401, "nao autenticado")` se faltar id, não achar, ou `ativo=false`. Docstring em PT-BR.

- [ ] **Step 5: Router de auth** em `routers/auth.py` (prefix `/api/auth`, tag `auth`):
  - `POST /login(dados: LoginEntrada, request, sessao)`: normaliza `email` para minúsculo; busca `Usuario`; se não achar **ou** `conferir_senha` falhar **ou** `ativo=false` → `401 "credenciais invalidas"` (mensagem única, sem distinguir os casos); em sucesso grava `request.session["usuario_id"] = usuario.id` e devolve `UsuarioSaida`.
  - `POST /logout(request)`: `request.session.clear()`; devolve `204`.
  - `GET /eu(usuario = Depends(usuario_atual))`: devolve `UsuarioSaida` do usuário logado.
  - Incluir `app.include_router(auth.router)` em `main.py`.

- [ ] **Step 6: Verificar os caminhos** — subir a app (Postgres descartável migrado + admin do `.env`) e exercitar:

```bash
# feliz: login, guarda o cookie, consulta /eu
curl -s -c cc.cookies -X POST localhost:8000/api/auth/login -H 'content-type: application/json' -d '{"email":"ADMIN","senha":"SENHA"}' -i
curl -s -b cc.cookies localhost:8000/api/auth/eu -i          # 200 + {id,nome,email,papel}, sem senha_hash
# triste: senha errada e sem cookie
curl -s -X POST localhost:8000/api/auth/login -H 'content-type: application/json' -d '{"email":"ADMIN","senha":"errada"}' -i   # 401 "credenciais invalidas"
curl -s localhost:8000/api/auth/eu -i                         # 401 "nao autenticado"
```
Esperado: 200/200/401/401; a resposta de `/eu` não traz `senha_hash`; a vitrine (`GET /api/produtos`) segue respondendo igual.

- [ ] **Step 7: Commit**

```bash
git add backend/app/routers/auth.py backend/app/dependencias.py backend/app/main.py backend/app/schemas.py backend/pyproject.toml backend/uv.lock
git commit -m "feat(backend): login por sessao em cookie e guarda de rota"
```

---

### Task 5: Variáveis de deploy e cutover de produção sem perder dados

> **Executar só após a confirmação (E) do §6.5** (que o banco de produção não tem dados curados a preservar além do seed) **e com `pg_dump` de backup antes.** Pode ser feito agora (deixa schema+auth no ar) ou junto do deploy do painel (sub-fase 2). Não roda em produção sem o "pode" do Rodrigo.

**Files:**
- Modify: `deploy/docker-compose.yml:30-33` (env do `backend`: `SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_SENHA`, `COOKIE_SECURE=true`; e, no go-live, `SEED_ON_STARTUP=false`)
- Modify (fora do Git): `deploy/.env` na VPS — acrescentar `SECRET_KEY`, `ADMIN_EMAIL`, `ADMIN_SENHA` (chmod 600)
- Doc: registrar o procedimento de cutover (abaixo) no `TODO.md` da feature

**Interfaces:**
- Consumes: imagem do backend com Alembic (Task 1) e bootstrap (Task 3).

- [ ] **Step 1: Declarar as variáveis** no `deploy/docker-compose.yml` (serviço `backend`), lendo do `.env`: `SECRET_KEY: ${SECRET_KEY:?}`, `ADMIN_EMAIL: ${ADMIN_EMAIL:?}`, `ADMIN_SENHA: ${ADMIN_SENHA:?}`, `COOKIE_SECURE: "true"`. Ainda **não** mudar `SEED_ON_STARTUP` (fica `true` até o baseline existir).

- [ ] **Step 2: Backup do banco de produção** (via `vps.sh`), antes de tocar em qualquer schema:

```bash
bash ~/.claude/skills/vps-hostinger/vps.sh 'cd /opt/casa-cumari && docker compose exec -T db pg_dump -U casa_cumari casa_cumari > backup-pre-alembic-$(date +%F).sql && ls -la backup-pre-alembic-*.sql'
```

- [ ] **Step 3: Carimbar o baseline no banco que já tem as tabelas** (o passo que evita recriar/colidir) — aplicar `alembic stamp 0001_baseline` dentro do contêiner do backend já com o código novo, **sem** `upgrade` ainda:

Procedimento (resumo; detalhar no TODO.md): subir a imagem nova do backend; `docker compose exec backend uv run alembic stamp 0001_baseline`; depois `docker compose exec backend uv run alembic upgrade head` (aplica só `0002_usuario`). Conferir `alembic current` = head.

- [ ] **Step 4: Desligar o seed e o modo demo no go-live** — só **depois** de o painel existir e a Jana ativar o primeiro conjunto real de produtos (sub-fase posterior): `SEED_ON_STARTUP=false` e `DEMO_MOSTRAR_TODOS=false`. Nesta sub-fase, apenas deixar documentado; não virar ainda.

- [ ] **Step 5: Verificar o cutover** — `alembic current` = head; `select count(*) from usuario` = 1 (admin); `GET /api/produtos` continua devolvendo o catálogo; `docker ps` mostra **todos os inquilinos `Up`** (nenhum outro tocado).

- [ ] **Step 6: Commit** (só o compose; o `.env` da VPS nunca entra no Git)

```bash
git add deploy/docker-compose.yml
git commit -m "chore(deploy): variaveis de sessao/admin e procedimento de cutover do Alembic"
```

---

## Notas de execução

- **Testes automatizados:** este plano não cria pytest (regra 9). O auth (login/sessão) é o candidato natural a um punhado de testes se o Rodrigo quiser — decidir no handoff.
- **TODO.md da feature:** criar `TODO.md` próprio ao abrir `feature/painel-backend-base` (regra 8 / design §13), em fases espelhando as Tasks acima.
- **O que fica a critério de quem constrói:** formato exato do `docker-entrypoint.sh`; se o Postgres de verificação local é o do compose ou um `docker run` descartável; nomes internos das revisões Alembic além do prefixo numérico.
