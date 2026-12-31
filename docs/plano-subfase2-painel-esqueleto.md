# Esqueleto do painel (sub-fase 2) — Plano de implementação

> **Para quem executa:** SUB-SKILL recomendada: `superpowers:subagent-driven-development` ou `superpowers:executing-plans`, task a task. Os passos usam checkbox (`- [ ]`).

**Goal:** Um app de painel **separado** (`painel/`, React+Vite PWA, desktop-first) que a Jana abre, **faz login** (contra a auth já no ar da sub-fase 1) e vê uma **casca** com o Design System — implantado na VPS em `painel.casacumari.etherealnexusinstitute.com`. Sem gestão de produtos/pedidos ainda (sub-fases seguintes).

**Architecture:** Terceiro app no mesmo repo, irmão de `backend/` e `frontend/`. Mesma-origem com `/api` via nginx próprio (proxy pro `backend`), então a sessão em cookie da sub-fase 1 funciona sem CORS. Novo contêiner na **rede dedicada `casacumari_net`**, atrás do Caddy do LAPOMED, como os outros inquilinos.

**Tech Stack:** React 18 + Vite 5 + react-router-dom 6 + lucide-react + vite-plugin-pwa; pnpm (fixado por `packageManager`); nginx:alpine (template com `BACKEND_HOST/PORT`); Docker Compose; Caddy; DNS Cloudflare.

**Spec:** `docs/design-fase2-painel.md` (§6.2 deploy, §9 auth, §10 design, §13 item 2) + `docs/design-contas-cliente.md` (contexto; **não** faz parte desta sub-fase).

## Global Constraints

- **Separado de verdade:** `painel/` tem build e bundle próprios; não entra no bundle da vitrine.
- **Design System é a fonte da verdade:** só tokens de `design/` (copiar `tokens.css` + `componentes.css` para `painel/src/design/`, como o front faz); **toque ≥ 48px, texto ≥ 12px, campo 16px; sinal sempre palavra + ícone**; nenhuma cor/espaço/raio fora dos tokens. Layout é desktop (grade mais larga), mas dentro dos tokens.
- **Node com pnpm/Vite, nunca Yarn.** pnpm fixado em `packageManager`; `pnpm.onlyBuiltDependencies: ["esbuild"]` (senão o Docker quebra com `ERR_PNPM_IGNORED_BUILDS`).
- **Mesma-origem:** o painel chama caminhos `/api` relativos; o nginx do painel faz proxy pro `backend`. **Não** mexer no CORS do backend (segue só-GET pra dev).
- **Auth:** reusa `POST /api/auth/login` (e-mail+senha → cookie), `POST /api/auth/logout` (204), `GET /api/auth/eu` (200 `{id,nome,email,papel}` ou 401) — já no ar. A API nunca devolve `senha_hash`.
- **VPS multi-inquilino:** só adicionar 1 contêiner na `casacumari_net`; `expose: "80"` (nunca `ports`); Caddy recarregado **sem downtime** (`caddy reload`), truque do A **cinza** na Cloudflare pro cert. **Nenhum outro inquilino pode ser tocado** — conferir `docker ps` no fim.
- **Gitflow:** `feature/painel-esqueleto` a partir de `develop`; `main` só de `develop`.
- **Sem testes automatizados sem pedir (regra 9):** este plano usa **verificação por comando** (`pnpm build`, `tsc`, checagem de runtime no deploy), não TDD. Se criar teste de apoio, apagar depois.
- **Documentar em PT-BR** (regra 7). **Sem mocks/dados fictícios** (regra 10).
- **Marca num lugar só (RNF-05):** o painel tem seu componente `Marca` e sua pasta de ícones do PWA, para a troca futura do logotipo tocar poucos arquivos. Nome composto em Fraunces; **não desenhar símbolo**.

## Review Focus

