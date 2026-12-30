// Contrato com a API (espelha backend/app/schemas.py).

export interface Embalagem {
  tipo: string | null;
  tamanho: string | null;
}

export interface ArdenciaInfo {
  nivel: number;
  palavra: string;
}

export interface ProdutoResumo {
  codigo: string;
  nome: string;
  linha: string;
  embalagem: Embalagem;
  ardencia: ArdenciaInfo | null;
  conservacao: string | null; // 'despensa' | 'geladeira' | null
  preco: number | string | null; // null => "Sob consulta"
  foto_url: string | null; // URL da foto; null => "Sem foto"
  preview: boolean; // aparece so por estar no modo pre-visualizacao
}

export interface ProdutoDetalhe extends ProdutoResumo {
  origem: string;
  descricao: string | null;
  ingredientes: string[];
  alergenos: string[];
  alergenos_sao_sugestao: boolean;
  contem_alcool: boolean;
  prazo: string | null;
}

export interface Filtros {
  linhas: string[];
  ardencias: ArdenciaInfo[];
  conservacoes: string[];
}
