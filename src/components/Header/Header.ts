import { useNavigate } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext.ts";

export function useHeader() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return { user, isAuthenticated, handleLogout };
}
