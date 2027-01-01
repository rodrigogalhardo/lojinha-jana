import { useState } from "react";
import { Outlet } from "react-router-dom";
import { CircleAlert, ClipboardList, Package, Gift, LogOut } from "lucide-react";
import { useAuth } from "../lib/auth";
import Botao from "./Botao";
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
  const { usuario, sair } = useAuth();
  const [falhouSair, setFalhouSair] = useState(false);

  /** Sai; se o backend nao confirmar, avisa e mantem a sessao na tela. */
  async function aoSair() {
    setFalhouSair(false);
    try {
      await sair(); // sem usuaria, a RotaProtegida leva para /login
    } catch (erro) {
      console.error(erro);
      setFalhouSair(true);
    }
  }

  return (
    <div className="cc-tela painel-shell">
      <header className="painel-topo">
        <Marca />
        <div className="painel-topo__usuario">
          {falhouSair && (
            <p className="cc-campo__erro painel-aviso" role="alert">
              <CircleAlert className="cc-icone" aria-hidden="true" />
              Não foi possível sair. Tente de novo.
            </p>
          )}
          <span>{usuario?.nome}</span>
          <Botao variante="secundario" type="button" onClick={aoSair}>
            <LogOut className="cc-icone" aria-hidden="true" />
            Sair
          </Botao>
        </div>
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
