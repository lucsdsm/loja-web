import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import axios from "axios";

import Header from "../../components/Header/Header";
import { authService } from "../../services/authService";

import "./Login.css";

export default function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      await authService.login({
        email,
        senha: password,
      });

      navigate("/");
    } catch (err) {
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 401) {
          setError("E-mail ou senha incorretos.");
        } else if (err.response?.status === 403) {
          setError("Acesso não autorizado.");
        } else if (!err.response) {
          setError("Não foi possível conectar ao servidor.");
        } else {
          setError("Erro ao realizar login. Tente novamente.");
        }
      } else {
        setError("Ocorreu um erro inesperado.");
      }
    } finally {
      setLoading(false);
    }
  }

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
            <span>Cadastro em breve</span>
          </p>

          <Link to="/" className="back-home">
            ← Voltar ao início
          </Link>
        </div>
      </main>
    </>
  );
}