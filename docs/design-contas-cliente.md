# Design — Contas de cliente na vitrine (adendo à Fase 2)

- **Data:** 2026-12-31
- **Status:** **APROVADO** (Rodrigo, 2026-12-31), com o sequenciamento da §9.
- **Relacionados:** `docs/design-fase2-painel.md` (este adendo **altera** §2, §6.3, §7, §9 de lá), `docs/prd.md`, `CLAUDE.md`.

---

## 1. O quê e por quê

Hoje a vitrine tem uma aba **"Painel"** (`frontend/src/componentes/NavInferior.tsx` → `/painel`, placeholder `paginas/Painel.tsx`) que não serve mais: o painel da Jana virou **app separado** (`painel.casacumari...`, sub-fase 1 já no ar). Essa aba sai.

No lugar entra a **área do cliente**: o cliente da lojinha passa a ter **conta**, para **editar os dados dele**, **ver as últimas compras**, **ver as compras pendentes** e **acompanhar o carrinho**. Decisão do Rodrigo em 2026-12-31.

**Por que isso muda o design aprovado:** o design da Fase 2 dizia explicitamente "**o cliente nunca loga**" e tratava o pedido como gesto único anônimo (`POST /api/pedidos` público). O Rodrigo decidiu o contrário: **o cliente cria conta e o login é obrigatório para pedir**. Este documento registra e justifica essa virada.

## 2. Decisões do Rodrigo (2026-12-31)

1. **Cliente tem conta** na vitrine (antes: nunca logava).
2. **Login = telefone + senha.** Sem e-mail e sem SMS (nada a enviar). Consequência assumida: **não há reset de senha self-service** por ora (ver §7, risco aceito).
3. **Login é obrigatório para fazer um pedido.** Não há mais checkout anônimo. Consequência assumida: mais atrito no primeiro pedido, em troca de histórico sempre completo e dados sempre salvos.

## 3. Metas / Não-metas / Anti-metas

### Metas
- Cadastro e login de cliente por **telefone + senha**.
- Aba **"Conta"** na vitrine (ícone de usuário) no lugar da aba "Painel" removida.
- Área da conta: **perfil** (editar nome e endereço salvo), **minhas compras** (últimas + pendentes, com status), **carrinho** (o que já existe, agora acessível pela aba).
- Pedido passa a ser **autenticado**: só cliente logado finaliza; o pedido fica ligado à conta dele.

### Não-metas (ficam para depois)
- Reset de senha self-service (depende de um canal de envio — e-mail ou WhatsApp OTP da Fase B). Por ora, reset é manual pelo super_admin no painel (ver §7).
- Carrinho sincronizado no servidor entre aparelhos (continua client-side/`localStorage`; a aba só o exibe).
- Vários endereços por cliente (um endereço padrão salvo basta; o pedido sempre tira um retrato do endereço no momento).
- Login social, e-mail, SMS, 2FA.
- Trocar o telefone (que é o identificador de login) pela própria tela de perfil — fluxo sensível, adiado.

### Anti-metas
- Expor dados de um cliente para outro (enumeração de pedidos/telefones).
- Guardar do cliente mais do que o necessário (LGPD RNF-07: nome, telefone, endereço de entrega).
- Misturar a sessão do cliente com a sessão do painel (um não pode virar o outro).

## 4. Restrições herdadas

Design System (tokens de `design/`, toque ≥48px, campo 16px, sinal = palavra+ícone), React+Vite/pnpm, FastAPI/uv, Postgres, Alembic, gitflow, sem testes/mocks sem pedir, VPS multi-inquilino intocada, **API pública nunca serializa `senha_hash`/`custo`/`markup`**.

## 5. Arquitetura

### 5.1 Autenticação do cliente (reaproveita a base da sub-fase 1)