- **Rota protegida sem sessão** → sempre manda pro login, **sem piscar** conteúdo protegido antes (checar `/api/auth/eu` antes de renderizar a casca). Teste na casca inicial (Task 2).
- **Sessão expirada / 401 no meio do uso** → volta ao login com aviso, não tela branca nem erro cru. Teste no cliente de API (Task 2).
- **Cookie não "gruda"** se `COOKIE_SECURE` e HTTPS não baterem → em produção é HTTPS (Caddy), então ok; documentar que login local contra backend remoto não funciona (cross-origin/Secure). Verificação real no deploy (Task 5).
- **Deploy derruba a vitrine ou outro inquilino** → `caddy reload` (não restart), `up -d` só do serviço `painel`; conferir todos `Up` (Task 5).
- **Vazamento entre apps** → uma sessão de painel não pode abrir nada da vitrine e vice-versa; como são hosts/cookies distintos, conferir que o painel não serve conteúdo da vitrine (Task 3/5).

---

### Task 1: Scaffold do `painel/` + Design System + casca desktop

**Files:**
- Create: `painel/package.json`, `painel/vite.config.ts`, `painel/tsconfig.json`, `painel/index.html`, `painel/.gitignore`, `painel/.dockerignore`
- Create: `painel/src/main.tsx`, `painel/src/App.tsx`, `painel/src/app.css`
- Create: `painel/src/design/tokens.css`, `painel/src/design/componentes.css` (cópia de `design/`, como em `frontend/src/design/`)
- Create: `painel/src/componentes/Marca.tsx` (espelha `frontend/src/componentes/Marca.tsx`), `painel/public/icons/icon-192.png`, `painel/public/icons/icon-512.png`
- Create: `painel/src/componentes/Casca.tsx` (layout desktop: topo com `Marca` + área do usuário; lateral com a navegação; `main` roteado)

**Interfaces:**
- Produz: `App` com `react-router-dom` (`BrowserRouter` no `main.tsx`, igual ao front); a `Casca` recebe `children`/`<Outlet/>` e desenha topbar + sidebar.
- Consome: só CSS do Design System (`tokens.css`, `componentes.css`).

- [ ] **Passo 1:** `package.json` espelhando o do front (React 18, react-router-dom 6, lucide-react, vite-plugin-pwa; `packageManager: pnpm@10.12.4`; `pnpm.onlyBuiltDependencies: ["esbuild"]`; scripts `dev`/`build`/`preview`). `name: "casa-cumari-painel"`.
- [ ] **Passo 2:** `vite.config.ts` como o do front, com `server.proxy` `/api` → `http://localhost:8000` e `VitePWA` com manifesto próprio (`name: "Casa Cumari — Painel"`, `display: standalone`, `theme_color`/`background_color` dos tokens, ícones de `public/icons`). Sem `runtimeCaching` de catálogo (o painel é online).
- [ ] **Passo 3:** copiar `design/tokens.css` e `design/componentes.css` para `painel/src/design/`; `main.tsx` importa `tokens.css` → `componentes.css` → `app.css`, nessa ordem, dentro de `BrowserRouter`.
- [ ] **Passo 4:** `Casca.tsx` + `app.css`: layout desktop com **sidebar** (itens das próximas sub-fases como **desabilitados/"em breve"**: Pedidos, Produtos, Combos), **topbar** com `Marca` e um espaço para usuário/logout (preenchido na Task 2), e `main` com `<Outlet/>`. Só tokens; alvos ≥ 48px.
- [ ] **Passo 5 (verificação):** `cd painel && pnpm install && pnpm build` → **sucesso** (TypeScript + Vite). `pnpm dev` abre a casca sem erro no console. (Sem backend ainda; só a casca.)
- [ ] **Passo 6 (commit):** `git add painel/ && git commit -m "feat(painel): scaffold do app e casca desktop com Design System"`

### Task 2: Autenticação (cliente de API + sessão + login + logout)

**Files:**
- Create: `painel/src/lib/api.ts` (fetch same-origin), `painel/src/lib/auth.tsx` (contexto de sessão)
- Create: `painel/src/paginas/Login.tsx`, `painel/src/componentes/RotaProtegida.tsx`
- Modify: `painel/src/App.tsx` (rotas: `/login` pública; resto protegido pela `Casca`), `painel/src/componentes/Casca.tsx` (mostra nome do usuário + botão sair)

