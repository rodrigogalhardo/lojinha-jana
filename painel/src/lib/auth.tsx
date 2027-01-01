import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { ErroNaoAutenticado, getJson, postJson } from "./api";

/** Usuaria logada, como o backend devolve em /api/auth/eu e /api/auth/login. */
export interface Usuario {
  id: number;
  nome: string;
  email: string;
  papel: string;
}

interface Sessao {
  usuario: Usuario | null;
  carregando: boolean; // ainda nao sabemos se ha sessao
  entrar(email: string, senha: string): Promise<void>;
  sair(): Promise<void>;
}

const ContextoSessao = createContext<Sessao | null>(null);

/** Guarda a sessao do painel. Ao montar pergunta ao backend quem esta logada. */
export function ProvedorSessao({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    let ativo = true; // ignora resposta que chegar depois de desmontar
    getJson<Usuario>("/api/auth/eu")
      .then((eu) => {
        if (ativo) setUsuario(eu);
      })
      .catch((erro) => {
        // 401 e o caso normal de "sem sessao"; o resto e falha real e fica no console.
        if (!(erro instanceof ErroNaoAutenticado)) console.error(erro);
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => {
      ativo = false;
    };
  }, []);

  /** Abre a sessao; em caso de erro a excecao sobe para a tela de login. */
  async function entrar(email: string, senha: string) {
    setUsuario(await postJson<Usuario>("/api/auth/login", { email, senha }));
  }

  /** Encerra a sessao. So limpa o estado se o backend confirmar, senao o cookie seguiria valido. */
  async function sair() {
    await postJson("/api/auth/logout");
    setUsuario(null);
  }

  return (
    <ContextoSessao.Provider value={{ usuario, carregando, entrar, sair }}>
      {children}
    </ContextoSessao.Provider>
  );
}

/** Acesso a sessao; exige o ProvedorSessao acima na arvore. */
export function useAuth(): Sessao {
  const sessao = useContext(ContextoSessao);
  if (!sessao) throw new Error("useAuth precisa estar dentro de ProvedorSessao");
  return sessao;
}
