import { createContext, useContext, useState } from "react";
import { authService } from "../services/authService";
import type { LoginRequest, User } from "../types/auth";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function useAuthProvider() {
  const [user, setUser] = useState<User | null>(() =>
    authService.isAuthenticated() ? authService.getUser() : null,
  );

  async function login(credentials: LoginRequest) {
    setUser(await authService.login(credentials));
  }

  function logout() {
    authService.logout();
    setUser(null);
  }

  return { user, isAuthenticated: !!user, login, logout };
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth deve ser utilizado dentro do AuthProvider");
  }

  return context;
}
