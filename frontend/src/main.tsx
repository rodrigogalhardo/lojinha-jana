import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { CarrinhoProvider } from "./lib/carrinho";
import App from "./App";

// Ordem importa: tokens -> componentes do Design System -> ajustes de layout do app.
import "./design/tokens.css";
import "./design/componentes.css";
import "./app.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <BrowserRouter>
      <CarrinhoProvider>
        <App />
      </CarrinhoProvider>
    </BrowserRouter>
  </StrictMode>,
);
