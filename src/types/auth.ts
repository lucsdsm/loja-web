export interface LoginRequest {
  email: string;
  senha: string;
}

export interface User {
  id: number;
  nome: string;
  email: string;
  perfil: "CLIENTE" | "ADMIN";
  ativo: boolean;
}

export interface CadastroUsuario extends LoginRequest {
  nome: string;
}

export interface AtualizacaoUsuario {
  nome: string;
  email: string;
  senha: string | null;
  perfil: User["perfil"];
  ativo: boolean;
}

export interface LoginResponse {
  accessToken: string;
}
