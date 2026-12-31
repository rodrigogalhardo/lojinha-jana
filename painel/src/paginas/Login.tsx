import { useState, type FormEvent } from "react";
import { Navigate } from "react-router-dom";
import { CircleAlert, LogIn } from "lucide-react";
import Botao from "../componentes/Botao";
import Campo from "../componentes/Campo";
import Carregando from "../componentes/Carregando";
import Marca from "../componentes/Marca";
import { ErroNaoAutenticado } from "../lib/api";
import { useAuth } from "../lib/auth";

/** Tela publica de entrada por e-mail e senha. */
export default function Login() {
  const { usuario, carregando, entrar } = useAuth();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  // So mostra o formulario depois de saber que nao ha sessao; logada vai direto ao inicio.
  if (carregando) return <Carregando />;
  if (usuario) return <Navigate to="/" replace />;

  async function aoEnviar(evento: FormEvent) {
    evento.preventDefault();
    setErro("");
    setEnviando(true);
    try {
      await entrar(email, senha); // com a sessao aberta, o Navigate acima leva para "/"
    } catch (falha) {
      // Recusa: mensagem generica, sem dizer se foi o e-mail ou a senha.
      setErro(
        falha instanceof ErroNaoAutenticado
          ? "E-mail ou senha inválidos."
          : "Não foi possível entrar agora. Tente de novo.",
      );
      setEnviando(false);
    }
  }

  return (
    <main className="cc-tela painel-login">
      <form className="painel-login__cartao" onSubmit={aoEnviar}>
        <Marca />
        <h1 className="painel-titulo">Entrar no painel</h1>
        <Campo
          id="email"
          rotulo="E-mail"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <Campo
          id="senha"
          rotulo="Senha"
          type="password"
          autoComplete="current-password"
          required
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />
        {erro && (
          <p className="cc-campo__erro painel-aviso" role="alert">
            <CircleAlert className="cc-icone" aria-hidden="true" />
            {erro}
          </p>
        )}
        <Botao type="submit" largo disabled={enviando}>
          <LogIn className="cc-icone" aria-hidden="true" />
          {enviando ? "Entrando…" : "Entrar"}
        </Botao>
      </form>
    </main>
  );
}
