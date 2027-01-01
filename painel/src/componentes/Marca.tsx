import { Link } from "react-router-dom";

/** Marca Casa Cumari (espelha a da vitrine), composta em Fraunces. Fica isolada aqui para a troca pelo
 *  logotipo tocar um unico lugar (RNF-05). Nao desenhar simbolo (orientacao do DS). */
export default function Marca() {
  return (
    <Link to="/" className="cc-marca">
      Casa Cumari
    </Link>
  );
}
