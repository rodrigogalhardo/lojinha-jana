import type { ArdenciaInfo } from "../tipos";

/** Selo de ardencia: pilula com os cinco pontos (N preenchidos) e a palavra do nivel.
 *  O nivel nunca e so cor — a palavra e os pontos garantem leitura sem depender de matiz. */
export default function SeloArdencia({ ardencia }: { ardencia: ArdenciaInfo }) {
  return (
    <span className="cc-ardencia" data-nivel={ardencia.nivel}>
      <span className="cc-ardencia__pontos" aria-hidden="true">
        {Array.from({ length: 5 }, (_, i) => (
          <i key={i} />
        ))}
      </span>
      {ardencia.palavra}
    </span>
  );
}
