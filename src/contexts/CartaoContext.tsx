import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { apiService } from '../services/api';
import { Cartao, CartaoRequest, Transacao } from '../models';

interface CartaoContextData {
  cartoes: Cartao[];
  cartaoSelecionado: Cartao | null;
  transacoesCartao: Transacao[];
  isLoading: boolean;
  errorMessage: string | null;
  carregarCartoes: () => Promise<void>;
  selecionarCartao: (cartao: Cartao | null) => void;
  carregarTransacoesCartao: (idCartao: number) => Promise<void>;
  salvarCartao: (data: CartaoRequest) => Promise<boolean>;
  excluirCartao: (idCartao: number) => Promise<{ ok: true } | { ok: false; error: string }>;
  clearError: () => void;
  calcularTotalGasto: () => number;
  calcularLimiteDisponivel: () => number;
}

const CartaoContext = createContext<CartaoContextData>({} as CartaoContextData);

interface CartaoProviderProps {
  children: ReactNode;
}

export const CartaoProvider: React.FC<CartaoProviderProps> = ({ children }) => {
  const [cartoes, setCartoes] = useState<Cartao[]>([]);
  const [cartaoSelecionado, setCartaoSelecionado] = useState<Cartao | null>(null);
  const [transacoesCartao, setTransacoesCartao] = useState<Transacao[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const carregarCartoes = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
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
      carregarTransacoesCartao(cartao.idCartao);
    } else {
      setTransacoesCartao([]);
    }
  }, []);

  const carregarTransacoesCartao = useCallback(async (idCartao: number) => {
    setIsLoading(true);
    try {
      const data = await apiService.listarTransacoesPorCartao(idCartao);
      setTransacoesCartao(data);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao carregar transações');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const salvarCartao = useCallback(async (data: CartaoRequest): Promise<boolean> => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await apiService.salvarCartao(data);
      await carregarCartoes();
      return true;
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao salvar cartão');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [carregarCartoes]);

  const excluirCartao = useCallback(
    async (idCartao: number): Promise<{ ok: true } | { ok: false; error: string }> => {
      setIsLoading(true);
      setErrorMessage(null);
      const id = idCartao;
      try {
        await apiService.excluirCartao(id);
        setCartaoSelecionado((current) =>
          current?.idCartao === id ? null : current
        );
        await carregarCartoes();
        return { ok: true };
      } catch (error: any) {
        const msg = error.response?.data?.message || 'Erro ao excluir cartão';
        setErrorMessage(msg);
        return { ok: false, error: msg };
      } finally {
        setIsLoading(false);
      }
    },
    [carregarCartoes]
  );

  const calcularTotalGasto = useCallback(() => {
    return transacoesCartao.reduce((total, t) => total + t.valor, 0);
  }, [transacoesCartao]);

  const calcularLimiteDisponivel = useCallback(() => {
    if (!cartaoSelecionado) return 0;
    return cartaoSelecionado.limiteTotal - calcularTotalGasto();
  }, [cartaoSelecionado, calcularTotalGasto]);

  return (
    <CartaoContext.Provider
      value={{
        cartoes,
        cartaoSelecionado,
        transacoesCartao,
        isLoading,
        errorMessage,
        carregarCartoes,
        selecionarCartao,
        carregarTransacoesCartao,
        salvarCartao,
        excluirCartao,
        clearError,
        calcularTotalGasto,
        calcularLimiteDisponivel,
      }}>
      {children}
    </CartaoContext.Provider>
  );
};

export const useCartao = () => {
  const context = useContext(CartaoContext);
  if (!context) {
    throw new Error('useCartao must be used within a CartaoProvider');
  }
  return context;
};

export default CartaoContext;
