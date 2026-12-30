import type { InputHTMLAttributes } from "react";

interface Props extends InputHTMLAttributes<HTMLInputElement> {
  id: string;
  rotulo: string;
  ajuda?: string;
  erro?: string;
}

/** Campo de formulario do DS: rotulo acima, controle de 48px, ajuda ou erro abaixo.
 *  O erro nunca e so cor: vem com a frase (regra de acessibilidade do sistema). */
export default function Campo({ id, rotulo, ajuda, erro, className = "", ...rest }: Props) {
  const classes = ["cc-campo", erro ? "cc-campo--erro" : "", className].filter(Boolean).join(" ");
  return (
    <label className={classes} htmlFor={id}>
      <span className="cc-campo__rotulo">{rotulo}</span>
      <input id={id} className="cc-campo__controle" {...rest} />
      {erro ? (
        <span className="cc-campo__erro">{erro}</span>
      ) : ajuda ? (
        <span className="cc-campo__ajuda">{ajuda}</span>
      ) : null}
    </label>
  );
}
