# Casa Cumari — regras para o Claude Code

Web app instalável (PWA), mobile first, para a lojinha da Jana. Duas faces: **vitrine** (cliente vê catálogo e combos e manda o pedido) e **painel** (ela ativa produtos, monta combos, define preços).

Leia antes de qualquer tarefa: `TODO.md`, `docs/prd.md`, `docs/arquitetura.md` e `design/README.md`.

## Regra do produto

O app mostra o produto, **nunca a receita**.

- Pode: nome, linha, embalagem e tamanho, ardência, conservação, ingredientes **sem quantidades**, alérgenos, ocasião.
- Nunca: quantidade de ingrediente, modo de preparo, tempos, temperaturas, rendimento do lote, dicas de produção.
- PDFs e textos de receita não entram no repositório (`.gitignore` já bloqueia `*.pdf` e `receitas/`).
- Não invente validade. Prazo só aparece quando ela marcou `prazo_validado`.
- O catálogo **não é só de conservas**. Trate ardência, conservação e embalagem como atributos opcionais e permita cadastrar produto novo do zero.

## Regras de trabalho do Rodrigo

1. Responda sempre em português.
2. Mostre a estratégia antes de implementar e peça aprovação antes de executar.
3. Nunca altere a estrutura do projeto sem planejar e sem aprovação.
4. Nunca modifique um componente que já está funcionando.
5. Avalie o impacto de cada alteração no que já existe.
6. Python com **uv**. Node com **npm**, **pnpm** ou **Vite**, conforme o projeto. Não use Yarn.
7. Documente as linhas de código e as funções criadas.
8. Crie e mantenha um `TODO.md` para cada feature, separado em fases.
9. Não crie testes sem perguntar. Se criar um teste de apoio, apague em seguida. Só mantenha testes unitários ou integrados quando forem pedidos.
10. Não crie fallbacks nem mocks. Não crie dados fictícios sem perguntar.
11. Seja limpo e organizado.
12. Use gitflow: `feature/<nome>` a partir de `develop`; `main` só recebe de `develop`.
13. Use o BMAD-METHOD como guia (https://github.com/bmad-code-org/BMAD-METHOD). Os artefatos estão em `docs/`.

## Stack decidida

- Front: React + Vite, PWA instalável.
- API: FastAPI.
- Banco: PostgreSQL.
- Hospedagem: Hostinger, onde o Rodrigo já tem outras aplicações.

O que ainda está em aberto está listado em `docs/arquitetura.md`. Pergunte antes de decidir por conta própria.

## Design

- A fonte da verdade é o Design System Casa Cumari. `design/` é uma cópia exportada dele.
- Use `design/tokens.css` e `design/componentes.css` como estão. Não crie cor, espaço ou raio fora dos tokens.
- Cada componente tem guia e exemplo em `design/componentes/<Nome>/`.
- Tudo que se toca tem no mínimo 48px. Nenhum texto abaixo de 12px. Campos em 16px.
- Sinal nunca é só cor: ardência, conservação e erro vêm com palavra e ícone.

## Logo

Ainda não há logotipo; ele será trocado depois. O nome é composto em Fraunces. Mantenha marca e ícones de instalação em um único lugar (um componente de marca e uma pasta de ícones do PWA), para a troca tocar poucos arquivos. Não desenhe um símbolo.

## Dados

`data/produtos.json` traz 200 produtos reais extraídos do material dela, todos com `ativo: false`. É a carga inicial do banco, não um mock. Leia `data/README.md` antes de usar: ingredientes e alérgenos foram extraídos por script e precisam da revisão dela.
