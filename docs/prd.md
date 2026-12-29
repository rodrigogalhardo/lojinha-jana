# PRD — Casa Cumari

Requisitos por fase. RF é requisito funcional; RNF é não funcional.

## Fase 1 — Vitrine instalável

| ID | Requisito |
| --- | --- |
| RF-01 | O cliente vê só produtos com `ativo = true`. Produto oculto não aparece, nem acinzentado. |
| RF-02 | O catálogo lista produtos em duas colunas, com foto (ou "Sem foto"), nome, embalagem, selos e preço. |
| RF-03 | O cliente filtra por linha, ardência, conservação e ocasião. Filtros se combinam. |
| RF-04 | A página do produto mostra nome, embalagem, ardência, conservação, descrição de uso, ingredientes sem quantidades e alérgenos. |
| RF-05 | Produto de geladeira mostra o selo Geladeira no card e a frase "Manter na geladeira" na página. |
| RF-06 | Ardência usa a escala fixa de cinco níveis. Produto sem pimenta não mostra selo. |
| RF-07 | A aba Combos lista combos ativos com nome, itens, ardência de cada item e preço próprio. |
| RF-08 | O app é instalável no Android e no iPhone e abre em tela cheia. |
| RF-09 | O catálogo já visto abre sem internet; o envio de pedido avisa que precisa de conexão. |
| RF-10 | Validade só aparece em produto com `prazo_validado = true`. |

## Fase 2 — Painel

| ID | Requisito |
| --- | --- |
| RF-20 | Só a Jana entra no painel, com login. |
| RF-21 | Ela vê a biblioteca inteira e liga ou desliga cada produto com um toque. |
| RF-22 | Ela cadastra produto novo do zero, em qualquer categoria, inclusive fora das conservas. |
| RF-23 | Ela revisa ingredientes, alérgenos, ardência do lote, conservação e validade antes de ativar. Produto com `revisado_por_ela = false` avisa isso ao ativar. |
| RF-24 | Folha de custo por produto: insumos, embalagem, mão de obra, operacionais (%) e perdas (%), com tamanho do lote. O app calcula o custo por unidade. |
| RF-25 | Preço sugerido = custo por unidade × markup. O markup parte da faixa do tipo de produto e do canal, e ela pode trocar. |
| RF-26 | O app avisa quando o preço digitado fica abaixo do custo. Não bloqueia. |
| RF-27 | Montador de combo: ela escolhe os produtos, informa o custo da embalagem, e o app sugere o preço. |
| RF-28 | Ela envia e troca a foto do produto pelo celular. |

## Fase 3 — Vendas

| ID | Requisito |
| --- | --- |
| RF-40 | O cliente soma e tira itens; a barra de pedido mostra quantidade e total. |
| RF-41 | A revisão do pedido lista itens, avisa se há refrigerado e pede nome e telefone. |
| RF-42 | O pedido é enviado como mensagem pronta para o WhatsApp dela. |
| RF-43 | O painel registra pedido, cliente e status (novo, orçamento enviado, pago, entregue). |
| RF-44 | Encomenda acima de um valor definido por ela pede sinal de 50%. |
| RF-45 | Ela vê o que cada cliente já comprou e pode avisar sobre novo lote. |
| RF-46 | O painel mostra as datas do ano e o que trabalhar em cada uma. |

## Requisitos não funcionais

| ID | Requisito |
| --- | --- |
| RNF-01 | Mobile first: layout pensado em 360 a 430px de largura. Em telas maiores, o conteúdo fica centralizado. |
| RNF-02 | Só cores, espaços e raios dos tokens em `design/`. |
| RNF-03 | Contraste de texto de 4,5:1 ou mais; alvo de toque de 48px; foco visível. |
| RNF-04 | A API nunca devolve campo de receita. O banco não guarda quantidades nem preparo. |
| RNF-05 | Marca e ícones do PWA isolados para a troca do logotipo. |
| RNF-06 | Textos em português do Brasil; preço no formato `R$ 38,00`. |
| RNF-07 | Dados pessoais do cliente (nome, telefone) só o necessário para o pedido, conforme a LGPD. |
