import { Link } from "react-router-dom";

import Header from "../../components/Header/Header.tsx";

import { useLogin } from "./Login.ts";
import "./Login.css";

export default function Login() {
  const { email, setEmail, password, setPassword, error, loading, handleSubmit } = useLogin();

  return (
    <>
      <Header />

      <main className="login-page">
        <div className="login-card">
          <div className="login-heading">
            <span className="login-eyebrow">
              BEM-VINDO DE VOLTA
            </span>

            <h1>Acesse sua conta.</h1>

            <p>
              Entre com suas credenciais para continuar.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="login-form">
            <div className="form-group">
              <label htmlFor="email">E-mail</label>
              <input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="password">Senha</label>
              <input
                id="password"
                type="password"
                placeholder="Digite sua senha"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}

            <button
              type="submit"
              className="login-submit"
              disabled={loading}
            >
              {loading ? "Entrando..." : "Entrar na minha conta"}
              <span aria-hidden="true">→</span>
            </button>
          </form>

          <p className="login-register">
            Ainda não possui uma conta?{" "}
            <Link to="/cadastro">Crie sua conta</Link>
          </p>

          <Link to="/" className="back-home">
            ← Voltar ao início
          </Link>
        </div>
      </main>
    </>
  );
}
