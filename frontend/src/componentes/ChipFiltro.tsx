import type { ReactNode } from "react";

/** Fila rolavel de chips de filtro. */
export function Chips({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="cc-chips" role="group" aria-label={label}>
      {children}
    </div>
  );
}

/** Um chip. aria-pressed mantem o estado selecionado acessivel (nao so cor). */
export function Chip({
  selecionado,
  onClick,
  children,
}: {
  selecionado: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button type="button" className="cc-chip" aria-pressed={selecionado} onClick={onClick}>
      {children}
    </button>
  );
}
