Barra presa ao rodapé que resume o pedido e leva ao envio pelo WhatsApp.

## O que você fornece

- A contagem de itens e o total em reais.
- O botão principal ("Pedir"), que abre a revisão do pedido.

## Quando usar

Na vitrine, sempre que houver pelo menos um item no pedido. Fica acima da NavInferior e some quando o pedido zera.

## Faça e não faça

- É a única ação em `cumari` da tela de catálogo, fora os botões redondos de somar.
- O resumo usa `aria-live="polite"` para o leitor de tela anunciar o novo total.
- Deixe no fim da lista um respiro da altura da barra, para ela não cobrir o último card.
- Não ponha cupom, frete nem observações aqui; isso é da tela de revisão.
