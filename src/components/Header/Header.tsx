import { Link, NavLink } from "react-router-dom";
import "./Header.css";

export default function Header() {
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

        <Link to="/login" className="header-login">
          Entrar <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </header>
  );
}