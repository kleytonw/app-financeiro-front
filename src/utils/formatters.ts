export const formatarMoeda = (valor: number): string => {
  return valor.toLocaleString('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  });
};

export const formatarData = (dataString: string): string => {
  const data = new Date(dataString);
  return data.toLocaleDateString('pt-BR');
};

export const formatarDataHora = (dataString: string): string => {
  const data = new Date(dataString);
  return data.toLocaleString('pt-BR');
};

export const getNomeMes = (mes: number): string => {
  const meses = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];
  return meses[mes - 1] || '';
};

export const getNomeMesAbreviado = (mes: number): string => {
  const meses = [
    'Jan',
    'Fev',
    'Mar',
    'Abr',
    'Mai',
    'Jun',
    'Jul',
    'Ago',
    'Set',
    'Out',
    'Nov',
    'Dez',
  ];
  return meses[mes - 1] || '';
};

export const parseCurrencyInput = (text: string): number => {
  // Remove tudo exceto números, vírgulas e pontos
  const cleaned = text.replace(/[^\d,.-]/g, '');
  // Substitui vírgula por ponto para parsing
  const normalized = cleaned.replace(',', '.');
  const value = parseFloat(normalized);
  return isNaN(value) ? 0 : value;
};

export const formatCurrencyInput = (valor: number): string => {
  return valor.toFixed(2).replace('.', ',');
};

/** Apenas dígitos = centavos (ex.: "12345" → R$ 123,45). Para máscara em TextInput. */
const MAX_DIGITOS_MOEDA = 14;

export const reaisParaDigitosCentavos = (reais: number): string => {
  if (!reais || reais <= 0) return '';
  const centavos = Math.round(reais * 100);
  return String(centavos).slice(0, MAX_DIGITOS_MOEDA);
};

export const formatarMoedaInputDigitos = (digitos: string): string => {
  const only = digitos.replace(/\D/g, '').slice(0, MAX_DIGITOS_MOEDA);
  if (only === '') return '';
  const n = parseInt(only, 10);
  if (Number.isNaN(n)) return '';
  const reais = n / 100;
  return reais.toLocaleString('pt-BR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
};

export const digitosCentavosParaReais = (digitos: string): number => {
  const only = digitos.replace(/\D/g, '').slice(0, MAX_DIGITOS_MOEDA);
  if (only === '') return 0;
  const n = parseInt(only, 10);
  if (Number.isNaN(n)) return 0;
  return n / 100;
};
