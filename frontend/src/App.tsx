import { Routes, Route } from "react-router-dom";
import { Info } from "lucide-react";
import Marca from "./componentes/Marca";
import NavInferior from "./componentes/NavInferior";
import BarraPedido from "./componentes/BarraPedido";
import Catalogo from "./paginas/Catalogo";
import Produto from "./paginas/Produto";
import Combos from "./paginas/Combos";
import Pedido from "./paginas/Pedido";
import Painel from "./paginas/Painel";

/** Casca do app: cabecalho com a marca, conteudo roteado e, no rodape,
 *  a barra do pedido (quando ha itens) sobre a navegacao inferior. */
export default function App() {
  return (
    <div className="cc-tela app-shell">
      <header className="app-cabecalho">
        <div className="app-cabecalho__marca">
          <Marca />
        </div>
        <p className="app-preview">
          <Info className="cc-icone cc-icone--p" aria-hidden="true" />
          Pré-visualização: catálogo em revisão, ainda sem preços e sem pedido real.
        </p>
      </header>

      <main className="app-conteudo">
        <Routes>
          <Route path="/" element={<Catalogo />} />
          <Route path="/produto/:codigo" element={<Produto />} />
          <Route path="/combos" element={<Combos />} />
          <Route path="/pedido" element={<Pedido />} />
          <Route path="/painel" element={<Painel />} />
        </Routes>
      </main>

      <div className="app-base">
        <BarraPedido />
        <NavInferior />
      </div>
    </div>
  );
}
