export interface LoginRequest {
  email: string;
  senha: string;
}

export interface User {
  id: number;
  nome: string;
  email: string;
  perfil: "CLIENTE" | "ADMIN";
}

export interface CadastroUsuario extends LoginRequest {
  nome: string;
}

export interface LoginResponse {
  accessToken: string;
}
