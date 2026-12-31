import { Routes, Route } from "react-router-dom";
import Casca from "./componentes/Casca";

/** Rotas do painel. A Casca e a rota de layout: cada pagina entra no seu <Outlet/>. */
export default function App() {
  return (
    <Routes>
      <Route element={<Casca />}>
        <Route path="/" element={<h1 className="painel-titulo">Bem-vinda ao painel</h1>} />
      </Route>
    </Routes>
  );
}
