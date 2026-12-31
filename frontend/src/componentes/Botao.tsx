import type { ButtonHTMLAttributes, ReactNode } from "react";

type Variante = "principal" | "secundario" | "quieto";

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  largo?: boolean; // ocupa a largura toda (padrao no celular)
  redondo?: boolean; // so icone (somar/tirar)
  children: ReactNode;
}

/** Botao do Design System. Uma acao principal por tela (variante "principal"). */
export default function Botao({
  variante = "principal",
  largo = false,
  redondo = false,
  className = "",
  children,
  ...rest
}: Props) {
  const classes = [
    "cc-botao",
    `cc-botao--${variante}`,
    largo && "cc-botao--largo",
    redondo && "cc-botao--redondo",
    className,
  ]
    .filter(Boolean)
    .join(" ");
  return (
    <button className={classes} {...rest}>
      {children}
    </button>
  );
}
