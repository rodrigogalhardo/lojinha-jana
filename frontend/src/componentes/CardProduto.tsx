import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import type { ProdutoResumo } from "../tipos";
import { apoioEmbalagem, precoTexto } from "../lib/format";
import SeloArdencia from "./SeloArdencia";
import SeloConservacao from "./SeloConservacao";
import Botao from "./Botao";

/** Card do catalogo (RF-02): foto (ou "Sem foto"), nome, apoio, selos, preco e somar. */
export default function CardProduto({
  produto,
  onAdicionar,
}: {
  produto: ProdutoResumo;
  onAdicionar: (produto: ProdutoResumo) => void;
}) {
  const apoio = apoioEmbalagem(produto.embalagem) || produto.linha;
  return (
    <article className="cc-produto">
      <Link
        to={`/produto/${produto.codigo}`}
        className="cc-produto__foto"
        aria-label={`Ver ${produto.nome}`}
      >
        {produto.foto_url ? (
          <img
            src={produto.foto_url}
            alt={produto.nome}
            className="cc-produto__img"
            loading="lazy"
          />
        ) : (
          "Sem foto"
        )}
      </Link>
      <h3 className="cc-produto__nome">
        <Link to={`/produto/${produto.codigo}`} className="app-link">
          {produto.nome}
        </Link>
      </h3>
      <p className="cc-produto__apoio">{apoio}</p>
      <div className="cc-produto__selos">
        {produto.ardencia && <SeloArdencia ardencia={produto.ardencia} />}
        {produto.conservacao && (
          <SeloConservacao tipo={produto.conservacao as "despensa" | "geladeira"} />
        )}
      </div>
      <div className="cc-produto__rodape">
        <span className="cc-preco">{precoTexto(produto.preco)}</span>
        <Botao
          variante="principal"
          redondo
          aria-label={`Somar ${produto.nome} ao pedido`}
          onClick={() => onAdicionar(produto)}
        >
          <Plus className="cc-icone" aria-hidden="true" />
        </Botao>
      </div>
    </article>
  );
}
