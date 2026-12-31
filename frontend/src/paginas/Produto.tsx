import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Snowflake, Wine } from "lucide-react";
import { obterProduto } from "../lib/api";
import type { ProdutoDetalhe } from "../tipos";
import { apoioEmbalagem, precoTexto } from "../lib/format";
import { useCarrinho } from "../lib/carrinho";
import SeloArdencia from "../componentes/SeloArdencia";
import SeloConservacao from "../componentes/SeloConservacao";
import Botao from "../componentes/Botao";

/** Pagina do produto (RF-04): ingredientes sem quantidade, alergenos, conservacao.
 *  Validade so aparece quando a Jana validou aquele produto (RF-10). */
export default function Produto() {
  const { codigo } = useParams();
  const { adicionar } = useCarrinho();
  const [produto, setProduto] = useState<ProdutoDetalhe | null>(null);
  const [erro, setErro] = useState<string | null>(null);

  useEffect(() => {
    if (!codigo) return;
    obterProduto(codigo)
      .then(setProduto)
      .catch(() => setErro("Produto não encontrado."));
  }, [codigo]);

  if (erro) {
    return (
      <p className="app-estado">
        {erro}
        <Link to="/" className="cc-botao cc-botao--quieto">
          Voltar ao catálogo
        </Link>
      </p>
    );
  }
  if (!produto) return <p className="app-contagem">Carregando…</p>;

  const apoio = apoioEmbalagem(produto.embalagem) || produto.linha;

  return (
    <div className="app-produto">
      <div className="app-produto__foto">
        {produto.foto_url ? (
          <img src={produto.foto_url} alt={produto.nome} className="app-produto__img" />
        ) : (
          "Sem foto"
        )}
      </div>

      <div>
        <h1 className="app-produto__nome">{produto.nome}</h1>
        <p className="app-produto__apoio">{apoio}</p>
      </div>

      <div className="app-selos">
        {produto.ardencia && <SeloArdencia ardencia={produto.ardencia} />}
        {produto.conservacao && (
          <SeloConservacao tipo={produto.conservacao as "despensa" | "geladeira"} />
        )}
      </div>

      {produto.conservacao === "geladeira" && (
        <p className="app-frase-geladeira">
          <Snowflake className="cc-icone" aria-hidden="true" />
          Manter na geladeira
        </p>
      )}

      {produto.descricao && (
        <section className="app-bloco">
          <h2 className="app-bloco__titulo">Sobre</h2>
          <p>{produto.descricao}</p>
        </section>
      )}

      {produto.ingredientes.length > 0 && (
        <section className="app-bloco">
          <h2 className="app-bloco__titulo">Ingredientes</h2>
          <p className="app-ingredientes">{produto.ingredientes.join(", ")}</p>
        </section>
      )}

      {produto.alergenos.length > 0 && (
        <section className="app-bloco">
          <h2 className="app-bloco__titulo">Alérgenos</h2>
          <p className="app-ingredientes">{produto.alergenos.join(", ")}</p>
          {produto.alergenos_sao_sugestao && (
            <p className="app-nota">
              Sugestão automática, ainda não revisada. Não use como declaração de alérgenos.
            </p>
          )}
        </section>
      )}

      {produto.contem_alcool && (
        <p className="app-nota">
          <Wine className="cc-icone cc-icone--p" aria-hidden="true" />
          Contém álcool
        </p>
      )}

      {produto.prazo && (
        <section className="app-bloco">
          <h2 className="app-bloco__titulo">Validade</h2>
          <p>{produto.prazo}</p>
        </section>
      )}

      <div className="cc-produto__rodape">
        <span className="cc-preco">{precoTexto(produto.preco)}</span>
      </div>
      <Botao variante="principal" largo onClick={() => adicionar(produto)}>
        Somar ao pedido
      </Botao>
    </div>
  );
}
