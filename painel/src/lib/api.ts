// Cliente da API do painel. Sempre chama caminhos relativos /api: em dev o Vite faz proxy,
// em producao o nginx faz o mesmo. Como e tudo same-origin, `credentials: "same-origin"`
// basta para o cookie de sessao ir e voltar: sem CORS e sem `credentials: "include"`.

/** Resposta da API fora da faixa 2xx; guarda o status para quem chamou decidir. */
export class ErroApi extends Error {
  constructor(readonly status: number, caminho: string) {
    super(`Falha em ${caminho} (${status})`);
    this.name = "ErroApi";
  }
}

/** 401: sem sessao (ou credenciais recusadas no login). A autenticacao trata como "deslogada". */
export class ErroNaoAutenticado extends ErroApi {
  constructor(caminho: string) {
    super(401, caminho);
    this.name = "ErroNaoAutenticado";
  }
}

/** Faz a chamada e traduz status de erro em excecao tipada. */
async function chamar(caminho: string, opcoes: RequestInit = {}): Promise<Response> {
  const resposta = await fetch(caminho, { ...opcoes, credentials: "same-origin" });
  if (resposta.status === 401) throw new ErroNaoAutenticado(caminho);
  if (!resposta.ok) throw new ErroApi(resposta.status, caminho);
  return resposta;
}

/** GET que devolve o JSON da resposta. */
export async function getJson<T>(caminho: string): Promise<T> {
  const resposta = await chamar(caminho, { headers: { Accept: "application/json" } });
  return (await resposta.json()) as T;
}

/** POST com corpo JSON opcional. Resposta 204 (sem corpo) devolve undefined. */
export async function postJson<T = void>(caminho: string, corpo?: unknown): Promise<T> {
  const resposta = await chamar(caminho, {
    method: "POST",
    headers: { Accept: "application/json", "Content-Type": "application/json" },
    body: corpo === undefined ? undefined : JSON.stringify(corpo),
  });
  if (resposta.status === 204) return undefined as T;
  return (await resposta.json()) as T;
}
