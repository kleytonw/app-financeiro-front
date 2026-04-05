import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { apiService } from '../services/api';
import { Transacao, TransacaoRequest } from '../models';

interface TransacaoContextData {
  transacoes: Transacao[];
  mesSelecionado: number;
  anoSelecionado: number;
  isLoading: boolean;
  errorMessage: string | null;
  carregarTransacoes: (mes?: number, ano?: number) => Promise<void>;
  setMesSelecionado: (mes: number) => void;
  setAnoSelecionado: (ano: number) => void;
  salvarTransacao: (data: TransacaoRequest) => Promise<boolean>;
  calcularTotal: () => number;
  clearError: () => void;
}

const TransacaoContext = createContext<TransacaoContextData>({} as TransacaoContextData);

interface TransacaoProviderProps {
  children: ReactNode;
}

export const TransacaoProvider: React.FC<TransacaoProviderProps> = ({ children }) => {
  const dataAtual = new Date();
  const [transacoes, setTransacoes] = useState<Transacao[]>([]);
  const [mesSelecionado, setMesSelecionado] = useState(dataAtual.getMonth() + 1);
  const [anoSelecionado, setAnoSelecionado] = useState(dataAtual.getFullYear());
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const carregarTransacoes = useCallback(async (mes?: number, ano?: number) => {
    const mesParaCarregar = mes ?? mesSelecionado;
    const anoParaCarregar = ano ?? anoSelecionado;

    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await apiService.listarTransacoesPorMes(mesParaCarregar, anoParaCarregar);
      setTransacoes(data);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao carregar transações');
    } finally {
      setIsLoading(false);
    }
  }, [mesSelecionado, anoSelecionado]);

  const handleSetMesSelecionado = useCallback((mes: number) => {
    setMesSelecionado(mes);
  }, []);

  const handleSetAnoSelecionado = useCallback((ano: number) => {
    setAnoSelecionado(ano);
  }, []);

  const salvarTransacao = useCallback(async (data: TransacaoRequest): Promise<boolean> => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await apiService.salvarTransacao(data);
      await carregarTransacoes();
      return true;
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao salvar transação');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [carregarTransacoes]);

  const calcularTotal = useCallback(() => {
    return transacoes.reduce((total, t) => total + t.valor, 0);
  }, [transacoes]);

  return (
    <TransacaoContext.Provider
      value={{
        transacoes,
        mesSelecionado,
        anoSelecionado,
        isLoading,
        errorMessage,
        carregarTransacoes,
        setMesSelecionado: handleSetMesSelecionado,
        setAnoSelecionado: handleSetAnoSelecionado,
        salvarTransacao,
        calcularTotal,
        clearError,
      }}>
      {children}
    </TransacaoContext.Provider>
  );
};

export const useTransacao = () => {
  const context = useContext(TransacaoContext);
  if (!context) {
    throw new Error('useTransacao must be used within a TransacaoProvider');
  }
  return context;
};

export default TransacaoContext;
