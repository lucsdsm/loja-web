import { useState, type FormEvent } from "react";
import { Link, Navigate } from "react-router-dom";
import Header from "../../components/Header/Header.tsx";
import Footer from "../../components/Footer/Footer.tsx";
import type { User } from "../../types/auth.ts";
import type { Veiculo } from "../../types/veiculo.ts";
import { dadosVeiculo, useAdmin } from "./Admin.ts";
import "./Admin.css";

function Mensagem({ mensagem }: { mensagem?: { tipo: "sucesso" | "erro"; texto: string } }) {
  if (!mensagem) return null;
  return <p className={`admin-mensagem ${mensagem.tipo}`} role={mensagem.tipo === "erro" ? "alert" : "status"}>{mensagem.texto}</p>;
}

function CamposVeiculo({ veiculo, anoMaximo }: { veiculo?: Veiculo; anoMaximo: number }) {
  return (
    <>
      <label>Marca<input name="marca" defaultValue={veiculo?.marca} maxLength={80} required /></label>
      <label>Modelo<input name="modelo" defaultValue={veiculo?.modelo} maxLength={120} required /></label>
      <label>Ano de fabricação<input name="anoFabricacao" defaultValue={veiculo?.anoFabricacao} type="number" min={1886} max={anoMaximo} required /></label>
      <label>Ano-modelo<input name="anoModelo" defaultValue={veiculo?.anoModelo} type="number" min={1886} max={anoMaximo} required /></label>
      <label>Cor<input name="cor" defaultValue={veiculo?.cor} maxLength={50} required /></label>
      <label>Quilometragem<input name="quilometragem" defaultValue={veiculo?.quilometragem} type="number" min={0} max={2147483647} required /></label>
      <label>Combustível<input name="combustivel" defaultValue={veiculo?.combustivel} maxLength={30} required /></label>
      <label>Transmissão<input name="transmissao" defaultValue={veiculo?.transmissao} maxLength={30} required /></label>
      <label>Preço (R$)<input name="preco" defaultValue={veiculo?.preco} type="number" min="0.01" max="9999999999999.99" step="0.01" required /></label>
      <label>Situação
        <select name="situacao" defaultValue={veiculo?.situacao ?? "DISPONIVEL"} required>
          <option value="DISPONIVEL">Disponível</option>
          <option value="VENDIDO">Vendido</option>
          <option value="INATIVO">Inativo</option>
        </select>
      </label>
      <label className="admin-linha">Descrição<textarea name="descricao" defaultValue={veiculo?.descricao} rows={4} maxLength={10000} required /></label>
    </>
  );
}

function EditarUsuario({ usuario, usuarioLogado, processando, salvar, excluir }: {
  usuario: User;
  usuarioLogado?: User | null;
  processando: boolean;
  salvar: ReturnType<typeof useAdmin>["atualizarUsuario"];
  excluir: ReturnType<typeof useAdmin>["excluirUsuario"];
}) {
  const propriaConta = usuario.id === usuarioLogado?.id;

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    salvar(usuario.id, {
      nome: String(dados.get("nome") ?? "").trim(),
      email: String(dados.get("email") ?? "").trim(),
      senha: String(dados.get("senha") ?? "").trim() || null,
      perfil: String(dados.get("perfil")) as User["perfil"],
      ativo: dados.get("ativo") === "true",
    });
  }

  return (
    <form className="admin-item" onSubmit={enviar}>
      <div className="admin-item-titulo"><h3>{usuario.nome}</h3><span>#{usuario.id}</span></div>
      <fieldset disabled={processando}>
        <label>Nome<input name="nome" defaultValue={usuario.nome} maxLength={120} required /></label>
        <label>E-mail<input name="email" type="email" defaultValue={usuario.email} maxLength={254} required /></label>
        <label>Nova senha<input name="senha" type="password" minLength={8} maxLength={72} placeholder="Manter a senha atual" autoComplete="new-password" /></label>
        <label>Perfil
          <select name="perfil" defaultValue={usuario.perfil} disabled={propriaConta}>
            <option value="CLIENTE">Cliente</option><option value="ADMIN">Administrador</option>
          </select>
          {propriaConta && <input type="hidden" name="perfil" value={usuario.perfil} />}
        </label>
        <label>Status
          <select name="ativo" defaultValue={String(usuario.ativo)} disabled={propriaConta}>
            <option value="true">Ativo</option><option value="false">Inativo</option>
          </select>
          {propriaConta && <input type="hidden" name="ativo" value="true" />}
        </label>
        <div className="admin-acoes">
          <button type="submit">Salvar alterações</button>
          <button type="button" className="perigo" disabled={propriaConta} onClick={() => {
            if (window.confirm(`Excluir o usuário ${usuario.nome}?`)) excluir(usuario.id);
          }}>Excluir</button>
        </div>
      </fieldset>
    </form>
  );
}