**Interfaces:**
- Consome: `POST /api/auth/login {email, senha}` → `{id,nome,email,papel}`; `POST /api/auth/logout` → 204; `GET /api/auth/eu` → 200 `{id,nome,email,papel}` | 401.
- Produz: `useAuth()` → `{ usuario, carregando, entrar(email,senha), sair() }`. `RotaProtegida` consulta `/api/auth/eu` ao montar; enquanto carrega mostra um estado neutro; 401 → `<Navigate to="/login"/>` (sem piscar conteúdo).

- [ ] **Passo 1:** `api.ts`: `postJson`/`getJson` para `/api/...` com `credentials: "same-origin"` e tratamento de 401 (lança erro tipado que o chamador traduz em "voltar ao login"). Documentar por que same-origin basta.
- [ ] **Passo 2:** `auth.tsx`: contexto que no mount chama `GET /api/auth/eu`; `entrar()` faz o `POST /login` e atualiza o estado; `sair()` faz `POST /logout` e limpa. Mensagem de erro de login **genérica** (sem revelar o que falhou), espelhando o 401 do backend.
- [ ] **Passo 3:** `Login.tsx`: formulário e-mail+senha com componentes do Design System (campo 16px, botão ≥48px, erro com palavra+ícone). Ao entrar, vai pra `/`.
- [ ] **Passo 4:** `RotaProtegida.tsx` + `App.tsx`: `/login` fora da casca; todas as outras rotas dentro de `RotaProtegida`→`Casca` (por ora só um placeholder "Bem-vinda" no `/`). `Casca` ganha nome do usuário (de `useAuth`) e botão **Sair**.
- [ ] **Passo 5 (verificação):** `pnpm build` passa. Verificação de runtime do login fica para o deploy (Task 5) — **anotar no commit** que localhost contra backend remoto é cross-origin e o cookie `Secure` não gruda; alternativa opcional de dev: subir o backend local (quando houver Docker) e apontar o proxy pra ele.
- [ ] **Passo 6 (commit):** `git commit -m "feat(painel): login por sessao, guarda de rota e logout"`

### Task 3: Empacotamento (Dockerfile + nginx)

**Files:**
- Create: `painel/Dockerfile` (espelha `frontend/Dockerfile`: node:22-alpine + pnpm build → nginx:alpine servindo `dist`)
- Create: `painel/nginx.conf` (espelha `frontend/nginx.conf`: serve SPA + `location /api/` → `proxy_pass http://${BACKEND_HOST}:${BACKEND_PORT}`, template em `/etc/nginx/templates/default.conf.template`)

**Interfaces:**
- Consome: variáveis `BACKEND_HOST`/`BACKEND_PORT` (vêm do compose, Task 4).
- Produz: imagem que serve a SPA do painel e repassa `/api` ao backend.

- [ ] **Passo 1:** `Dockerfile` idêntico ao do front, trocando só contexto/descrição (COPY `package.json pnpm-lock.yaml`; `pnpm install --frozen-lockfile`; `pnpm build`; `nginx.conf` → template; `dist` → html; `EXPOSE 80`).
- [ ] **Passo 2:** `nginx.conf` igual ao do front (proxy `/api/` + SPA fallback `try_files ... /index.html`).
- [ ] **Passo 3 (verificação):** quando houver Docker, `docker build painel/` passa e `nginx -t` no contêiner valida; sem Docker local, conferência por leitura + validação no deploy (Task 5). `pnpm build` gera `dist/` (já coberto na Task 1).
- [ ] **Passo 4 (commit):** `git commit -m "chore(painel): Dockerfile e nginx (SPA + proxy /api)"`

### Task 4: Serviço `painel` no compose

**Files:**
- Modify: `deploy/docker-compose.yml` (novo serviço `painel`)

