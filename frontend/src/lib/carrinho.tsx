// Estado do pedido (carrinho), compartilhado por toda a vitrine.
// No demo os produtos nao tem preco, entao o total mostra "A combinar".
import { createContext, useCallback, useContext, useMemo, useState } from "react";
import type { ReactNode } from "react";
import type { ProdutoResumo } from "../tipos";

export interface ItemPedido {
  codigo: string;
  nome: string;
  preco: number | string | null;
  conservacao: string | null;
  qtd: number;
}

interface Carrinho {
  itens: ItemPedido[];
  totalItens: number;
  totalTexto: string;
  temRefrigerado: boolean;
  adicionar: (produto: ProdutoResumo) => void;
  mudarQtd: (codigo: string, delta: number) => void;
  remover: (codigo: string) => void;
  limpar: () => void;
}

const CarrinhoContext = createContext<Carrinho | null>(null);

function somaNumerica(itens: ItemPedido[]): number | null {
  // So soma se TODOS os itens tiverem preco numerico; senao o total e indefinido.
  let total = 0;
  for (const item of itens) {
    const n = typeof item.preco === "string" ? Number(item.preco) : item.preco;
    if (n == null || Number.isNaN(n)) return null;
    total += n * item.qtd;
  }
  return total;
}

export function CarrinhoProvider({ children }: { children: ReactNode }) {
  const [itens, setItens] = useState<ItemPedido[]>([]);

  const adicionar = useCallback((produto: ProdutoResumo) => {
    setItens((atual) => {
      const existente = atual.find((i) => i.codigo === produto.codigo);
      if (existente) {
        return atual.map((i) => (i.codigo === produto.codigo ? { ...i, qtd: i.qtd + 1 } : i));
      }
      return [
        ...atual,
        {
          codigo: produto.codigo,
          nome: produto.nome,
          preco: produto.preco,
          conservacao: produto.conservacao,
          qtd: 1,
        },
      ];
    });
  }, []);

  const mudarQtd = useCallback((codigo: string, delta: number) => {
    setItens((atual) =>
      atual
        .map((i) => (i.codigo === codigo ? { ...i, qtd: i.qtd + delta } : i))
        .filter((i) => i.qtd > 0),
    );
  }, []);

  const remover = useCallback((codigo: string) => {
    setItens((atual) => atual.filter((i) => i.codigo !== codigo));
  }, []);

  const limpar = useCallback(() => setItens([]), []);

  const valor = useMemo<Carrinho>(() => {
    const totalItens = itens.reduce((s, i) => s + i.qtd, 0);
    const soma = somaNumerica(itens);
    const totalTexto =
      itens.length === 0
        ? "R$ 0,00"
        : soma == null
          ? "A combinar"
          : soma.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    return {
      itens,
      totalItens,
      totalTexto,
      temRefrigerado: itens.some((i) => i.conservacao === "geladeira"),
      adicionar,
      mudarQtd,
      remover,
      limpar,
    };
  }, [itens, adicionar, mudarQtd, remover, limpar]);

  return <CarrinhoContext.Provider value={valor}>{children}</CarrinhoContext.Provider>;
}

export function useCarrinho(): Carrinho {
  const ctx = useContext(CarrinhoContext);
  if (!ctx) throw new Error("useCarrinho precisa estar dentro de CarrinhoProvider");
  return ctx;
}
