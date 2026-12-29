Casa Cumari vende conservas, pimentas, molhos e geleias artesanais em vidro pequeno. O app tem duas faces: a **vitrine**, onde o cliente vê o catálogo e os combos e manda o pedido, e o **painel**, onde a dona ativa produtos, monta combos e define preços. Tudo é desenhado primeiro para o celular.

## A regra que vem antes de todas

O app mostra o **produto**, nunca a **receita**.

| Pode aparecer | Nunca aparece |
| --- | --- |
| Nome, linha e tamanho do vidro | Quantidade de qualquer ingrediente |
| Ardência e conservação | Modo de preparo, tempos e temperaturas |
| Lista de ingredientes sem quantidades | Rendimento do lote |
| Alérgenos | Dicas de produção |
| Ocasião (tábua de frios, churrasco, presente) | |

Não invente validade. O prazo aparece só quando a dona preencheu aquele produto.

## Voz

- Fale com o cliente por **você**, em frases curtas e diretas: "Combina com queijos e churrasco."
- Venda a ocasião, não o vidro: tábua de frios, churrasco, presente.
- Maiúscula só na primeira palavra e em nomes próprios: "Geleia de pimenta com abacaxi", "Kit Churrasco".
- Preço sempre à mostra, no formato `R$ 38,00`.
- Sem emoji e sem ponto de exclamação.
- Refrigerado é dito com todas as letras: "Manter na geladeira".

## Cor

- A tela inteira é `papel`. Cards, campos e barras ficam em `papel-alto`. Áreas rebaixadas usam `papel-fundo`.
- Texto em `tinta`; texto de apoio em `tinta-suave`. Os dois leem sobre os três papéis.
- `cumari` é a cor da marca e marca **uma** ação principal por tela. Texto sobre ela é `sobre-cumari`.
- `folha` significa despensa, ligado e confirmado. `geladeira` significa refrigerado. Os dois vêm sempre com ícone e palavra.
- `mel` marca combo e presente, sempre com texto em `tinta`.
- `linha` é só enfeite. Borda que delimita um controle usa `linha-forte`.

## Ardência

A casa usa sempre os mesmos cinco níveis, na mesma ordem, com a mesma palavra:

| Nível | Palavra | Fundo | Texto |
| --- | --- | --- | --- |
| 1 | Suave | `ardencia-1` | `sobre-ardencia-clara` |
| 2 | Média | `ardencia-2` | `sobre-ardencia-clara` |
| 3 | Ardida | `ardencia-3` | `sobre-ardencia-clara` |
| 4 | Muito ardida | `ardencia-4` | `sobre-ardencia-escura` |
| 5 | Só para corajosos | `ardencia-5` | `sobre-ardencia-escura` |

O nível nunca é só cor: o selo traz a palavra e os pontos preenchidos. A escala escurece a cada nível, então continua legível para quem não distingue vermelho de laranja. Produto sem pimenta não leva selo de ardência.

## Tipografia

- Fraunces (`display`) para o que tem nome: título de tela, nome de produto, preço. Peso 500.
- DM Sans (`texto`) para o resto. Peso 400 no corpo, 500 em botões, rótulos e selos.
- As duas vêm do Google Fonts; não há arquivo de fonte no sistema.
- Nada abaixo de 12px (`rotulo`). Corpo em 16px (`corpo`) para o campo não dar zoom no iPhone.
- Preço com algarismos alinhados e tabulares.

## Espaço e forma

- Margem lateral de toda tela: `espaco-4`. Entre seções: `espaco-5`.
- O catálogo é uma grade de duas colunas com calha `espaco-3`.
- Tudo que se toca tem no mínimo `toque` (48px) de altura.
- Cards em `raio-g`, campos em `raio-m`, botões, chips e selos em `raio-pilula`.
- Profundidade se faz com fio e mudança de papel. O sistema não tem sombra.
- Foco: anel de 2px em `foco`, afastado 2px do controle.

## Movimento

Só transições curtas de estado (120ms) em botões e no interruptor. Nada se move sozinho. Com "reduzir movimento" ligado, as transições somem.

## Ícones

Lucide, traço 1,75, 20px (14px dentro de selos). Nos previews ele carrega de `lucide@0.400.0`. Ícone nunca vai sozinho quando carrega significado: aba, selo e etiqueta têm sempre a palavra ao lado. Botão só com ícone leva `aria-label`.

## Fotos

O sistema ainda não tem fotos nem logotipo. O nome é composto em Fraunces; não desenhe um símbolo. Sem foto, o espaço do card fica em `papel-fundo` com o texto "Sem foto". Quando houver fotos: quadradas, produto em contexto (na tábua, na torrada, ao lado da carne), fundo claro e quente.

## Preços nos exemplos

Os valores que aparecem nos previews são ilustrativos. O preço real sai da conta de custo e markup feita no painel.
