import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { apiService } from '../services/api';
import { Usuario, LoginResponse, LoginRequest, CadastroRequest } from '../models';

interface AuthContextData {
  user: Usuario | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  errorMessage: string | null;
  login: (data: LoginRequest) => Promise<boolean>;
  loginGoogle: (idToken: string) => Promise<boolean>;
  cadastrar: (data: CadastroRequest) => Promise<boolean>;
  logout: () => Promise<void>;
  loadUser: () => Promise<void>;
  checkAuth: () => Promise<boolean>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<Usuario | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setErrorMessage(null);
  }, []);

  const checkAuth = useCallback(async (): Promise<boolean> => {
    try {
      const hasToken = await apiService.hasToken();
      if (hasToken) {
        const perfil = await apiService.getPerfil();
        setUser(perfil);
        return true;
      }
      return false;
    } catch (error) {
      await apiService.removeToken();
      return false;
    }
  }, []);

  const loadUser = useCallback(async () => {
    setIsLoading(true);
    try {
      const perfil = await apiService.getPerfil();
      setUser(perfil);
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao carregar usuário');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const login = useCallback(async (data: LoginRequest): Promise<boolean> => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await apiService.login(data);
      setUser({
        idUsuario: response.idUsuario,
        nome: response.nome,
        email: response.email,
        emailConfirmado: true,
        possuiGoogle: false,
        situacao: 'Ativo',
      });
      return true;
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Email ou senha inválidos');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loginGoogle = useCallback(async (idToken: string): Promise<boolean> => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await apiService.loginGoogle({ googleToken: idToken });
      setUser({
        idUsuario: response.idUsuario,
        nome: response.nome,
        email: response.email,
        emailConfirmado: true,
        possuiGoogle: true,
        situacao: 'Ativo',
      });
      return true;
    } catch (error: any) {
      console.log('Google login error:', JSON.stringify(error.response?.data), error.response?.status);
      setErrorMessage(error.response?.data?.message || 'Erro ao fazer login com Google');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const cadastrar = useCallback(async (data: CadastroRequest): Promise<boolean> => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const response = await apiService.cadastrar(data);
      setUser({
        idUsuario: response.idUsuario,
        nome: response.nome,
        email: response.email,
        emailConfirmado: false,
        possuiGoogle: false,
        situacao: 'Ativo',
      });
      return true;
    } catch (error: any) {
      setErrorMessage(error.response?.data?.message || 'Erro ao criar conta');
      return false;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const logout = useCallback(async () => {
    setIsLoading(true);
    try {
      await apiService.logout();
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        errorMessage,
        login,
        loginGoogle,
        cadastrar,
        logout,
        loadUser,
        checkAuth,
        clearError,
      }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export default AuthContext;
