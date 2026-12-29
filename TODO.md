# TODO — Casa Cumari

Cada fase só começa depois de aprovada pelo Rodrigo. Cada feature ganha o seu `TODO.md` próprio quando começar.

## Fase 0 — Design System e passagem

- [x] Marca Casa Cumari, tokens, dez componentes mobile
- [x] Repositório com `main`, `develop` e pacote de passagem
- [x] Biblioteca de 200 produtos em `data/produtos.json`
- [ ] Jana lista os produtos que não são conserva
- [ ] Conferir o nome no INPI e o @ no Instagram
- [ ] Logotipo e fotos

## Fase 1 — Vitrine instalável

### 1.1 Decisões (antes de escrever código)

- [ ] Fechar os pontos em aberto de `docs/arquitetura.md`
- [ ] Aprovar a estrutura de pastas

### 1.2 Esqueleto

- [ ] Front React + Vite com `design/tokens.css` e `design/componentes.css`
- [ ] PWA: manifesto, ícones provisórios, service worker, instalação no celular
- [ ] API FastAPI com uv e conexão ao PostgreSQL
- [ ] Migrações do modelo de dados

### 1.3 Catálogo

- [ ] Carga de `data/produtos.json` no banco
- [ ] Lista em duas colunas com CardProduto
- [ ] Filtros por linha, ardência, conservação e ocasião (ChipFiltro)
- [ ] Página do produto: ingredientes sem quantidades, alérgenos, conservação
- [ ] Aba Combos com CardCombo

### 1.4 Publicação

- [ ] Deploy na Hostinger
- [ ] Teste de instalação em Android e iPhone

## Fase 2 — Painel

- [ ] Login dela
- [ ] Ativar e ocultar produtos; cadastrar produto novo
- [ ] Revisão de ingredientes, alérgenos, ardência do lote e validade
- [ ] Folha de custo em cinco partes
- [ ] Preço sugerido por markup
- [ ] Montador de combo
- [ ] Upload de fotos

## Fase 3 — Vendas

- [ ] Pedido (BarraPedido) e envio pelo WhatsApp
- [ ] Pix e sinal de 50% em encomenda grande
- [ ] Histórico por cliente e aviso de novo lote
- [ ] Calendário de datas
