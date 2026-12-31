import { Routes, Route, Navigate } from "react-router-dom";
import Casca from "./componentes/Casca";
import RotaProtegida from "./componentes/RotaProtegida";
import Login from "./paginas/Login";

/** Rotas do painel. So /login e publica; o resto passa pela guarda e entra no <Outlet/> da Casca. */
export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route
        element={
          <RotaProtegida>
            <Casca />
          </RotaProtegida>
        }
      >
        <Route path="/" element={<h1 className="painel-titulo">Bem-vinda ao painel</h1>} />
      </Route>
      {/* Endereco desconhecido volta ao inicio, em vez de tela em branco. */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
