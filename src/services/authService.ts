import { api } from "./api";

import type {
  LoginRequest,
  LoginResponse,
} from "../types/auth";

import {
  saveToken,
  removeToken,
  getToken,
} from "../utils/tokenStorage";

export const authService = {
  async login(credentials: LoginRequest): Promise<LoginResponse> {
    const response = await api.post<LoginResponse>(
      "/auth/login",
      credentials
    );

    saveToken(response.data.token);

    return response.data;
  },

  logout(): void {
    removeToken();
  },

  isAuthenticated(): boolean {
    return !!getToken();
  },
};