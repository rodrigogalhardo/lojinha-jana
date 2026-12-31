import { NavLink } from "react-router-dom";
import { Store, Gift, ShoppingBag, NotebookPen } from "lucide-react";
import type { LucideIcon } from "lucide-react";

interface Aba {
  to: string;
  rotulo: string;
  Icone: LucideIcon;
  fim?: boolean; // 'end' no NavLink, para o catalogo nao ficar sempre ativo
}

// Quatro abas, cada uma com icone e palavra. "Painel" e da Fase 2 (placeholder por ora).
const ABAS: Aba[] = [
  { to: "/", rotulo: "Catálogo", Icone: Store, fim: true },
  { to: "/combos", rotulo: "Combos", Icone: Gift },
  { to: "/pedido", rotulo: "Pedido", Icone: ShoppingBag },
  { to: "/painel", rotulo: "Painel", Icone: NotebookPen },
];

/** Navegacao inferior. O NavLink marca a aba atual com aria-current="page",
 *  que o Design System usa para acender a pilula (muda forma, nao so cor). */
export default function NavInferior() {
  return (
    <nav className="cc-nav" aria-label="Principal">
      {ABAS.map(({ to, rotulo, Icone, fim }) => (
        <NavLink key={to} to={to} end={fim} className="cc-nav__aba">
          <span className="cc-nav__pilula">
            <Icone className="cc-icone" aria-hidden="true" />
          </span>
          {rotulo}
        </NavLink>
      ))}
    </nav>
  );
}
