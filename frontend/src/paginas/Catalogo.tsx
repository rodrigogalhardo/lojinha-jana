import { useEffect, useState } from "react";
import { listarProdutos, obterFiltros } from "../lib/api";
import type { Filtros, ProdutoResumo } from "../tipos";
import { useCarrinho } from "../lib/carrinho";
import { Chip, Chips } from "../componentes/ChipFiltro";
import CardProduto from "../componentes/CardProduto";
import Campo from "../componentes/Campo";

const ROTULO_CONSERVACAO: Record<string, string> = {
  despensa: "Despensa",
  geladeira: "Geladeira",
};

/** Catalogo: busca por nome e filtros combinaveis por linha, ardencia e conservacao (RF-03). */
export default function Catalogo() {
  const { adicionar } = useCarrinho();
  const [filtros, setFiltros] = useState<Filtros | null>(null);
  const [produtos, setProdutos] = useState<ProdutoResumo[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState<string | null>(null);

  const [linha, setLinha] = useState<string | null>(null);
  const [ardencia, setArdencia] = useState<number | null>(null);
  const [conservacao, setConservacao] = useState<string | null>(null);
  const [busca, setBusca] = useState("");

  // Facetas dos chips: uma vez so.
  useEffect(() => {
    obterFiltros()
      .then(setFiltros)
      .catch(() => setErro("Não consegui carregar os filtros."));
  }, []);

  // Lista o catalogo a cada mudanca de filtro; a busca espera 250ms para nao disparar a cada tecla.
  useEffect(() => {
    setCarregando(true);
    const tarefa = setTimeout(() => {
      listarProdutos({
        linha: linha ?? undefined,
        ardencia: ardencia ?? undefined,
        conservacao: conservacao ?? undefined,
        busca: busca || undefined,
      })
        .then((lista) => {
          setProdutos(lista);
          setErro(null);
        })
        .catch(() => setErro("Não consegui carregar o catálogo."))
        .finally(() => setCarregando(false));
    }, 250);
    return () => clearTimeout(tarefa);
  }, [linha, ardencia, conservacao, busca]);

  return (
    <>
      <h1 className="app-titulo">Catálogo</h1>

      <div className="app-busca">
        <Campo
          id="busca"
          rotulo="Buscar"
          placeholder="Nome do produto"
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          autoComplete="off"
        />
      </div>

      <div className="app-filtros">
        <Chips label="Filtrar por linha">
          <Chip selecionado={linha === null} onClick={() => setLinha(null)}>
            Tudo
          </Chip>
          {filtros?.linhas.map((l) => (
            <Chip key={l} selecionado={linha === l} onClick={() => setLinha(linha === l ? null : l)}>
              {l}
            </Chip>
          ))}
        </Chips>

        {filtros && filtros.ardencias.length > 0 && (
          <Chips label="Filtrar por ardência">
            {filtros.ardencias.map((a) => (
              <Chip
                key={a.nivel}
                selecionado={ardencia === a.nivel}
                onClick={() => setArdencia(ardencia === a.nivel ? null : a.nivel)}
              >
                {a.palavra}
              </Chip>
            ))}
          </Chips>
        )}

        {filtros && filtros.conservacoes.length > 0 && (
          <Chips label="Filtrar por conservação">
            {filtros.conservacoes.map((c) => (
              <Chip
                key={c}
                selecionado={conservacao === c}
                onClick={() => setConservacao(conservacao === c ? null : c)}
              >
                {ROTULO_CONSERVACAO[c] ?? c}
              </Chip>
            ))}
          </Chips>
        )}
      </div>

      {erro ? (
        <p className="app-estado">{erro}</p>
      ) : carregando ? (
        <p className="app-contagem">Carregando…</p>
      ) : produtos.length === 0 ? (
        <p className="app-estado">Nenhum produto com esses filtros.</p>
      ) : (
        <>
          <p className="app-contagem">
            {produtos.length} {produtos.length === 1 ? "produto" : "produtos"}
          </p>
          <div className="cc-grade">
            {produtos.map((p) => (
              <CardProduto key={p.codigo} produto={p} onAdicionar={adicionar} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
