import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import Header from "../../components/Header/Header";
import "./Login.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Preencha todos os campos.");
      return;
    }

    setError("Autenticação ainda não conectada à API.");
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
                onChange={(event) => setEmail(event.target.value)}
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
                onChange={(event) => setPassword(event.target.value)}
                required
              />
            </div>

            {error && <p className="form-error">{error}</p>}

            <button type="submit" className="login-submit">
              Entrar na minha conta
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