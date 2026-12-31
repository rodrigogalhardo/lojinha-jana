import { useState } from "react";
import { Link } from "react-router-dom";
import { Minus, Plus, Snowflake } from "lucide-react";
import { useCarrinho } from "../lib/carrinho";
import Campo from "../componentes/Campo";
import Botao from "../componentes/Botao";

/** Revisao do pedido (RF-40/41): lista itens, avisa refrigerado, pede nome e telefone.
 *  O envio pelo WhatsApp e o pagamento sao Fase 3 — aqui o fluxo PARA de proposito. */
export default function Pedido() {
  const { itens, mudarQtd, totalTexto, temRefrigerado, totalItens } = useCarrinho();
  const [nome, setNome] = useState("");
  const [telefone, setTelefone] = useState("");

  if (totalItens === 0) {
    return (
      <>
        <h1 className="app-titulo">Seu pedido</h1>
        <p className="app-estado">
          Seu pedido está vazio.
          <Link to="/" className="cc-botao cc-botao--quieto">
            Ver o catálogo
          </Link>
        </p>
      </>
    );
  }

  return (
    <>
      <h1 className="app-titulo">Seu pedido</h1>

      {temRefrigerado && (
        <p className="app-aviso-refrigerado">
          <Snowflake className="cc-icone" aria-hidden="true" />
          Tem item refrigerado. Combine a entrega.
        </p>
      )}

      <ul className="app-pedido-itens">
        {itens.map((item) => (
          <li key={item.codigo} className="app-pedido-item">
            <span className="app-pedido-item__nome">{item.nome}</span>
            <span className="app-passo">
              <button
                type="button"
                className="app-passo__botao"
                aria-label={`Tirar um ${item.nome}`}
                onClick={() => mudarQtd(item.codigo, -1)}
              >
                <Minus className="cc-icone cc-icone--p" aria-hidden="true" />
              </button>
              <span className="app-passo__qtd">{item.qtd}</span>
              <button
                type="button"
                className="app-passo__botao"
                aria-label={`Somar um ${item.nome}`}
                onClick={() => mudarQtd(item.codigo, 1)}
              >
                <Plus className="cc-icone cc-icone--p" aria-hidden="true" />
              </button>
            </span>
          </li>
        ))}
      </ul>

      <div className="app-total">
        <span className="app-total__rotulo">Total</span>
        <span className="cc-preco">{totalTexto}</span>
      </div>

      <form className="app-form" onSubmit={(e) => e.preventDefault()}>
        <Campo
          id="nome"
          rotulo="Seu nome"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          autoComplete="name"
        />
        <Campo
          id="telefone"
          rotulo="Telefone (WhatsApp)"
          value={telefone}
          onChange={(e) => setTelefone(e.target.value)}
          inputMode="tel"
          autoComplete="tel"
        />
      </form>

      <Botao variante="principal" largo disabled>
        Enviar pelo WhatsApp (em breve)
      </Botao>
      <p className="app-estado">
        Até aqui vai a pré-visualização. O envio pelo WhatsApp e o pagamento entram na Fase 3.
      </p>
    </>
  );
}
