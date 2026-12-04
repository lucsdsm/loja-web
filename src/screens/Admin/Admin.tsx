import { useEffect, useState, type FormEvent, type ReactNode } from "react";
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

const ITENS_POR_PAGINA = 8;
const normalizar = (texto: string) => texto.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function ListaCadastros<T extends { id: number }>({ titulo, itens, pesquisar, resumo, renderizar }: {
  titulo: string;
  itens: T[];
  pesquisar: (item: T) => string;
  resumo: (item: T) => ReactNode;
  renderizar: (item: T) => ReactNode;
}) {
  const [busca, setBusca] = useState("");
  const [pagina, setPagina] = useState(1);
  const termo = normalizar(busca.trim());
  const filtrados = itens.filter((item) => normalizar(pesquisar(item)).includes(termo));
  const totalPaginas = Math.max(1, Math.ceil(filtrados.length / ITENS_POR_PAGINA));
  const paginaAtual = Math.min(pagina, totalPaginas);
  const visiveis = filtrados.slice((paginaAtual - 1) * ITENS_POR_PAGINA, paginaAtual * ITENS_POR_PAGINA);

  return <section className="admin-cadastros" aria-label={titulo}>
    <div className="admin-lista-cabecalho"><h2>{titulo}</h2><span>{itens.length} cadastrados</span></div>
    <label className="admin-busca">Buscar {titulo.toLowerCase()}
      <input type="search" value={busca} onChange={(evento) => { setBusca(evento.target.value); setPagina(1); }}
        placeholder={titulo === "Usuários" ? "Nome ou e-mail" : "Marca ou modelo"} />
    </label>
    <p className="admin-contagem" aria-live="polite">{filtrados.length} {filtrados.length === 1 ? "resultado" : "resultados"}</p>
    {visiveis.length ? <div className="admin-lista">
      {visiveis.map((item) => <details className="admin-registro" key={item.id}>
        <summary>{resumo(item)}<span className="admin-registro-acao">Editar</span></summary>
        {renderizar(item)}
      </details>)}
    </div> : <p className="admin-vazio">{itens.length ? "Nenhum registro encontrado para esta busca." : "Nenhum registro cadastrado."}</p>}
    {totalPaginas > 1 && <nav className="admin-paginacao" aria-label={`Paginação de ${titulo.toLowerCase()}`}>
      <button type="button" disabled={paginaAtual === 1} onClick={() => setPagina(paginaAtual - 1)}>Anterior</button>
      <span>Página {paginaAtual} de {totalPaginas}</span>
      <button type="button" disabled={paginaAtual === totalPaginas} onClick={() => setPagina(paginaAtual + 1)}>Próxima</button>
    </nav>}
  </section>;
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
        <label>Nova senha<input name="senha" type="password" minLength={7} maxLength={72} placeholder="Manter a senha atual" autoComplete="new-password" /></label>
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
          <button type="button" className="perigo" disabled={veiculo.situacao === "INATIVO"} onClick={() => {
            if (window.confirm(`Desativar ${veiculo.marca} ${veiculo.modelo}? O veículo sairá do catálogo. Fotos e agendamentos existentes serão mantidos.`)) excluir(veiculo.id);
          }}>Desativar</button>
        </div>
      </fieldset>
    </form>
  );
}

