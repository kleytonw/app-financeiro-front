import axios, { AxiosInstance, AxiosError } from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Usuario,
  LoginResponse,
  LoginRequest,
  CadastroRequest,
  GoogleLoginRequest,
  Cartao,
  CartaoRequest,
  Transacao,
  TransacaoRequest,
  GraficoPizzaItem,
  Categoria,
  CategoriaRequest,
  Dependente,
  DependenteRequest,
} from '../models';

// URLs da API
const DEV_URL = 'http://localhost:5000';
const PROD_URL = 'https://app-financeiro-fphafveffahqesgg.brazilsouth-01.azurewebsites.net';

// Altere para DEV_URL quando estiver desenvolvendo localmente
const BASE_URL = DEV_URL;

const TOKEN_KEY = '@AppFinanceiro:token';

class ApiService {
  private api: AxiosInstance;

  constructor() {
    this.api = axios.create({
      baseURL: DEV_URL,
      timeout: 30000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para adicionar token em todas as requisições
    this.api.interceptors.request.use(
      async (config) => {
        const token = await this.getToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Interceptor para tratar erros
    this.api.interceptors.response.use(
      (response) => response,
      (error: AxiosError) => {
        if (error.response?.status === 401) {
          this.removeToken();
        }
        return Promise.reject(error);
      }
    );
  }

  // Token Management
  async getToken(): Promise<string | null> {
    return await AsyncStorage.getItem(TOKEN_KEY);
  }

  async setToken(token: string): Promise<void> {
    await AsyncStorage.setItem(TOKEN_KEY, token);
  }

  async removeToken(): Promise<void> {
    await AsyncStorage.removeItem(TOKEN_KEY);
  }

  async hasToken(): Promise<boolean> {
    const token = await this.getToken();
    return token !== null;
  }

  // ==================== AUTENTICAÇÃO ====================

  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await this.api.post<LoginResponse>('/api/usuario/login', data);
    await this.setToken(response.data.token);
    return response.data;
  }

  async loginGoogle(data: GoogleLoginRequest): Promise<LoginResponse> {
    const response = await this.api.post<LoginResponse>('/api/usuario/google', data);
    await this.setToken(response.data.token);
    return response.data;
  }

  async cadastrar(data: CadastroRequest): Promise<LoginResponse> {
    const response = await this.api.post<LoginResponse>('/api/usuario/cadastrar', data);
    await this.setToken(response.data.token);
    return response.data;
  }

  async getPerfil(): Promise<Usuario> {
    const response = await this.api.get<Usuario>('/api/usuario/perfil');
    return response.data;
  }

  async logout(): Promise<void> {
    await this.removeToken();
  }

  // ==================== CARTÕES ====================

  async listarCartoes(): Promise<Cartao[]> {
    const response = await this.api.get<Cartao[]>('/api/cartao/listar');
    return response.data;
  }

  async obterCartao(id: number): Promise<Cartao> {
    const response = await this.api.get<Cartao>(`/api/cartao/obter?id=${id}`);
    return response.data;
  }

  async salvarCartao(data: CartaoRequest): Promise<Cartao> {
    const response = await this.api.post<Cartao>('/api/cartao/salvar', data);
    return response.data;
  }

  async excluirCartao(idCartao: number): Promise<void> {
    await this.api.get<void>(`/api/cartao/excluir?id=${idCartao}`);
  }

  // ==================== DEPENDENTES ====================

  async listarDependentes(): Promise<Dependente[]> {
    const response = await this.api.get<Dependente[]>('/api/dependente/listar');
    return response.data;
  }

  async salvarDependente(data: DependenteRequest): Promise<Dependente> {
    const response = await this.api.post<Dependente>('/api/dependente/salvar', data);
    return response.data;
  }

  // ==================== CATEGORIAS ====================

  async listarCategorias(): Promise<Categoria[]> {
    const response = await this.api.get<Categoria[]>('/api/categoria/listar');
    return response.data;
  }

  async salvarCategoria(data: CategoriaRequest): Promise<Categoria> {
    const response = await this.api.post<Categoria>('/api/categoria/salvar', data);
    return response.data;
  }

  // ==================== TRANSAÇÕES ====================

  async listarTransacoesPorMes(mes: number, ano: number): Promise<Transacao[]> {
    const response = await this.api.get<Transacao[]>(
      `/api/transacao/listarPorMes?mes=${mes}&ano=${ano}`
    );
    return response.data;
  }

  /**
   * Gráfico de pizza: totais por dependente no mês.
   * O backend deve filtrar transações ativas pelo mês/ano (ajuste a action se ainda não existir).
   */
  async obterGraficoPizzaPorMes(mes: number, ano: number): Promise<{ totalMes: number; dependentes: GraficoPizzaItem[] }> {
    const response = await this.api.get<any>(
      `/api/resumo/grafico-pizza?mes=${mes}&ano=${ano}`
    );
    const data = response.data;
    const dependentes = (data.dependentes ?? []).map((row: any) => ({
      nomeDependente: String(row.nomeDependente ?? row.NomeDependente ?? ''),
      totalGasto: Number(row.totalGasto ?? row.TotalGasto ?? 0),
    }));
    return { totalMes: Number(data.totalMes ?? 0), dependentes };
  }

  async listarTransacoesPorCartao(idCartao: number): Promise<Transacao[]> {
    const response = await this.api.get<Transacao[]>(
      `/api/transacao/listar-por-cartao?idCartao=${idCartao}`
    );
    return response.data;
  }

  async listarTransacoesPorDependente(idDependente: number): Promise<Transacao[]> {
    const response = await this.api.get<Transacao[]>(
      `/api/transacao/listar-por-dependente?idDependente=${idDependente}`
    );
    return response.data;
  }

  async listarTransacoesPorCategoria(idCategoria: number): Promise<Transacao[]> {
    const response = await this.api.get<Transacao[]>(
      `/api/transacao/listar-por-categoria?idCategoria=${idCategoria}`
    );
    return response.data;
  }

  async salvarTransacao(data: TransacaoRequest): Promise<Transacao> {
    const response = await this.api.post<Transacao>('/api/transacao/salvar', data);
    return response.data;
  }
}

export const apiService = new ApiService();
export default apiService;