function EditarVeiculo({ veiculo, anoMaximo, processando, salvar, excluir }: {
  veiculo: Veiculo;
  anoMaximo: number;
  processando: boolean;
  salvar: ReturnType<typeof useAdmin>["atualizarVeiculo"];
  excluir: ReturnType<typeof useAdmin>["excluirVeiculo"];
}) {
  return (
    <form className="admin-item" onSubmit={(evento) => {
      evento.preventDefault();
      salvar(veiculo.id, dadosVeiculo(new FormData(evento.currentTarget)));
    }}>
      <div className="admin-item-titulo">
        <h3>{veiculo.marca} {veiculo.modelo}</h3>
        <Link to={`/veiculos/${veiculo.id}`}>Ver anúncio</Link>
      </div>
      <fieldset className="admin-campos-veiculo" disabled={processando}>
        <CamposVeiculo veiculo={veiculo} anoMaximo={anoMaximo} />
        <div className="admin-acoes admin-linha">
          <button type="submit">Salvar alterações</button>
          <button type="button" className="perigo" onClick={() => {
            if (window.confirm(`Excluir ${veiculo.marca} ${veiculo.modelo} e todas as suas fotos?`)) excluir(veiculo.id);
          }}>Excluir</button>
        </div>
      </fieldset>
    </form>
  );
}

export default function Admin() {
  const painel = useAdmin();
  const [secao, setSecao] = useState<"gestao" | "cadastro">("gestao");
  if (!painel.isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <><Header /><main className="admin-page"><div className="container">
      <h1>Painel administrativo</h1>
      {painel.isAdmin ? <>
        <nav className="admin-abas" aria-label="Seções do painel">
          <button className={secao === "gestao" ? "ativa" : ""} onClick={() => setSecao("gestao")}>Gerenciar cadastros</button>
          <button className={secao === "cadastro" ? "ativa" : ""} onClick={() => setSecao("cadastro")}>Novos cadastros</button>
        </nav>

        {secao === "gestao" ? <section className="admin-gestao">
          <Mensagem mensagem={painel.mensagemGestao} />
          {painel.carregando ? <p className="admin-carregando" role="status">Carregando cadastros…</p> : <>
            <div className="admin-lista-cabecalho"><h2>Usuários</h2><span>{painel.usuarios.length} cadastrados</span></div>
            <div className="admin-lista">
              {painel.usuarios.map((usuario) => <EditarUsuario key={usuario.id} usuario={usuario} usuarioLogado={painel.user} processando={painel.processando === `usuario-${usuario.id}`} salvar={painel.atualizarUsuario} excluir={painel.excluirUsuario} />)}
            </div>
            <div className="admin-lista-cabecalho"><h2>Veículos</h2><span>{painel.veiculos.length} cadastrados</span></div>
            <div className="admin-lista">
              {painel.veiculos.map((veiculo) => <EditarVeiculo key={veiculo.id} veiculo={veiculo} anoMaximo={painel.anoMaximo} processando={painel.processando === `veiculo-${veiculo.id}`} salvar={painel.atualizarVeiculo} excluir={painel.excluirVeiculo} />)}
              {!painel.veiculos.length && <p className="admin-vazio">Nenhum veículo cadastrado.</p>}
            </div>
          </>}
        </section> : <div className="admin-grid">
          <form className="admin-form" onSubmit={painel.usuario.enviar}>
            <h2>Adicionar usuário</h2><fieldset disabled={painel.usuario.enviando}>
              <label>Nome<input name="nome" maxLength={120} required /></label>
              <label>E-mail<input name="email" type="email" maxLength={254} required /></label>
              <label>Senha<input name="senha" type="password" minLength={8} maxLength={72} autoComplete="new-password" required /></label>
              <button type="submit">{painel.usuario.enviando ? "Cadastrando…" : "Cadastrar usuário"}</button>
            </fieldset><Mensagem mensagem={painel.usuario.mensagem} />
          </form>
          <form className="admin-form" onSubmit={painel.veiculo.enviar}>
            <h2>Adicionar veículo</h2><fieldset disabled={painel.veiculo.enviando} className="admin-campos-veiculo">
              <CamposVeiculo anoMaximo={painel.anoMaximo} />
              <label className="admin-linha">Fotos do veículo<input name="fotos" type="file" accept="image/jpeg,image/png,.jpg,.jpeg,.png" multiple required /><small>Selecione ao menos uma foto. A primeira será a principal. {painel.limitesFotos}</small></label>
              <button type="submit">{painel.veiculo.enviando ? "Cadastrando…" : "Cadastrar veículo"}</button>
            </fieldset><Mensagem mensagem={painel.veiculo.mensagem} />
          </form>
        </div>}
      </> : <div className="admin-form"><p role="alert">Esta página é restrita a administradores.</p></div>}
    </div></main><Footer /></>
  );
}