function AgendaTestDrive({ painel }: { painel: ReturnType<typeof useAdmin> }) {
  const veiculosDisponiveis = painel.veiculos.filter((veiculo) => veiculo.situacao === "DISPONIVEL");
  const clientes = painel.usuarios.filter((usuario) => usuario.ativo && usuario.perfil === "CLIENTE");
  const [veiculoId, setVeiculoId] = useState(0);
  const [agora, setAgora] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setAgora(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!veiculoId && veiculosDisponiveis.length) setVeiculoId(veiculosDisponiveis[0].id);
  }, [veiculoId, veiculosDisponiveis]);

  useEffect(() => {
    const controller = new AbortController();
    painel.consultarHorarios(veiculoId, painel.dataAgenda, controller.signal);
    return () => controller.abort();
  }, [veiculoId, painel.dataAgenda, painel.agendamentos]);

  function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    painel.agendarTestDrive({
      usuarioId: Number(dados.get("usuarioId")),
      veiculoId: Number(dados.get("veiculoId")),
      inicio: `${painel.dataAgenda}T${dados.get("horario")}:00`,
    });
  }

  const hora = (valor: string) => valor.slice(11, 16);

  return <section className="admin-agenda">
    <form className="admin-form admin-agendamento-form" onSubmit={enviar}>
      <h2>Agendar test-drive</h2>
      <fieldset disabled={painel.agendando}>
        <label>Cliente<select name="usuarioId" required>
          <option value="">Selecione</option>
          {clientes.map((usuario) => <option key={usuario.id} value={usuario.id}>{usuario.nome} — {usuario.email}</option>)}
        </select></label>
        <label>Veículo<select name="veiculoId" value={veiculoId || ""} onChange={(evento) => setVeiculoId(Number(evento.target.value))} required>
          <option value="">Selecione</option>
          {veiculosDisponiveis.map((veiculo) => <option key={veiculo.id} value={veiculo.id}>{veiculo.marca} {veiculo.modelo}</option>)}
        </select></label>
        <label>Data<input type="date" value={painel.dataAgenda} onChange={(evento) => painel.setDataAgenda(evento.target.value)} required /></label>
        <label>Horário<select name="horario" required disabled={!painel.horarios.length}>
          <option value="">{painel.horarios.length ? "Selecione" : "Nenhum horário livre"}</option>
          {painel.horarios.map((horario) => <option key={horario} value={horario.slice(0, 5)}>{horario.slice(0, 5)}</option>)}
        </select></label>
        <small>Os horários duram 30 minutos e são oferecidos de segunda a sábado, das 9h às 17h.</small>
        <button type="submit" disabled={!painel.horarios.length}>{painel.agendando ? "Agendando…" : "Agendar test-drive"}</button>
      </fieldset>
      <Mensagem mensagem={painel.mensagemAgenda} />
    </form>

    <div className="admin-agenda-lista">
      <div className="admin-lista-cabecalho"><h2>Agenda de {painel.dataAgenda.split("-").reverse().join("/")}</h2><span>{painel.agendamentos.length} registros</span></div>
      <label className="admin-agenda-filtro">Filtrar agenda por veículo <select value={painel.filtroVeiculo} onChange={(evento) => painel.setFiltroVeiculo(Number(evento.target.value))}>
        <option value={0}>Todos os veículos</option>
        {painel.veiculos.map((veiculo) => <option key={veiculo.id} value={veiculo.id}>{veiculo.marca} {veiculo.modelo}</option>)}
      </select></label>
      {painel.agendamentos.map((agendamento) => <article className="admin-agendamento" key={agendamento.id}>
        <div><strong>{hora(agendamento.inicio)}–{hora(agendamento.fim)}</strong><span>{agendamento.veiculo}</span></div>
        <div><span>Cliente</span><strong>{agendamento.usuario}</strong></div>
        <div><span>Situação</span><strong>{agendamento.situacao === "CONFIRMADO" ? "Confirmado" : agendamento.situacao === "CANCELADO" ? "Cancelado" : "Realizado"}</strong></div>
        {agendamento.situacao === "CONFIRMADO" && new Date(agendamento.inicio).getTime() > agora && <button type="button" className="perigo" onClick={() => {
          if (window.confirm(`Cancelar o test-drive de ${agendamento.usuario}?`)) painel.cancelarTestDrive(agendamento.id);
        }}>Cancelar</button>}
        {agendamento.situacao === "CONFIRMADO" && new Date(agendamento.fim).getTime() <= agora && <button type="button" onClick={() => painel.realizarTestDrive(agendamento.id)}>Marcar como realizado</button>}
      </article>)}
      {!painel.agendamentos.length && <p className="admin-vazio">Nenhum test-drive agendado nesta data.</p>}
    </div>
  </section>;
}

