# Design — Painel separado + pedido real (Fase 2 + início da Fase 3)

- **Data:** 2026-12-31
- **Status:** **APROVADO** pelo Rodrigo em 2026-12-31, com as recomendações da §11. Próximo passo: plano de implementação da sub-fase 1.
- **Autor:** sessão de brainstorming com o Rodrigo
- **Relacionados:** `docs/prd.md` (RF-20..RF-28, RF-40..RF-46), `docs/arquitetura.md`, `docs/regras-de-negocio.md`, `CLAUDE.md`

---

## 1. Intenção e o porquê

A Jana precisa **tocar a loja no dia a dia** sem depender de ninguém: manter os produtos (ligar/desligar, cadastrar, revisar, precificar, montar combos), **ver os pedidos que chegam**, **dar baixa** conforme avança, e **falar com o cliente**. Hoje nada disso existe de forma utilizável:

- O painel é um *placeholder* dentro da PWA (`frontend/src/paginas/Painel.tsx`).
- O backend é **catálogo somente-leitura** (CORS só `GET`); não há modelo de pedido, de usuário/login, nem de custo/preço/combo persistidos.
- A vitrine **não registra pedido**: o carrinho é client-side e o "Enviar pelo WhatsApp" está desligado de propósito (estava marcado como Fase 3).

O Rodrigo decidiu que o painel **não deve morar dentro da vitrine**: tem que ser **separado e voltado para desktop**, podendo instalar como app. E que o pedido passe a ser **real** — gravado no sistema — para que "ver e dar baixa" faça sentido.

**Sucesso para a Jana:** ela abre o painel no computador, vê a fila de pedidos novos, toca um pedido, muda o status conforme prepara/entrega, aperta um botão para falar com o cliente no WhatsApp, e consegue cadastrar/ativar/precificar produtos — tudo sem mexer em código e sem ver a vitrine do cliente.

## 2. Escopo

### Metas (o que este trabalho entrega)
- **App de painel separado** (web, desktop-first, instalável como PWA), com **login** só da Jana (e do Rodrigo como super-admin).
- **Manutenção de produtos** (PRD Fase 2): ativar/ocultar, cadastrar do zero em qualquer categoria, revisar ingredientes/alérgenos/ardência/conservação/validade, folha de custo em cinco partes, preço sugerido por markup, montador de combo, upload/troca de foto.
- **Pedido real** (parte da PRD Fase 3): a vitrine passa a **gravar** o pedido no backend; o cliente preenche tudo no app (contato + entrega/retirada + endereço), e o pedido fica registrado.
- **Gestão de pedidos no painel**: fila de pedidos, detalhe, **dar baixa** (mudar status), botão de **contato manual via WhatsApp**.
- **Confirmação ao cliente via WhatsApp**, em duas fases (ver §7).

### Não-metas (fica para depois, fora desta entrega)
- **Pagamento online / Pix / sinal de 50%** (RF-44, `regras-de-negocio.md` §Pedido). O status "pago" é **registrado à mão** pela Jana; não coletamos pagamento.
- **Histórico por cliente e aviso de novo lote** (RF-45).
- **Calendário sazonal no painel** (RF-46).
- **Envio automático de verdade pela Evolution API** (Fase B, ver §7) — planejado e isolado, mas construído depois.
- Mexer na vitrine além do necessário para **enviar o pedido** (não redesenhamos o catálogo).

### Anti-metas (o que tornaria isto um fracasso mesmo "funcionando")
- Painel embutido/escondido dentro da vitrine (o Rodrigo recusou).
- Painel fora do Design System Casa Cumari (cara de ferramenta genérica).
- API pública expondo `custo` ou `markup` (viola RNF e `CLAUDE.md`).
- Derrubar ou misturar com os outros inquilinos da VPS.
- Guardar receita (quantidades, preparo, tempos) em qualquer lugar.

## 3. Decisões já tomadas com o Rodrigo (brainstorming)

1. **Pedido real na vitrine**: o cliente fecha o pedido e ele é gravado no sistema; o painel lista e dá baixa.
2. **Captura completa no app**: o cliente preenche tudo (contato, retirada/entrega e **endereço quando for entrega**), para ficar registrado.
3. **WhatsApp em tudo**: aviso à Jana quando entra um pedido, e botão no painel para falar com o cliente.
4. **Confirmação em duas fases**: agora a mensagem **pré-escrita** por link `wa.me` (a Jana envia do número dela); **automática comercial** como fase seguinte.
5. **Painel = app web separado, desktop-first, instalável (PWA)**, mesmo Design System, mesmo backend.
6. **Login só da Jana** (+ Rodrigo super-admin). **Preço no pedido é opcional** por enquanto (sem pagamento, o total é confirmado no WhatsApp).

