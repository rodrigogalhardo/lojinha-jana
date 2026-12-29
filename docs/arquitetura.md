# Arquitetura

## Decidido

| Camada | Escolha |
| --- | --- |
| Front | React + Vite, PWA instalável |
| API | FastAPI, dependências com uv |
| Banco | PostgreSQL |
| Hospedagem | Hostinger, junto das outras aplicações do Rodrigo |
| Branches | Gitflow |

Front e API são projetos separados no mesmo repositório. A estrutura de pastas ainda **não está aprovada**: proponha e espere o sim antes de criar.

## Modelo de dados (proposta)

O catálogo não é só de conservas. Por isso o produto é genérico e os atributos de alimento em vidro são opcionais.

| Tabela | Campos principais |
| --- | --- |
| `categoria` | id, nome, ordem, usa_ardencia, usa_conservacao |
| `produto` | id, codigo, nome, categoria_id, origem (`receita` ou `outro`), descricao, ativo, revisado_por_ela, foto_url |
| `produto` (opcionais) | embalagem_tipo, embalagem_tamanho, ardencia (1 a 5 ou nulo), conservacao (`despensa`, `geladeira` ou nulo), prazo_texto, prazo_validado, contem_alcool |
| `ingrediente` | id, nome |
| `produto_ingrediente` | produto_id, ingrediente_id, ordem. **Sem coluna de quantidade.** |
| `alergeno` e `produto_alergeno` | alérgenos confirmados por ela |
| `ocasiao` e `produto_ocasiao` | tábua de frios, churrasco, presente etc. |
| `custo_produto` | produto_id, insumos, embalagem, mao_de_obra, pct_operacionais, pct_perdas, tamanho_lote |
| `preco` | produto_id, canal (`varejo`, `atacado`, `presente`, `premium`), markup, valor |
| `combo` e `combo_item` | nome, custo_embalagem, markup, valor, ativo; itens com produto_id e quantidade de unidades |
| `cliente`, `pedido`, `pedido_item` | Fase 3 |

Observações:

- `quantidade` em `combo_item` e `pedido_item` é número de unidades do produto, não medida de receita.
- `custo_produto.insumos` é um valor total em reais do lote. O detalhe de quanto de cada ingrediente entra **não** é guardado.
- A API pública da vitrine não expõe `custo_produto` nem `markup`.

## PWA

- Manifesto com nome, cores dos tokens (`papel` como fundo, `cumari` como tema) e ícones provisórios.
- Service worker: guarda o esqueleto do app e o último catálogo visto. Pedido exige conexão.
- No iPhone a instalação é manual ("Adicionar à Tela de Início"); mostrar a instrução uma vez.
- Fontes Fraunces e DM Sans servidas pelo próprio app, para funcionar sem internet.

## Em aberto — perguntar ao Rodrigo

1. **Como as outras aplicações rodam na Hostinger?** VPS com Docker Compose, proxy reverso, banco na mesma máquina? O deploy deve seguir o mesmo padrão.
2. **Domínio** do app.
3. **Login do painel:** e-mail e senha, link mágico ou outro.
4. **Onde ficam as fotos:** disco do servidor ou armazenamento de objetos.
5. **Gerenciador do front:** npm ou pnpm.
6. **Categorias além das conservas:** dependem da lista da Jana.
7. **Envio do pedido:** link `wa.me` com mensagem pronta, ou a Evolution API que o Rodrigo já usa.
