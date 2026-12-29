Chip de filtro do catálogo, que liga e desliga ao toque.

## O que você fornece

- Uma fila `cc-chips` com `role="group"` e um `aria-label` que diz o que ela filtra.
- Um `button.cc-chip` por opção, com `aria-pressed` verdadeiro ou falso.
- O texto de cada chip: uma ou duas palavras.

## Quando usar

No topo do catálogo, para filtrar por linha (Conservas, Pimentas, Molhos, Geleias), por ocasião (Tábua de frios, Churrasco, Presente), por ardência e por conservação.

## Faça e não faça

- Uma fila por tipo de filtro. A fila rola para o lado; não quebre em duas linhas.
- O selecionado inverte para `tinta` com texto `sobre-tinta`: a diferença é de claro e escuro.
- O chip mostra 36px, mas a área de toque chega a 48px. Deixe pelo menos `espaco-3` entre duas filas.
- Não use chip para navegar entre telas; para isso existe a NavInferior.
