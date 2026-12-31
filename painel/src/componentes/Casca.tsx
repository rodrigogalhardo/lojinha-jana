import { Outlet } from "react-router-dom";
import { ClipboardList, Package, Gift } from "lucide-react";
import Marca from "./Marca";

/** Secoes que chegam nas proximas sub-fases; por enquanto aparecem desabilitadas. */
const SECOES_FUTURAS = [
  { rotulo: "Pedidos", Icone: ClipboardList },
  { rotulo: "Produtos", Icone: Package },
  { rotulo: "Combos", Icone: Gift },
];

/** Casca de desktop do painel: topo com a marca, lateral com a navegacao
 *  e a area principal com o conteudo roteado. */
export default function Casca() {
  return (
    <div className="cc-tela painel-shell">
      <header className="painel-topo">
        <Marca />
        {/* Task 2 preenche este espaco com o nome da usuaria e o botao "Sair". */}
        <div className="painel-topo__usuario" />
      </header>

      <nav className="painel-lateral" aria-label="Seções do painel">
        <ul className="painel-lateral__lista">
          {SECOES_FUTURAS.map(({ rotulo, Icone }) => (
            <li key={rotulo}>
              <button type="button" className="painel-lateral__item" disabled>
                <Icone className="cc-icone" aria-hidden="true" />
                {rotulo}
                <span className="painel-lateral__embreve">em breve</span>
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <main className="painel-conteudo">
        <Outlet />
      </main>
    </div>
  );
}
