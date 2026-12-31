import { Package, Snowflake } from "lucide-react";

/** Selo de conservacao: icone + palavra. Geladeira vem preenchido (aviso que o
 *  cliente nao pode perder); despensa vem so com contorno. Nunca so cor. */
export default function SeloConservacao({ tipo }: { tipo: "despensa" | "geladeira" }) {
  if (tipo === "geladeira") {
    return (
      <span className="cc-conservacao cc-conservacao--geladeira">
        <Snowflake className="cc-icone cc-icone--p" aria-hidden="true" />
        Geladeira
      </span>
    );
  }
  return (
    <span className="cc-conservacao cc-conservacao--despensa">
      <Package className="cc-icone cc-icone--p" aria-hidden="true" />
      Despensa
    </span>
  );
}