> Observação de estrutura (regra 3): o `CLAUDE.md` e o `arquitetura.md` descrevem o painel como uma "face" do mesmo app. Torná-lo um app separado é uma **mudança consciente de estrutura**, registrada e justificada aqui (§5), e só avança com aprovação.

## 4. Restrições (do projeto)

- **Produto, nunca receita.** Nada de quantidade de ingrediente, preparo, tempos, rendimento. A folha de custo guarda **valores totais do lote** (insumos como um total em R$), nunca o detalhe por ingrediente (`arquitetura.md`, `data/README.md`).
- **API pública sem `custo`/`markup`** (RNF-04). Esses campos só existem no painel autenticado.
- **Design System** é fonte da verdade: só tokens de `design/`; toque ≥ 48px; texto ≥ 12px; campos 16px; sinal sempre palavra + ícone.
- **Stack**: React + Vite (pnpm), FastAPI (uv), PostgreSQL. Gitflow (`feature/<nome>` a partir de `develop`). Sem Yarn. Sem testes sem pedir. Sem mocks/fallbacks/dados fictícios sem pedir.
- **VPS multi-inquilino**: Casa Cumari já roda na rede dedicada `casacumari_net`, atrás do Caddy do LAPOMED. Nada pode tocar os outros inquilinos.
- **LGPD** (RNF-07): do cliente, só nome, telefone e endereço de entrega — o necessário para o pedido.

## 5. Abordagens consideradas (forma do painel)

Três caminhos reais foram colocados; o Rodrigo escolheu o **1**.

| # | Abordagem | Prós | Contras |
| --- | --- | --- | --- |
| **1 (escolhida)** | **App web separado** (React+Vite PWA), desktop-first, subdomínio próprio, mesmo backend | Reaproveita toda a infra da VPS (mais um contêiner atrás do Caddy, como os 6 inquilinos); mesmo Design System e ferramentas da vitrine; instalável como app no desktop; mais barato e rápido de entregar | Não é binário nativo; "instalar" é via PWA |
| 2 | Admin gerado no backend (FastAPI + templates / SQLAdmin) | Menos código para um CRUD interno | Fora do Design System; cara de ferramenta genérica; UX pobre para "dar baixa" e "falar com o cliente" |
| 3 | App desktop nativo (Tauri/Electron) | Executável instalável de verdade | Peso de build e distribuição por SO; sem ganho real para um painel de rede, uma usuária, sem offline |

**Por que a 1:** entrega exatamente o pedido (separado, desktop, instalável) pelo caminho mais consistente com o que já roda, reusando design e deploy. A 2 sacrifica o design que o projeto preza; a 3 cobra custo de app nativo que este painel não aproveita (os dados vivem no servidor; não há necessidade de offline).

## 6. Arquitetura

### 6.1 Forma e estrutura de pastas (proposta — precisa de aprovação, `arquitetura.md` diz "proponha e espere o sim")

Terceiro app no **mesmo repositório**, irmão de `backend/` e `frontend/`:

```
backend/     FastAPI + Postgres (estendido: auth, pedidos, produtos-admin, custo, preço, combo)
frontend/    vitrine PWA (ganha só o envio real do pedido)
painel/      NOVO — app React+Vite PWA, desktop-first, consome o mesmo backend
deploy/      docker-compose.yml (ganha o serviço do painel)
```

O `painel/` reaproveita `design/tokens.css` e `design/componentes.css` e os componentes existentes onde fizer sentido, mas é **build e bundle próprios** (não entra no bundle da vitrine). É assim que fica genuinamente separado.

### 6.2 Deploy na VPS (mesmo padrão dos inquilinos)

- Novo serviço `painel` no `deploy/docker-compose.yml`: nginx servindo a SPA do painel **e fazendo proxy de `/api` para o `backend`** (mesma-origem, igual à vitrine), `expose: "80"`, **dentro da mesma rede dedicada `casacumari_net`**. **Não** publica porta.
- Novo *vhost* no Caddyfile do LAPOMED: `painel.casacumari.etherealnexusinstitute.com` → `reverse_proxy painel:80`, recarregado **sem downtime** (`caddy reload`), com o truque do A cinza na Cloudflare para emitir o cert. Padrão idêntico ao já documentado na skill `vps-hostinger`.
- **Isolamento preservado:** só adiciona um contêiner na rede que já é do Casa Cumari; nenhum outro inquilino é tocado. Conferir `docker ps` no fim (todos `Up`).