- **Reusa** `app/seguranca.py` (argon2 `gerar_hash`/`conferir_senha`) e o `SessionMiddleware` já instalados para o painel.
- **Princípios separados:** o painel usa `sessão['usuario_id']` (tabela `usuario`, papéis jana/super_admin); o cliente usa `sessão['cliente_id']` (tabela `cliente`). São **cookies de domínios diferentes** (vitrine em `casacumari...`, painel em `painel.casacumari...`), logo não se cruzam. Guardas distintas:
  - `usuario_atual` (já existe) protege `/api/admin/**`.
  - **`cliente_atual`** (nova) protege `/api/conta/**` e `POST /api/pedidos`. Uma sessão de cliente **não** abre nada de admin (e vice-versa): cada guarda só lê a sua chave de sessão.
- **Telefone** é o identificador único: normalizado para dígitos (DDD + número; `55` prefixado quando montar `wa.me`). Índice único em `cliente.telefone`.
- Mensagem de erro de login **genérica** (não revela se o telefone existe), igual ao painel.

### 5.2 Modelo de dados (migração Alembic nova)

- **`cliente`** (estende o que o design da Fase 2 já previa — id, nome, telefone):
  - `id`, `nome`, `telefone` (único, indexado, dígitos), `senha_hash`, `ativo` (bool, default true), `criado_em`.
  - `endereco_padrao` (texto, nullable) — conveniência para agilizar o checkout; editável no perfil.
- **`pedido`** (quando nascer, na sub-fase do pedido real): `cliente_id` **obrigatório** (não mais nulo), `status`, `criado_em`, `entrega_tipo`, `endereco` (retrato no momento, nullable em retirada), `observacao`, `total_estimado` (nullable).
- Migração só adiciona a tabela `cliente` (e, na sub-fase do pedido, `pedido`/`pedido_item`); não toca o catálogo nem a `usuario`.

### 5.3 API

- **Público (sem login):**
  - `POST /api/conta/cadastro` — cria cliente (nome, telefone, senha). **Escrita pública** → validação forte + limite de taxa por IP + honeypot (anti-abuso move-se do pedido para o cadastro).
  - `POST /api/conta/login`, `POST /api/conta/logout`.
- **Cliente logado (`cliente_atual`):**
  - `GET /api/conta/eu` — dados do cliente (sem `senha_hash`).
  - `PATCH /api/conta/eu` — editar nome / endereço padrão.
  - `GET /api/conta/pedidos` — **minhas compras** (lista os pedidos do próprio cliente, com status; "pendentes" = status ≠ entregue/cancelado).
  - `GET /api/conta/pedidos/{id}` — detalhe de um pedido **do próprio cliente** (checa `cliente_id`, senão 404/403 — sem enumeração).
  - `POST /api/pedidos` passa a **exigir `cliente_atual`** (deixa de ser anônimo).
- A API **nunca** devolve `senha_hash`. `UsuarioSaida` (painel) e a saída de cliente são schemas distintos, ambos sem o hash.

### 5.4 Vitrine (front)

- `NavInferior.tsx`: a aba **"Painel"** (ícone `NotebookPen` → `/painel`) é **substituída** pela aba **"Conta"** (ícone de usuário → `/conta`). Rota `/painel` e `paginas/Painel.tsx` removidas.
- Novas telas: **Login/Cadastro**, **Conta** (resumo), **Perfil** (editar), **Minhas compras** (lista + detalhe com status), e o **Carrinho** acessível pela aba.
- **Checkout exige login:** ao finalizar, se não estiver logado, a vitrine leva para login/cadastro e volta ao checkout. Tudo com o Design System (toque ≥48px, campo 16px, sinal com palavra+ícone).
- Carrinho segue em `localStorage`; a aba Conta apenas o exibe/retoma.

## 6. Abordagens consideradas (forma do acesso)

Decididas com o Rodrigo nesta sessão:

