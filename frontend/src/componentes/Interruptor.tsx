/** Interruptor do painel (Fase 2): linha com texto a esquerda e o controle a direita.
 *  Ligado muda posicao E cor (nao so cor). Incluido para completar o Design System;
 *  a vitrine ainda nao usa. */
export default function Interruptor({
  ligado,
  rotulo,
  onChange,
}: {
  ligado: boolean;
  rotulo: string;
  onChange: (ligado: boolean) => void;
}) {
  return (
    <button
      type="button"
      className="cc-interruptor"
      role="switch"
      aria-checked={ligado}
      onClick={() => onChange(!ligado)}
    >
      {rotulo}
      <span className="cc-interruptor__trilho" aria-hidden="true" />
    </button>
  );
}