### 6.3 Modelo de dados (migrações Alembic entram agora)

O `config.py` já previa "migrações Alembic antes da Fase 2". Introduzimos **Alembic** (hoje as tabelas nascem no startup pelo seed) e adicionamos, alinhado ao modelo proposto em `arquitetura.md`:

- **`usuario`** (novo): id, nome, email, senha_hash, papel (`jana` | `super_admin`), ativo. Para o login do painel.
- **`custo_produto`**: produto_id, insumos, embalagem, mao_de_obra, pct_operacionais, pct_perdas, tamanho_lote. (Valores **totais do lote**; o app calcula o custo unitário — `regras-de-negocio.md`.)
- **`preco`**: produto_id, canal (`atacado`|`varejo`|`presente`|`premium`), markup, valor. (Hoje `produto.preco` é um único campo nullable; migrar para preço por canal, mantendo compatibilidade com a vitrine, que lê um preço de exibição.)
- **`combo`** e **`combo_item`**: nome, custo_embalagem, markup, valor, ativo; itens com produto_id e quantidade de unidades.
- **`cliente`**: id, nome, telefone. (Mínimo LGPD.)
- **`pedido`**: id, cliente_id, status, criado_em, entrega_tipo (`retirada`|`entrega`), endereco (nulo em retirada), observacao, total_estimado (nulo enquanto sem preço).
- **`pedido_item`**: pedido_id, produto_id, quantidade, preco_unit_snapshot (nulo se produto sem preço).
- **`categoria`** (decidido): lista **gerenciável e editável no painel**, semeada com as quatro linhas atuais (Conservas, Conservas de pimenta, Molhos, Geleias). A Jana cadastra novas categorias para produtos fora das conservas (RF-22); a lista concreta de novas categorias vem dela depois (TODO Fase 0). Migrar `produto.linha` texto → `categoria_id` fica a critério de quem constrói (§12), sem mudar o comportamento da vitrine.

Regras mantidas: `produto_ingrediente` e `pedido_item`/`combo_item` guardam **unidades**, nunca medida de receita; `custo_produto.insumos` é total em R$, sem detalhe por ingrediente.

### 6.4 Status do pedido (alinhado ao projeto)

O PRD (RF-43) e `regras-de-negocio.md` já definem o conjunto canônico: **`novo` → `orçamento enviado` → `pago` → `entregue`**. Adoto esse conjunto (em vez do "em preparo/concluído" que citei no brainstorming) + **`cancelado`**. "Dar baixa" = avançar o status. "Pago" é marcado à mão (sem pagamento online nesta entrega).

### 6.5 Migração sem perder dados e saída do modo demo

Hoje as tabelas nascem no arranque (`create_all`) e o deploy roda com `SEED_ON_STARTUP=true` e `DEMO_MOSTRAR_TODOS=true` (modo demonstração: a vitrine mostra todos os produtos, mesmo inativos). Plano da sub-fase 1:

- O baseline do Alembic é gerado **sobre o schema que já existe** em produção; as migrações **preservam** os dados do volume `pgdata` — nenhuma tabela é recriada.
- `SEED_ON_STARTUP` passa a `false` depois do baseline (o `produtos.json` deixa de reescrever a cada arranque; vira carga idempotente só quando pedido).
- `DEMO_MOSTRAR_TODOS` vira `false` no go-live do painel, **depois** que a Jana ativar o primeiro conjunto real de produtos — aí a vitrine passa a mostrar só `ativo=true` (RF-01).
- **A confirmar antes de rodar a migração:** que o banco de produção ainda é o seed reproduzível (nada que a Jana já tenha ativado/precificado/combinado precise sobreviver). Pelo que sabemos, sim — o painel ainda não existe —, mas confirmo com o Rodrigo e checo o banco (consulta de leitura via `vps.sh`) antes de qualquer migração.

## 7. Fluxo do pedido e WhatsApp em duas fases

### Fluxo
1. Cliente monta o pedido na vitrine, escolhe **retirada ou entrega** (endereço se entrega), informa **nome e telefone**, e toca **Enviar**.
2. A vitrine faz `POST /api/pedidos` → grava `cliente` + `pedido` (`novo`) + `pedido_item`.
3. No mesmo gesto, abre o **WhatsApp da Jana** (`wa.me`) com o resumo pronto — ela recebe o aviso na hora.
4. No **painel**, a Jana vê a fila, abre o pedido, **dá baixa** mudando o status, e pode **"falar com o cliente"** (abre o `wa.me` do cliente com mensagem pronta).

