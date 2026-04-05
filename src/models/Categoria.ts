export interface Categoria {
  idCategoria: number;
  nome: string;
  cor: string;
  situacao: string;
}

export interface CategoriaRequest {
  idCategoria?: number;
  nome: string;
  cor: string;
}

export const CORES_CATEGORIAS = [
  '#F44336', // Vermelho
  '#E91E63', // Rosa
  '#9C27B0', // Roxo
  '#673AB7', // Roxo Escuro
  '#3F51B5', // Indigo
  '#2196F3', // Azul
  '#03A9F4', // Azul Claro
  '#00BCD4', // Ciano
  '#009688', // Teal
  '#4CAF50', // Verde
  '#8BC34A', // Verde Claro
  '#CDDC39', // Lima
  '#FFEB3B', // Amarelo
  '#FFC107', // Âmbar
  '#FF9800', // Laranja
];

export const parseHexColor = (hex: string): string => {
  return hex.startsWith('#') ? hex : `#${hex}`;
};
