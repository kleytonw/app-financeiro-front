export interface Cartao {
  idCartao: number;
  nome: string;
  bandeira: string;
  ultimosDigitos: string;
  diaFechamento: number;
  diaVencimento: number;
  limiteTotal: number;
  situacao: string;
}

export interface CartaoRequest {
  idCartao?: number;
  nome: string;
  bandeira: string;
  ultimosDigitos: string;
  diaFechamento: number;
  diaVencimento: number;
  limiteTotal: number;
}

export const getCartaoDisplayName = (cartao: Cartao): string => {
  return `${cartao.nome} (*${cartao.ultimosDigitos})`;
};
