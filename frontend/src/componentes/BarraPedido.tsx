import { useLocation, useNavigate } from "react-router-dom";
import { ShoppingBag } from "lucide-react";
import { useCarrinho } from "../lib/carrinho";
import Botao from "./Botao";

/** Barra presa ao rodape enquanto ha itens. Leva para a revisao do pedido.
 *  Some na propria tela do pedido para nao repetir. */
export default function BarraPedido() {
  const { totalItens, totalTexto } = useCarrinho();
  const navegar = useNavigate();
  const local = useLocation();

  if (totalItens === 0 || local.pathname === "/pedido") return null;

  return (
    <div className="cc-barra">
      <div className="cc-barra__resumo" aria-live="polite" aria-atomic="true">
        <span className="cc-barra__itens">
          {totalItens} {totalItens === 1 ? "item" : "itens"}
        </span>
        <span className="cc-preco">{totalTexto}</span>
      </div>
      <Botao variante="principal" onClick={() => navegar("/pedido")}>
        <ShoppingBag className="cc-icone" aria-hidden="true" />
        Ver pedido
      </Botao>
    </div>
  );
}
