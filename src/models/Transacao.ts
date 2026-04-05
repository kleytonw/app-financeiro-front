export interface Transacao {
  idTransacao: number;
  idCategoria: number;
  idCartao: number;
  idDependente: number;
  numeroParcelas: number;
  parcelaAtual: number;
  dataCompra: string;
  valor: number;
  descricao: string;
  situacao: string;
  nomeCategoria?: string;
  nomeCartao?: string;
  nomeDependente?: string;
}

export interface TransacaoRequest {
  idTransacao?: number;
  idCategoria: number;
  idCartao: number;
  idDependente: number;
  numeroParcelas: number;
  parcelaAtual: number;
  dataCompra: string;
  valor: number;
  descricao: string;
}

export const getParcelamentoText = (transacao: Transacao): string => {
  return `${transacao.parcelaAtual}/${transacao.numeroParcelas}`;
};

/** Resposta do endpoint grafico-pizza (gastos agregados por dependente). */
export interface GraficoPizzaItem {
  nomeDependente: string;
  totalGasto: number;
}
