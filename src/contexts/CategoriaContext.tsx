import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { apiService } from '../services/api';
import { Categoria, CategoriaRequest, Transacao, Cartao } from '../models';

interface CategoriaComTotal extends Categoria {
  total: number;
  transacoes: Transacao[];
}

interface CategoriaContextData {
  categorias: Categoria[];
  categoriasComTotal: CategoriaComTotal[];
  cartoes: Cartao[];
  cartaoSelecionado: Cartao | null;
  isLoading: boolean;
  errorMessage: string | null;
  carregarCategorias: () => Promise<void>;
  carregarCartoes: () => Promise<void>;
  selecionarCartao: (cartao: Cartao | null) => void;
  carregarCategoriasComTransacoes: (idCartao: number) => Promise<void>;
  salvarCategoria: (data: CategoriaRequest) => Promise<boolean>;
  clearError: () => void;
}

const CategoriaContext = createContext<CategoriaContextData>({} as CategoriaContextData);

interface CategoriaProviderProps {
  children: ReactNode;
}

export const CategoriaProvider: React.FC<CategoriaProviderProps> = ({ children }) => {
  const [categorias, setCategorias] = useState<Categoria[]>([]);
  const [categoriasComTotal, setCategoriasComTotal] = useState<CategoriaComTotal[]>([]);
  const [cartoes, setCartoes] = useState<Cartao[]>([]);
  const [cartaoSelecionado, setCartaoSelecionado] = useState<Cartao | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const carregarCategorias = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const data = await apiService.listarCategorias();
      setCategorias(data);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao carregar categorias');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const carregarCartoes = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await apiService.listarCartoes();
      setCartoes(data);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao carregar cartões');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const selecionarCartao = useCallback((cartao: Cartao | null) => {
    setCartaoSelecionado(cartao);
    if (cartao) {
      carregarCategoriasComTransacoes(cartao.idCartao);
    } else {
      setCategoriasComTotal([]);
    }
  }, []);

  const carregarCategoriasComTransacoes = useCallback(async (idCartao: number) => {
    setIsLoading(true);
    try {
      const [categoriasData, transacoesData] = await Promise.all([
        apiService.listarCategorias(),
        apiService.listarTransacoesPorCartao(idCartao),
      ]);

      const categoriasComTotais: CategoriaComTotal[] = categoriasData.map(cat => {
        const transacoesDaCategoria = transacoesData.filter(t => t.idCategoria === cat.idCategoria);
        const total = transacoesDaCategoria.reduce((sum, t) => sum + t.valor, 0);
        return {
          ...cat,
          total,
          transacoes: transacoesDaCategoria,
        };
      }).filter(cat => cat.total > 0);

      setCategoriasComTotal(categoriasComTotais);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao carregar dados');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const salvarCategoria = useCallback(async (data: CategoriaRequest): Promise<boolean> => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await apiService.salvarCategoria(data);
      await carregarCategorias();
      return true;
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao salvar categoria');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [carregarCategorias]);

  return (
    <CategoriaContext.Provider
      value={{
        categorias,
        categoriasComTotal,
        cartoes,
        cartaoSelecionado,
        isLoading,
        errorMessage,
        carregarCategorias,
        carregarCartoes,
        selecionarCartao,
        carregarCategoriasComTransacoes,
        salvarCategoria,
        clearError,
      }}>
      {children}
    </CategoriaContext.Provider>
  );
};

export const useCategoria = () => {
  const context = useContext(CategoriaContext);
  if (!context) {
    throw new Error('useCategoria must be used within a CategoriaProvider');
  }
  return context;
};

export default CategoriaContext;
