import { useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { Link } from "react-router-dom";
import Header from "../../components/Header/Header.tsx";
import { authService } from "../../services/authService";
import "../Login/Login.css";

export default function Cadastro() {
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [concluido, setConcluido] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (enviando) return;
    const dados = new FormData(evento.currentTarget);
    const nome = String(dados.get("nome") ?? "").trim();
    const email = String(dados.get("email") ?? "").trim();
    const senha = String(dados.get("senha") ?? "");
    const confirmacao = String(dados.get("confirmacao") ?? "");
    setErro("");
    if (!nome) {
      setErro("Informe seu nome.");
      return;
    }
    if (senha !== confirmacao) {
      setErro("As senhas não coincidem.");
      return;
    }
    if (new TextEncoder().encode(senha).length > 72) {
      setErro("A senha deve ter no máximo 72 bytes em UTF-8.");
      return;
    }
    setEnviando(true);
    try {
      await authService.cadastrar({ nome, email, senha });
      setConcluido(true);
    } catch (falha) {
      if (isAxiosError(falha) && falha.response?.status === 409) {
        setErro("Este e-mail já está cadastrado.");
      } else if (isAxiosError(falha) && !falha.response) {
        setErro("Não foi possível conectar ao servidor.");
      } else if (isAxiosError(falha) && falha.response?.status === 400) {
        setErro("Confira os dados informados e tente novamente.");
      } else {
        setErro("Não foi possível criar sua conta. Tente novamente.");
      }
    } finally {
      setEnviando(false);
    }
  }

  return <>
    <Header />
    <main className="login-page">
      <div className="login-card">
        <div className="login-heading">
          <span className="login-eyebrow">BEM-VINDO</span>
          <h1>Crie sua conta.</h1>
          <p>Cadastre-se para agendar test-drives e acompanhar suas reservas.</p>
        </div>
        {concluido ? <div role="status" className="form-success">
          Conta criada com sucesso. <Link to="/login">Entre na sua conta</Link> para continuar.
        </div> : <form className="login-form" onSubmit={enviar}>
          <div className="form-group">
            <label htmlFor="cadastro-nome">Nome</label>
            <input id="cadastro-nome" name="nome" autoComplete="name" maxLength={120} required />
          </div>
          <div className="form-group">
            <label htmlFor="cadastro-email">E-mail</label>
            <input id="cadastro-email" name="email" type="email" autoComplete="email" maxLength={254} required />
          </div>
          <div className="form-group">
            <label htmlFor="cadastro-senha">Senha</label>
            <input id="cadastro-senha" name="senha" type="password" autoComplete="new-password" minLength={7} maxLength={72} required />
            <small>Use pelo menos 7 caracteres e no máximo 72 bytes em UTF-8.</small>
          </div>
          <div className="form-group">
            <label htmlFor="cadastro-confirmacao">Confirme a senha</label>
            <input id="cadastro-confirmacao" name="confirmacao" type="password" autoComplete="new-password" minLength={7} maxLength={72} required />
          </div>
          {erro && <p className="form-error" role="alert">{erro}</p>}
          <button className="login-submit" type="submit" disabled={enviando}>
            {enviando ? "Criando conta..." : "Criar conta"}<span aria-hidden="true">→</span>
          </button>
        </form>}
        {!concluido && <p className="login-register">Já possui uma conta? <Link to="/login">Entrar</Link></p>}
        <Link to="/" className="back-home">← Voltar ao início</Link>
      </div>
    </main>
  </>;
}