export default function Admin() {
  const painel = useAdmin();
  const [secao, setSecao] = useState<"gestao" | "cadastro" | "test-drive">("gestao");
  if (!painel.isAuthenticated) return <Navigate to="/login" replace />;

  return (
    <><Header /><main className="admin-page"><div className="container">
      <h1>Painel administrativo</h1>
      {painel.isAdmin ? <>
        <nav className="admin-abas" aria-label="Seções do painel">
          <button className={secao === "gestao" ? "ativa" : ""} onClick={() => setSecao("gestao")}>Gerenciar cadastros</button>
          <button className={secao === "cadastro" ? "ativa" : ""} onClick={() => setSecao("cadastro")}>Novos cadastros</button>
          <button className={secao === "test-drive" ? "ativa" : ""} onClick={() => setSecao("test-drive")}>Test-drives</button>
        </nav>

        {secao === "gestao" ? <section className="admin-gestao">
          <Mensagem mensagem={painel.mensagemGestao} />
          {painel.carregando && !painel.usuarios.length && !painel.veiculos.length ? <p className="admin-carregando" role="status">Carregando cadastros…</p> : <>
            <ListaCadastros titulo="Usuários" itens={painel.usuarios}
              pesquisar={(usuario) => `${usuario.nome} ${usuario.email}`}
              resumo={(usuario) => <div><strong>{usuario.nome}</strong><span>{usuario.email} · {usuario.perfil === "ADMIN" ? "Administrador" : "Cliente"} · {usuario.ativo ? "Ativo" : "Inativo"}</span></div>}
              renderizar={(usuario) => <EditarUsuario usuario={usuario} usuarioLogado={painel.user} processando={painel.processando === `usuario-${usuario.id}`} salvar={painel.atualizarUsuario} excluir={painel.excluirUsuario} />} />
            <ListaCadastros titulo="Veículos" itens={painel.veiculos}
              pesquisar={(veiculo) => `${veiculo.marca} ${veiculo.modelo}`}
              resumo={(veiculo) => <div><strong>{veiculo.marca} {veiculo.modelo}</strong><span>{veiculo.anoFabricacao}/{veiculo.anoModelo} · {veiculo.situacao === "DISPONIVEL" ? "Disponível" : veiculo.situacao === "VENDIDO" ? "Vendido" : "Inativo"}</span></div>}
              renderizar={(veiculo) => <EditarVeiculo veiculo={veiculo} anoMaximo={painel.anoMaximo} processando={painel.processando === `veiculo-${veiculo.id}`} salvar={painel.atualizarVeiculo} excluir={painel.excluirVeiculo} />} />
          </>}
        </section> : secao === "cadastro" ? <div className="admin-grid">
          <form className="admin-form" onSubmit={painel.usuario.enviar}>
            <h2>Adicionar usuário</h2><fieldset disabled={painel.usuario.enviando}>
              <label>Nome<input name="nome" maxLength={120} required /></label>
              <label>E-mail<input name="email" type="email" maxLength={254} required /></label>
              <label>Senha<input name="senha" type="password" minLength={7} maxLength={72} autoComplete="new-password" required /></label>
              <button type="submit">{painel.usuario.enviando ? "Cadastrando…" : "Cadastrar usuário"}</button>
            </fieldset><Mensagem mensagem={painel.usuario.mensagem} />
          </form>
          <form className="admin-form" onSubmit={painel.veiculo.enviar}>
            <h2>Adicionar veículo</h2><fieldset disabled={painel.veiculo.enviando} className="admin-campos-veiculo">
              <CamposVeiculo anoMaximo={painel.anoMaximo} />
              <label className="admin-linha">Fotos do veículo<input name="fotos" type="file" accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp" multiple required /><small>Selecione ao menos uma foto JPEG, PNG ou WebP. A primeira será a principal. {painel.limitesFotos}</small></label>
              <button type="submit">{painel.veiculo.enviando ? "Cadastrando…" : "Cadastrar veículo"}</button>
            </fieldset><Mensagem mensagem={painel.veiculo.mensagem} />
          </form>
        </div> : <AgendaTestDrive painel={painel} />}
      </> : <div className="admin-form"><p role="alert">Esta página é restrita a administradores.</p></div>}
    </div></main><Footer /></>
  );
}
