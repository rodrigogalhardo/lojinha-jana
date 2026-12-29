Campo de texto com rótulo acima e ajuda ou erro abaixo.

## O que você fornece

- O rótulo (`cc-campo__rotulo`), sempre visível. O placeholder não substitui o rótulo.
- O `input`, `select` ou `textarea` com a classe `cc-campo__controle`.
- Opcional: uma linha de ajuda (`cc-campo__ajuda`).
- No erro: `cc-campo--erro` no contêiner, `aria-invalid="true"` no controle e a frase em `cc-campo__erro`, ligada por `aria-describedby`.

## Quando usar

Dados do cliente no pedido e todos os números do painel (custo, markup, preço, lote).

## Faça e não faça

- Use `inputmode="decimal"` em valores em reais e `type="tel"` em telefone, para abrir o teclado certo.
- A frase de erro diz o que está errado e o número que resolve, como "Abaixo do custo do vidro (R$ 12,69)".
- Erro tem borda mais grossa, ícone e frase. Nunca só a cor.
- Não reduza o texto do campo abaixo de 16px: o iPhone dá zoom.
