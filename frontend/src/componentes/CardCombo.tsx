import type { ArdenciaInfo } from "../tipos";
import { precoTexto } from "../lib/format";
import SeloArdencia from "./SeloArdencia";
import Botao from "./Botao";

export interface ComboItemView {
  nome: string;
  ardencia: ArdenciaInfo | null;
}

export interface ComboView {
  nome: string;
  itens: ComboItemView[];
  preco: number | string | null;
}

/** Card largo do combo (RF-07): o combo e um produto proprio, com preco proprio.
 *  Pronto para quando os combos nascerem no painel (Fase 2); ainda sem dados. */
export default function CardCombo({
  combo,
  onVer,
}: {
  combo: ComboView;
  onVer?: () => void;
}) {
  return (
    <article className="cc-combo">
      <span className="cc-etiqueta">Combo · {combo.itens.length} itens</span>
      <h3 className="cc-combo__nome">{combo.nome}</h3>
      <ul className="cc-combo__itens">
        {combo.itens.map((item) => (
          <li key={item.nome}>
            <span>{item.nome}</span>
            {item.ardencia && <SeloArdencia ardencia={item.ardencia} />}
          </li>
        ))}
      </ul>
      <div className="cc-combo__rodape">
        <span className="cc-preco">{precoTexto(combo.preco)}</span>
        {onVer && (
          <Botao variante="secundario" onClick={onVer}>
            Ver o combo
          </Botao>
        )}
      </div>
    </article>
  );
}
