export interface Dependente {
  idDependente: number;
  nome: string;
  situacao: string;
}

export interface DependenteRequest {
  idDependente?: number;
  nome: string;
}

export const getInitials = (nome: string): string => {
  const parts = nome.trim().split(' ');
  if (parts.length === 1) {
    return parts[0].substring(0, 2).toUpperCase();
  }
  return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
};
