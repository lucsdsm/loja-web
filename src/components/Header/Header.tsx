import { Link, NavLink } from "react-router-dom";

import { useHeader } from "./Header.ts";
import "./Header.css";

export default function Header() {
  const { user, isAuthenticated, handleLogout } = useHeader();

  return (
    <header className="header">
      <div className="container header-content">
        <Link to="/" className="logo">
          web<span>-auto.</span>
        </Link>

        <nav className="header-nav">
          <NavLink to="/">Início</NavLink>
          <NavLink to="/veiculos">Veículos</NavLink>
          <Link to="/#sobre">Sobre nós</Link>
        </nav>

        <div className="header-actions">
          {user?.perfil === "ADMIN" && <NavLink to="/admin" className="header-admin">Painel admin</NavLink>}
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
