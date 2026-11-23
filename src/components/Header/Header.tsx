import { Link, NavLink, useNavigate } from "react-router-dom";

import { useAuth } from "../../contexts/AuthContext";

import "./Header.css";

export default function Header() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="header">
      <div className="container header-content">
        <Link to="/" className="logo">
          web<span>-auto.</span>
        </Link>

        <nav className="header-nav">
          <NavLink to="/">Início</NavLink>
          <Link to="/#sobre">Sobre nós</Link>
        </nav>

        <div className="header-actions">
          {isAuthenticated && user ? (
            <>
              <span className="header-username">
                Olá, <strong>{user.nome.split(" ")[0]}</strong>
              </span>

              <button
                type="button"
                className="header-logout"
                onClick={handleLogout}
              >
                Sair
              </button>
            </>
          ) : (
            <Link to="/login" className="header-login">
              Entrar
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}