| Decisão | Opções | Escolha | Porquê |
| --- | --- | --- | --- |
| Identidade | sem login (no aparelho) · **conta com login** | **conta com login** | Rodrigo quer "editar meus dados / minhas compras" de verdade, entre aparelhos. |
| Credencial | **telefone+senha** · e-mail+senha · OTP WhatsApp | **telefone+senha** | Sem depender de enviar e-mail/SMS; OTP dependeria do Evolution (Fase B, não instalado). |
| Pedir | visitante+conta opcional · **login obrigatório** | **login obrigatório** | Rodrigo priorizou histórico/dados sempre completos sobre atrito. |

## 7. Riscos e decisões assumidas

- **Reset de senha:** telefone+senha sem canal de envio = **sem reset self-service** agora. Mitigação interina: o **super_admin redefine a senha do cliente pelo painel** (uma telinha simples na sub-fase de manutenção). Quando o WhatsApp automático (Evolution, Fase B) existir, dá para oferecer reset por código no WhatsApp. **Risco aceito pelo Rodrigo.**
- **Atrito no primeiro pedido:** login obrigatório pode derrubar conversão de quem só quer encomendar rápido. **Risco aceito pelo Rodrigo.** Mitiga-se com cadastro curto (nome + telefone + senha) e o checkout retomando de onde parou.
- **Anti-abuso:** como qualquer um pode cadastrar, o `POST /api/conta/cadastro` ganha validação + limite de taxa + honeypot (sem CAPTCHA nesta entrega).
- **Privacidade:** `GET /api/conta/pedidos/{id}` sempre filtra por `cliente_id` da sessão — um cliente nunca vê pedido de outro.

## 8. Impacto no design aprovado da Fase 2 (o que este adendo substitui)

- **§2 (não-meta "Histórico por cliente"):** parcialmente **reativada** — o cliente vê o próprio histórico. (Aviso de novo lote e marketing seguem adiados.)
- **§7 / §9 ("cliente nunca loga", "único ponto de escrita sem login é `POST /api/pedidos`"):** **substituídos** — o cliente loga; `POST /api/pedidos` passa a ser autenticado; a escrita pública agora é o **cadastro**.
- **§6.3 (`cliente` id/nome/telefone):** estendido com `senha_hash`, `ativo`, `endereco_padrao`.
- O resto da Fase 2 (painel da Jana, custo/preço/combo, WhatsApp em 2 fases) **não muda**.

## 9. Sequenciamento proposto (precisa do seu aval)

A parte de **"minhas compras" depende do modelo de `pedido`**, que é a sub-fase do **pedido real**. Então proponho:

1. **Sub-fase 2 — Esqueleto do painel da Jana** (o que você pediu para planejar): segue **independente** disto, como próxima. Não é afetada por contas de cliente.
2. **Sub-fase 3 — Contas de cliente + Pedido real (juntas):** como login virou obrigatório para pedir, as duas coisas estão acopladas e entram no mesmo pacote: cadastro/login do cliente, aba Conta (perfil + carrinho), `POST /api/pedidos` autenticado, modelo de `pedido`, e "minhas compras".
3. Sub-fases 4–6 (gestão de pedidos no painel, manutenção de produtos, custo/preço/combos) seguem como no design da Fase 2. A telinha de "redefinir senha do cliente" entra na de manutenção.

**Alternativa**, se você quiser a conta antes do pedido: fazer **cadastro/login + perfil** já na sub-fase 2 (sem "minhas compras"), e deixar "minhas compras" para quando o pedido real existir. Diz qual prefere.

## 10. O que fica a critério de quem constrói

- Normalização exata do telefone (máscara no front, dígitos no banco).
- Biblioteca de formulário/validação no front.
- Se o carrinho vira server-side algum dia (hoje: não, YAGNI).
- Colunas/índices finos da tabela `cliente`.

---

## Aprovação

✅ **Aprovado pelo Rodrigo em 2026-12-31**, com o sequenciamento da §9: o esqueleto do painel da Jana segue como **próxima** sub-fase (independente disto); **contas de cliente + pedido real** entram **juntos** na sub-fase 3. Próximo passo: plano de implementação do esqueleto do painel.
