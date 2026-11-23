import { Link, Navigate } from "react-router-dom";
import Header from "../../components/Header/Header.tsx";
import Footer from "../../components/Footer/Footer.tsx";
import { useAdmin } from "./Admin.ts";
import "./Admin.css";

export default function Admin() {
  const { isAuthenticated, isAdmin, anoMaximo, limitesFotos, usuario, veiculo } = useAdmin();

  if (!isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <>
      <Header />
      <main className="admin-page">
        <div className="container">
          <h1>Painel administrativo</h1>
          {isAdmin ? (
            <div className="admin-grid">
              <form className="admin-form" onSubmit={usuario.enviar}>
                <h2>Adicionar usuário</h2>
                <fieldset disabled={usuario.enviando}>
                  <label>Nome<input name="nome" maxLength={120} required /></label>
                  <label>E-mail<input name="email" type="email" maxLength={254} required /></label>
                  <label>Senha<input name="senha" type="password" minLength={8} maxLength={72} autoComplete="new-password" required /></label>
                  <button type="submit">{usuario.enviando ? "Cadastrando…" : "Cadastrar usuário"}</button>
                </fieldset>
                {usuario.mensagem && (
                  <p className={`admin-mensagem ${usuario.mensagem.tipo}`} role={usuario.mensagem.tipo === "erro" ? "alert" : "status"}>
                    {usuario.mensagem.texto}
                  </p>
                )}
              </form>
              <form className="admin-form" onSubmit={veiculo.enviar}>
                <h2>Adicionar veículo</h2>
                <fieldset disabled={veiculo.enviando} className="admin-campos-veiculo">
                  <label>Marca<input name="marca" maxLength={80} required /></label>
                  <label>Modelo<input name="modelo" maxLength={120} required /></label>
                  <label>Ano de fabricação<input name="anoFabricacao" type="number" min={1886} max={anoMaximo} required /></label>
                  <label>Ano-modelo<input name="anoModelo" type="number" min={1886} max={anoMaximo} required /></label>
                  <label>Cor<input name="cor" maxLength={50} required /></label>
                  <label>Quilometragem<input name="quilometragem" type="number" min={0} max={2147483647} required /></label>
                  <label>Combustível<input name="combustivel" maxLength={30} required /></label>
                  <label>Transmissão<input name="transmissao" maxLength={30} required /></label>
                  <label>Preço (R$)<input name="preco" type="number" min="0.01" max="9999999999999.99" step="0.01" required /></label>
                  <label>Situação
                    <select name="situacao" defaultValue="DISPONIVEL" required>
                      <option value="DISPONIVEL">Disponível</option>
                      <option value="VENDIDO">Vendido</option>
                      <option value="INATIVO">Inativo</option>
                    </select>
                  </label>
                  <label className="admin-linha">Descrição<textarea name="descricao" rows={4} maxLength={10000} required /></label>
                  <label className="admin-linha">
                    Fotos do veículo
                    <input name="fotos" type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" multiple required aria-describedby="admin-fotos-ajuda" />
                    <small id="admin-fotos-ajuda">Selecione pelo menos uma foto JPEG ou PNG. A primeira será a principal. {limitesFotos}</small>
                  </label>
                  <button type="submit">{veiculo.enviando ? "Cadastrando…" : "Cadastrar veículo"}</button>
                </fieldset>
                {veiculo.mensagem && (
                  <p className={`admin-mensagem ${veiculo.mensagem.tipo}`} role={veiculo.mensagem.tipo === "erro" ? "alert" : "status"}>
                    {veiculo.mensagem.texto}
                    {veiculo.mensagem.veiculoId && <> <Link to={`/veiculos/${veiculo.mensagem.veiculoId}`}>Ver veículo</Link></>}
                  </p>
                )}
              </form>
            </div>
          ) : (
            <div className="admin-form">
              <p role="alert">Esta página é restrita a administradores.</p>
            </div>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
