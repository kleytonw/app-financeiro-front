export interface Usuario {
  idUsuario: number;
  nome: string;
  email: string;
  telefone?: string;
  foto?: string;
  emailConfirmado: boolean;
  possuiGoogle: boolean;
  situacao: string;
}

export interface LoginResponse {
  idUsuario: number;
  nome: string;
  email: string;
  token: string;
}

export interface CadastroRequest {
  nome: string;
  email: string;
  telefone?: string;
  senha: string;
}

export interface LoginRequest {
  email: string;
  senha: string;
}

export interface GoogleLoginRequest {
  googleToken: string;
}
