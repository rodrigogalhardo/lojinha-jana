# Regras de negócio

Resumo das regras de preço e venda que o painel aplica. Os percentuais e multiplicadores são pontos de partida: a Jana pode trocar qualquer um.

## Custo por unidade

```
subtotal       = insumos + embalagem + mão de obra
custo do lote  = subtotal + subtotal × % operacionais + subtotal × % perdas
custo unitário = custo do lote ÷ unidades do lote
```

| Parcela | O que entra | Ponto de partida |
| --- | --- | --- |
| Insumos | Tudo que vai dentro do produto, pelo peso aproveitado | valor do lote |
| Embalagem | Pote ou garrafa, tampa, rótulo, lacre | valor do lote |
| Mão de obra | Horas do lote × valor da hora dela | valor do lote |
| Operacionais | Gás, energia, água, limpeza, desgaste | 15% (20% para molhos e geleias) |
| Perdas | Quebra, descarte, unidade não vendida | 5% |

- O custo vale para o tamanho de lote informado. Mudou o lote, refaz a conta.
- Refrigerado é precificado com o lote que ela produz de verdade, não com um lote grande teórico.

## Markup

Preço sugerido = custo unitário × markup.

| Canal | Markup |
| --- | --- |
| Atacado | 1,6 |
| Varejo | 2,0 |
| Presente | 2,5 |
| Linha premium | 3,0 |

| Tipo de produto | Faixa |
| --- | --- |
| Molho | 1,8 a 2,2 |
| Conserva de pimenta | 2,0 a 2,5 |
| Geleia | 2,5 a 3,5 |
| Pó, sal e tempero | 2,5 a 3,0 |
| Combo | 2,5 a 3,0 |

A ponta baixa da faixa é atacado; a alta é varejo e presente. Produtos fora dessas categorias não têm faixa sugerida: ela informa o markup.

## Combos

- O combo é um produto próprio, com preço próprio. Não é "leve 3, pague menos".
- Custo do combo = soma do custo unitário dos itens + embalagem do combo (caixa, palha, laço, cartão).
- Preço sugerido = custo do combo × 2,5.
- Tamanho padrão: três produtos, com variedade de sabor, textura ou ardência.
- Combos de partida: Churrasco, Tábua de Frios, Pimentas (suave, média, forte), Natal, Hambúrguer.

## Avisos do painel

- Preço abaixo do custo unitário: avisa, não bloqueia.
- Ativar produto sem revisão dela: avisa.
- Depois de vender um lote, mostrar o ganho por hora: (faturamento − custo do lote) ÷ horas trabalhadas.

## Pedido e pagamento

- O pedido sai pelo WhatsApp.
- Encomenda grande: 50% na confirmação, 50% na entrega.
- Status do pedido: novo, orçamento enviado, pago, entregue.

## Calendário

| Período | Ocasião | O que destacar |
| --- | --- | --- |
| Janeiro e fevereiro | Verão e churrasco | Pimenta, picles, Kit Churrasco |
| Março e abril | Páscoa | Geleia, cesta pequena |
| Maio | Dia das Mães | Cesta, tábua de frios |
| Junho | Festas juninas e Dia dos Namorados | Agridoces, geleia, combos |
| Agosto | Dia dos Pais | Kit Churrasco, pimenta |
| Setembro e outubro | Preparação | Estoque para o fim do ano |
| Novembro | Black Friday | Combos |
| Dezembro | Natal e Réveillon | Combos, cestas, tábua de frios |

As ofertas de maio, agosto e dezembro começam no mês anterior.

## Ardência

| Nível | Palavra |
| --- | --- |
| 1 | Suave |
| 2 | Média |
| 3 | Ardida |
| 4 | Muito ardida |
| 5 | Só para corajosos |

A ardência muda de lote para lote. O valor em `data/produtos.json` é o ponto de partida; ela confirma a cada lote.
