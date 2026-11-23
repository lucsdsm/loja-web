export interface LoginRequest {
  email: string;
  senha: string;
}

export interface User {
  nome: string;
  email: string;
}

export interface LoginResponse {
  accessToken: string;
}