> **Pedido sem preço:** se os itens ainda não têm preço definido, o cliente **mesmo assim consegue enviar**; a barra e a revisão do pedido mostram **"A combinar"** no lugar do total, e `pedido.total_estimado` / `pedido_item.preco_unit_snapshot` ficam nulos. A Jana fecha o valor no WhatsApp.

### WhatsApp — o seam de notificação
Uma única porta no backend, `notificar(pedido, evento) -> acao`:
- **Fase A (agora):** devolve um **link `wa.me`** com texto pronto (comercial). Quem dispara é uma pessoa (cliente→Jana no envio; Jana→cliente no painel). **Grátis, sem burocracia.**
- **Fase B (depois):** a mesma porta passa a chamar uma **Evolution API self-hosted na própria VPS** (instância dedicada, decisão §11.4) para **enviar sozinha** a confirmação de entrega (automática, comercial). Sem API paga da Meta, sem aprovação de template da Meta, sem depender de serviço externo. O resto do sistema não muda.

Isolar "como a mensagem sai" atrás dessa porta é o que permite trocar `wa.me` por Evolution sem reescrever o fluxo de pedidos.

**Viabilidade do Evolution na VPS (checada em 2026-12-31 por leitura via `vps.sh`):** cabe com folga. A máquina tem ~6,0 GiB de RAM disponíveis (uso atual ~1,8 GiB) e 81 GB de disco livres; os 7 inquilinos atuais são leves. O Evolution v2 sobe como novo inquilino — contêineres `evolution-api` (Node/Baileys, ~300–500 MiB), `evolution-redis` (~15–30 MiB) e um Postgres dedicado (~40–70 MiB), ~**400–600 MiB** no total — no mesmo padrão dos outros: rede dedicada, `expose` da porta interna (8080), vhost no Caddy do LAPOMED com cert automático. **Ressalvas:** (a) usa WhatsApp **não-oficial** (Baileys/WhatsApp Web), adequado a volume transacional baixo — risco de bloqueio se virar disparo em massa; (b) a conexão exige **escanear um QR code** com o número escolhido — passo manual do Rodrigo/Jana, não automatizável. **Instalação só com o "pode instalar" do Rodrigo** (regra 2 + skill `vps-hostinger`: deploy só quando pedido).

## 8. API (mudanças no backend)

- **Mesma-origem em produção:** tanto a vitrine quanto o painel chamam `/api` pelo próprio nginx (proxy para o `backend`), então **não há escrita cross-origin** e o CORS continua só para desenvolvimento. O painel ganha seu nginx com proxy `/api`, igual à vitrine.
- **Público (vitrine, sem login):**
  - `POST /api/pedidos` — cria pedido; aceita pedido **mesmo sem preço** (total "A combinar"). **É uma escrita pública** → validação forte + limite de taxa básico (anti-abuso). (Ver §9.)
- **Painel (autenticado):**
  - `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/eu`.
  - `GET/PATCH /api/admin/produtos`, `POST /api/admin/produtos` (cadastrar), toggle `ativo`.
  - `GET/PUT /api/admin/produtos/{id}/custo`, `.../preco`, revisão (ingredientes/alérgenos/ardência/conservação/validade).
  - `GET/POST/PATCH /api/admin/combos`.
  - `POST /api/admin/produtos/{id}/foto` (upload).
  - `GET /api/admin/pedidos`, `GET /api/admin/pedidos/{id}`, `PATCH /api/admin/pedidos/{id}` (status), `GET .../contato-whatsapp` (monta o `wa.me`).
- A API pública **nunca** serializa `custo_produto` nem `markup`.

## 9. Autenticação e segurança

- **Login da Jana** (e Rodrigo super-admin): senha com hash forte (argon2/bcrypt) e sessão por **cookie `HttpOnly`/`Secure`/`SameSite=Lax`** — viável porque o painel é mesma-origem com `/api` via seu próprio nginx (§6.2), sem necessidade de JWT cross-origin. O **método de entrada** (e-mail+senha vs link mágico) é a decisão §11.1.
- Endpoints `/api/admin/**` exigem sessão; os papéis diferenciam Jana × super-admin onde fizer sentido.
- **Único ponto de escrita sem login é `POST /api/pedidos`** (o cliente não tem conta). Mitigações: validação de payload, limite de tamanho, limite de taxa por IP, honeypot simples no formulário. Sem CAPTCHA nesta entrega.
- Segredos (senha do admin, credenciais da Evolution na Fase B) só em `deploy/.env` (chmod 600, fora do Git), como já se faz nos outros inquilinos.

## 10. Design (painel desktop-first)

