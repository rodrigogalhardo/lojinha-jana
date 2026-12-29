# Dados

## `produtos.json`

Biblioteca inicial: 200 produtos extraídos do material de receitas da Jana, **somente com campos de catálogo**. São dados reais para a carga do banco, não um mock.

| Linha | Produtos | Código |
| --- | --- | --- |
| Conservas | 100 | `CON-001` a `CON-100` |
| Conservas de pimenta | 40 | `PIM-001` a `PIM-040` |
| Molhos de pimenta | 30 | `MOL-001` a `MOL-030` |
| Geleias de pimenta | 30 | `GEL-001` a `GEL-030` |

A linha Conservas inclui também antepastos, pastas, azeites aromatizados, desidratados, sais, chutneys, relishes e frutas em calda.

## Campos

| Campo | Significado |
| --- | --- |
| `codigo` | Identificador estável do produto |
| `nome` | Nome de venda |
| `linha` | Uma das quatro linhas acima |
| `origem` | `receita` em todos; produtos de fora das receitas entram como `outro` |
| `ativo` | `false` em todos. Ela liga o que está vendendo |
| `embalagem.tipo` | `vidro`, `pote`, `garrafa` ou nulo |
| `embalagem.tamanho` | Texto como `200 ml` ou `150 g`; nulo em 4 produtos |
| `ardencia` | 1 a 5 nos 100 produtos de pimenta; nulo nos outros |
| `conservacao` | `geladeira` (85), `despensa` (83) ou nulo (32) |
| `conservacao_referencia` | O que o material diz sobre conservação e prazo. Referência para ela, não para o cliente |
| `prazo_validado` | `false` em todos. Validade só vai para a vitrine depois que ela validar |
| `ingredientes` | Nomes sem quantidades |
| `alergenos_sugeridos` | Sugestão automática; ver abaixo |
| `contem_alcool` | Verdadeiro em 6 produtos (cachaça ou vinho) |
| `canais_sugeridos` | Onde o material diz que o produto vende bem. Uso interno do painel |
| `revisado_por_ela` | `false` em todos |

## O que precisa de revisão

- **Ingredientes:** as quantidades foram retiradas por script. Alguns nomes ficaram com sobras de descrição (por exemplo "pepinos pequenos", "abacaxi grande") e água de preparo aparece como ingrediente. Ela revisa cada produto antes de ativar.
- **Alérgenos:** só 8 produtos têm sugestão (leite, ovos, peixe, castanhas), achada por palavra no nome do ingrediente. A lista **não é confiável como declaração de alérgenos**: ingredientes compostos, como maionese ou pasta pronta, podem esconder outros. Ela confirma produto a produto.
- **Conservação nula:** 29 geleias e 3 conservas de pimenta dependem de processo validado; o material não fixa despensa ou geladeira.
- **Ardência:** é do lote. O valor é o ponto de partida.

## O que não está aqui, de propósito

Quantidades, modo de preparo, tempos, temperaturas, rendimento do lote e dicas de produção.
