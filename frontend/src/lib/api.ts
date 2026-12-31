// Cliente da API. Sempre chama caminhos relativos /api: em dev o Vite faz proxy,
// em producao o nginx do front faz o mesmo (same-origin, sem CORS).
import type { Filtros, ProdutoDetalhe, ProdutoResumo } from "../tipos";

async function pegarJson<T>(caminho: string): Promise<T> {
  const resposta = await fetch(caminho, { headers: { Accept: "application/json" } });
  if (!resposta.ok) {
    throw new Error(`Falha ao carregar ${caminho} (${resposta.status})`);
  }
  return (await resposta.json()) as T;
}

export interface FiltroProdutos {
  linha?: string;
  ardencia?: number;
  conservacao?: string;
  busca?: string;
}

export function listarProdutos(filtro: FiltroProdutos = {}): Promise<ProdutoResumo[]> {
  const params = new URLSearchParams();
  if (filtro.linha) params.set("linha", filtro.linha);
  if (filtro.ardencia != null) params.set("ardencia", String(filtro.ardencia));
  if (filtro.conservacao) params.set("conservacao", filtro.conservacao);
  if (filtro.busca) params.set("busca", filtro.busca);
  const query = params.toString();
  return pegarJson<ProdutoResumo[]>(`/api/produtos${query ? `?${query}` : ""}`);
}

export function obterFiltros(): Promise<Filtros> {
  return pegarJson<Filtros>("/api/filtros");
}

export function obterProduto(codigo: string): Promise<ProdutoDetalhe> {
  return pegarJson<ProdutoDetalhe>(`/api/produtos/${encodeURIComponent(codigo)}`);
}