- Mesmo Design System: tokens e componentes de `design/`. Como o painel é **desktop**, a grade é mais larga (listas, tabela de pedidos, formulários em duas colunas), mas **sem criar cor/espaço/raio fora dos tokens** e mantendo 48px de alvo, 16px de campo, sinal com palavra + ícone.
- Telas: Login · Fila de pedidos · Detalhe do pedido (com status e botão WhatsApp) · Lista de produtos (toggle ativo) · Edição de produto (revisão + foto) · Folha de custo e preço · Montador de combo.
- Marca e ícones do PWA do painel reutilizam o componente de marca único (RNF-05), para a troca do logotipo tocar poucos arquivos.

## 11. Decisões confirmadas pelo Rodrigo (2026-12-31)

Aprovadas com as recomendações. Ficam registradas aqui:

1. **Login do painel:** ✅ **e-mail + senha** (simples, sem depender de envio de e-mail).
2. **Fotos enviadas pelo painel:** ✅ **volume em disco no servidor**, servido em `/fotos` (é o que a vitrine já usa).
3. **Subdomínio do painel:** ✅ **`painel.casacumari.etherealnexusinstitute.com`**.
4. **Fase B automática = Evolution API self-hosted na própria VPS** (refinamento do Rodrigo em 2026-12-31: em vez de reaproveitar uma instância externa, instalar uma **instância dedicada no servidor**, para ter um provedor de WhatsApp próprio sem depender de nada). **Viabilidade confirmada** — ver §7 e §13. Continua **adiada** para depois desta entrega (não bloqueia as sub-fases 1–6).

> Ainda a confirmar no começo da sub-fase que as usa (não bloqueiam as sub-fases iniciais): **(E)** confirmar que o banco de produção não tem dados curados a preservar e quando virar `DEMO_MOSTRAR_TODOS` (§6.5); **(F)** o **número de WhatsApp da Jana** para montar o `wa.me` do aviso (valor de ambiente, necessário na sub-fase 3).

## 12. O que fica a critério de quem constrói

- Migrar `produto.linha` (texto) → `categoria_id` agora ou manter `linha` e introduzir `categoria` sem quebrar a vitrine — decisão de implementação, sem mudar comportamento do cliente.
- Como a vitrine deriva o "preço de exibição" a partir de `preco` por canal (provável: canal `varejo`).
- Biblioteca de formulários/validação no painel e no backend (Pydantic já está no backend).
- Formato exato do texto comercial das mensagens `wa.me` (a Jana pode ajustar depois).
- Detalhes finos de colunas/índices das novas tabelas.

**Decisões assumidas após a revisão do design (minhas, já no corpo do documento):**

- **Sessão = cookie mesma-origem** (painel com nginx proxy `/api`), não JWT cross-origin (§6.2, §9).
- **Pedido sem preço:** o cliente pode enviar; total aparece como "A combinar" (§7).
- **Categorias gerenciáveis** no painel, semeadas com as quatro linhas atuais (§6.3).

## 13. Ordem de construção proposta (sub-fases, cada uma com seu próprio `TODO.md`)

Entregue em pedaços que já funcionam, não tudo de uma vez:

1. **Base do backend:** Alembic + tabelas novas + auth (login da Jana). Sem UI ainda.
2. **Esqueleto do painel:** app `painel/` React+Vite PWA, login, layout desktop com Design System; deploy do contêiner + vhost no Caddy.
3. **Pedido real:** `POST /api/pedidos` + a vitrine passando a enviar de verdade + `wa.me` para a Jana.
4. **Gestão de pedidos no painel:** fila, detalhe, dar baixa (status), botão "falar com o cliente" (`wa.me`).
5. **Manutenção de produtos:** ativar/cadastrar/revisar + upload de foto.
6. **Custo, preço e combos:** folha de custo, markup, montador de combo.
7. **(Fase B, depois)** Instalar o **Evolution API self-hosted** como novo inquilino da VPS (contêineres + vhost no Caddy + conexão por QR code) e ligá-lo ao seam de notificação para a confirmação automática. Pode ser feito como infra à parte, a qualquer momento após o "pode instalar" do Rodrigo, independente das sub-fases do painel.

Cada sub-fase vira um `feature/<nome>` a partir de `develop`, com seu `TODO.md` em fases, e só começa após a anterior estar de pé.

---

## Aprovação

✅ **Aprovado pelo Rodrigo em 2026-12-31**, com as recomendações da §11 e o refinamento de que o Evolution API da Fase B será **self-hosted na própria VPS** (viabilidade confirmada). Próximo passo: **plano de implementação** da sub-fase 1 (base do backend: Alembic + tabelas + login), via skill de escrita de planos — ainda não o código.
