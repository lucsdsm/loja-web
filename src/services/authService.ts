import { api } from "./api";
import type {
  LoginRequest,
  LoginResponse,
  User,
  CadastroUsuario,
} from "../types/auth";

import {
  getToken,
  saveToken,
  removeToken,
} from "../utils/tokenStorage";

const USER_KEY = "autoprime_user";

export const authService = {
  async cadastrar(dados: CadastroUsuario): Promise<User> {
    const { data } = await api.post<User>("/auth/cadastro", dados);
    return data;
  },

  async login(credentials: LoginRequest): Promise<User> {
    const response = await api.post<LoginResponse>(
      "/auth/login",
      credentials
    );

    const { accessToken } = response.data;
    const { data: user } = await api.get<User>("/usuarios/me", {
      headers: { Authorization: `Bearer ${accessToken}` },
    });

    saveToken(accessToken);
    sessionStorage.setItem(USER_KEY, JSON.stringify(user));

    return user;
  },

  getUser(): User | null {
    const storedUser = sessionStorage.getItem(USER_KEY);

    if (!storedUser) return null;

    try {
      return JSON.parse(storedUser) as User;
    } catch {
      return null;
    }
  },

  logout(): void {
    removeToken();
    sessionStorage.removeItem(USER_KEY);
  },

  isAuthenticated(): boolean {
    return !!getToken();
  },
};
