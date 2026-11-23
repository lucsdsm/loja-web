import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import { authService } from "../services/authService";

import type {
  User,
  LoginRequest,
} from "../types/auth";

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  login: (credentials: LoginRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(
  undefined
);

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<User | null>(() => {
    if (!authService.isAuthenticated()) {
      return null;
    }

    return authService.getUser();
  });

  async function login(credentials: LoginRequest) {
    setUser(await authService.login(credentials));
  }

  function logout() {
    authService.logout();
    setUser(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth deve ser utilizado dentro do AuthProvider"
    );
  }

  return context;
}