**Interfaces:**
- Consome: a rede dedicada `casacumari_net` (default), o serviço `backend` (alias na rede).
- Produz: contêiner `casacumari-painel` servindo em `:80` (só `expose`, sem publicar porta).

- [ ] **Passo 1:** adicionar o serviço `painel` espelhando o `casacumari` (front): `build: context: ../painel`, `container_name: casacumari-painel`, `restart: unless-stopped`, `environment: BACKEND_HOST: backend`, `BACKEND_PORT: "8000"`, `expose: ["80"]`, `depends_on: [backend]`. Fica na mesma rede default (`casacumari_net`).
- [ ] **Passo 2 (verificação):** `docker compose -f deploy/docker-compose.yml config` valida o YAML e resolve as variáveis (com o `deploy/.env` presente). Não sobe nada ainda.
- [ ] **Passo 3 (commit):** `git commit -m "chore(deploy): servico painel no compose (casacumari_net)"`

### Task 5: Deploy na VPS (Caddy + DNS + subir + verificar) — STOP: toca produção

**Files:** nenhum no repo além do que já foi commitado; muda infra na VPS (Caddyfile do LAPOMED, DNS Cloudflare, contêineres).

- [ ] **Passo 1:** merge `feature/painel-esqueleto` → `develop` e push; na VPS, `cd /opt/casa-cumari && git fetch && git checkout -B develop origin/develop`.
- [ ] **Passo 2 (DNS):** criar A `painel.casacumari.etherealnexusinstitute.com` → `189.12.120.88` na Cloudflare (ENI THINKTANK), **cinza/DNS-only** primeiro.
- [ ] **Passo 3 (subir):** `cd /opt/casa-cumari/deploy && docker compose up -d --build painel`. Confere `docker compose ps` (`casacumari-painel` Up) e logs.
- [ ] **Passo 4 (Caddy):** backup do Caddyfile; adicionar vhost `painel.casacumari.etherealnexusinstitute.com { reverse_proxy painel:80 }`; **conectar o Caddy à rede** se preciso (`docker network connect casacumari_net lapomed-caddy-1` — provavelmente já está, pois já serve a vitrine); `docker exec lapomed-caddy-1 caddy validate` + `caddy reload` (sem downtime). Esperar o cert.
- [ ] **Passo 5 (verificar):** por HTTPS em `painel.casacumari...`: a SPA carrega; `GET /api/auth/eu` sem cookie → 401; **login real** com o super_admin (lendo a senha do `deploy/.env` **no servidor**, como na sub-fase 1) → entra e a casca mostra o nome; **logout** volta ao login. A **vitrine** (`casacumari...`) e **todos os inquilinos** seguem `Up`.
- [ ] **Passo 6:** atualizar `docs/TODO-...` da sub-fase 2 e as notas de memória/Obsidian.

---

## Auto-revisão (feita ao escrever)

- **Cobertura da spec:** §6.2 (deploy contêiner+Caddy) → Tasks 3–5; §9 (auth cookie mesma-origem) → Task 2; §10 (design desktop, tokens) → Tasks 1–2; §13 item 2 (app painel/ login, layout, deploy) → todas. ✅
- **Fora de escopo (confirmado):** gestão de produtos/pedidos/combos, contas de cliente, pedido real — **não** entram aqui.
- **Consistência:** nomes de serviço (`painel`), rede (`casacumari_net`), alias do backend (`backend`), endpoints (`/api/auth/*`) batem com o que está no ar.
- **Review Focus:** cada item tem onde ser exercido (guarda de rota, 401, cookie/HTTPS, deploy sem downtime, isolamento).
- **Proporção:** o plano descreve interfaces e passos verificáveis, sem reproduzir corpo de componente (o Design System e o front já dão o padrão).

## Decisões em aberto para o Rodrigo

- **Método de execução:** por subagentes (um por task + revisor) ou inline (eu faço, revisão independente no fim), como na sub-fase 1.
- **Nada bloqueia** começar; o deploy (Task 5) é o único passo que toca produção e será confirmado na hora.
