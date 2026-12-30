// Formatacao de texto do catalogo.
import type { Embalagem } from "../tipos";

/** Preco em reais (R$ 38,00) ou "Sob consulta" quando ainda nao ha preco (Fase 2). */
export function precoTexto(valor: number | string | null): string {
  if (valor === null || valor === undefined || valor === "") return "Sob consulta";
  const numero = typeof valor === "string" ? Number(valor) : valor;
  if (Number.isNaN(numero)) return "Sob consulta";
  return numero.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}

/** Linha de apoio do card: "Pote 200 ml", "Vidro 250 ml" etc. Vazio se nao houver embalagem. */
export function apoioEmbalagem(embalagem: Embalagem): string {
  const tipo = embalagem.tipo
    ? embalagem.tipo.charAt(0).toUpperCase() + embalagem.tipo.slice(1)
    : "";
  const tamanho = embalagem.tamanho ?? "";
  return [tipo, tamanho].filter(Boolean).join(" ");
}
