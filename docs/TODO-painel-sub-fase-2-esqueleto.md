# TODO — Painel sub-fase 2 (esqueleto)

App de painel separado (`painel/`, React+Vite PWA, desktop) que a Jana abre, faz login e vê a casca. Plano: `docs/plano-subfase2-painel-esqueleto.md`. Execução por subagentes (SDD).

## Fase 1 — código/config (CONCLUÍDA)

- [x] **Task 1** — scaffold `painel/` + Design System + casca desktop (`db2bdc7`).
- [x] **Task 2** — login por sessão (e-mail+senha), guarda de rota, logout, catch-all (`49c784c`).
- [x] **Task 3** — `Dockerfile` + `nginx.conf` (espelha vitrine) + `navigateFallbackDenylist` `/api` no PWA (`fa373b1`).
- [x] **Task 4** — serviço `painel` no `deploy/docker-compose.yml` (rede `casacumari_net`) (`135a68e`).
- [x] Revisão da branch inteira (opus) + onda de correção (`9ac035b`) — 0 Critical/Important.

## Fase 2 — deploy (EM ANDAMENTO)

- [ ] **Task 5** — deploy na VPS:
  - [ ] merge `feature/painel-esqueleto` → `develop` + push
  - [ ] VPS `/opt/casa-cumari`: `git checkout develop`
  - [ ] DNS A `painel.casacumari.etherealnexusinstitute.com` → 189.12.120.88 (Cloudflare, cinza)
  - [ ] `docker compose up -d --build painel`
  - [ ] vhost no Caddy + `caddy validate` + `caddy reload` (sem downtime)
  - [ ] verificar: SPA carrega, `/api/auth/eu` 401 sem cookie, login real com super_admin, logout; todos os inquilinos `Up`
  - [ ] atualizar memória/Obsidian

## Pendências parqueadas (para a sub-fase que trouxer `/api/admin/*`)

- [ ] **401 central → logout:** `ProvedorSessao` registra callback em `lib/api.ts` p/ `setUsuario(null)` quando uma chamada autenticada receber 401. O login fica de fora (ali 401 = credencial recusada). Hoje inalcançável (única chamada pós-login é o logout idempotente).
- [ ] **Estado "sem conexão":** falha não-401 de `GET /api/auth/eu` (rede/5xx) hoje parece "deslogada"; guardar o erro no contexto e mostrar "Não foi possível conectar" com retry.

## Notas

- Login do painel = **e-mail + senha** (tabela `usuario`, sub-fase 1). Telefone+senha é outra feature (contas de cliente na vitrine, `docs/design-contas-cliente.md`).
- Runtime do login só é verificável no deploy (localhost→backend remoto é cross-origin; cookie `Secure`).
- Sem testes automatizados (regra 9): verificação por `pnpm build` + runtime no deploy.
