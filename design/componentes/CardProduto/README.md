Card de um produto na grade de duas colunas do catálogo.

## O que você fornece

- A foto quadrada (`img.cc-produto__foto`) ou, sem foto, o bloco com o texto "Sem foto".
- O nome do produto e o tamanho do vidro ("Pote 200 ml", "Garrafa 150 ml").
- O SeloArdencia, quando há pimenta, e o SeloConservacao, sempre.
- O preço no formato `R$ 38,00`.
- O botão redondo de somar, com `aria-label` "Somar <nome> ao pedido".

## Quando usar

Na vitrine, dentro de `cc-grade`. O card inteiro leva à página do produto; o botão redondo soma direto ao pedido.

## Faça e não faça

- O nome ocupa até três linhas; não corte com reticências, porque o sabor costuma estar no fim.
- Mantenha a ordem: foto, nome, tamanho, selos, preço.
- Não ponha ingredientes, rendimento nem nada do preparo no card. Ingredientes (sem quantidades) e alérgenos ficam na página do produto.
- Produto oculto no painel não aparece na vitrine, nem acinzentado.
