import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { apiService } from '../services/api';
import { Dependente, DependenteRequest, Transacao } from '../models';

interface DependenteComTransacoes extends Dependente {
  transacoes: Transacao[];
  total: number;
}

interface DependenteContextData {
  dependentes: Dependente[];
  dependentesComTransacoes: DependenteComTransacoes[];
  isLoading: boolean;
  errorMessage: string | null;
  carregarDependentes: () => Promise<void>;
  carregarDependentesComTransacoes: (mes: number, ano: number) => Promise<void>;
  salvarDependente: (data: DependenteRequest) => Promise<boolean>;
  clearError: () => void;
}

const DependenteContext = createContext<DependenteContextData>({} as DependenteContextData);

interface DependenteProviderProps {
  children: ReactNode;
}

export const DependenteProvider: React.FC<DependenteProviderProps> = ({ children }) => {
  const [dependentes, setDependentes] = useState<Dependente[]>([]);
  const [dependentesComTransacoes, setDependentesComTransacoes] = useState<DependenteComTransacoes[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const carregarDependentes = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await apiService.listarDependentes();
      setDependentes(data);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao carregar dependentes');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const carregarDependentesComTransacoes = useCallback(async (mes: number, ano: number) => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [dependentesData, transacoesData] = await Promise.all([
        apiService.listarDependentes(),
        apiService.listarTransacoesPorMes(mes, ano),
      ]);

      const dependentesComTrans: DependenteComTransacoes[] = dependentesData.map(dep => {
        const transacoesDoDependente = transacoesData.filter(t => t.idDependente === dep.idDependente);
        const total = transacoesDoDependente.reduce((sum, t) => sum + t.valor, 0);
        return {
          ...dep,
          transacoes: transacoesDoDependente,
          total,
        };
      });

      setDependentesComTransacoes(dependentesComTrans);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao carregar dados');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const salvarDependente = useCallback(async (data: DependenteRequest): Promise<boolean> => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await apiService.salvarDependente(data);
      await carregarDependentes();
      return true;
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao salvar dependente');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [carregarDependentes]);

  return (
    <DependenteContext.Provider
      value={{
        dependentes,
        dependentesComTransacoes,
        isLoading,
        errorMessage,
        carregarDependentes,
        carregarDependentesComTransacoes,
        salvarDependente,
        clearError,
      }}>
      {children}
    </DependenteContext.Provider>
  );
};

export const useDependente = () => {
  const context = useContext(DependenteContext);
  if (!context) {
    throw new Error('useDependente must be used within a DependenteProvider');
  }
  return context;
};

export default DependenteContext;
