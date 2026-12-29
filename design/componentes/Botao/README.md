Botão de ação, em pílula, com 48px de altura.

## O que você fornece

- O texto: um verbo e o objeto ("Pedir pelo WhatsApp", "Salvar preço").
- A variante: `cc-botao--principal`, `cc-botao--secundario` ou `cc-botao--quieto`.
- Opcional: um ícone Lucide antes do texto, `cc-botao--largo` para ocupar a largura, `cc-botao--redondo` para o botão só de ícone.

## Quando usar

- **Principal** (`cumari`): a única ação que fecha a tarefa da tela. Uma por tela.
- **Secundário** (contorno em `tinta`): o caminho alternativo ao lado ou abaixo da principal.
- **Quieto** (texto sublinhado em `cumari-escuro`): desfazer, limpar, ver mais.

## Faça e não faça

- No celular, a ação principal vai em `cc-botao--largo`, no fim da tela ou na barra de pedido.
- Botão redondo sempre com `aria-label` que diz o que soma ou tira.
- Não desabilite o botão: deixe tocar e diga o que falta.
- Não use `cumari` em dois botões da mesma tela. Os botões redondos de somar dos cards são a exceção: cada card tem o seu.
