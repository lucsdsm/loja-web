import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import Header from "../../components/Header/Header.tsx";
import Footer from "../../components/Footer/Footer.tsx";
import { useListagem, usePaginaCatalogo } from "./ListagemVeiculos.ts";
import "../../styles/veiculos.css";
import "./ListagemVeiculos.css";

import VeiculoCartao from "../../components/VeiculoCartao/VeiculoCartao.tsx";

function Lista({ pagina, consulta }: { pagina: number; consulta: string }) {
  const { resultado, erro, tentarNovamente } = useListagem(pagina, consulta);
  const linkPagina = (numero: number) => {
    const params = new URLSearchParams(consulta);
    if (numero === 1) params.delete("pagina");
    else params.set("pagina", String(numero));
    const query = params.toString();
    return query ? `?${query}` : "/veiculos";
  };

  if (erro) {
    return (
      <div className="veiculo-mensagem">
        <p role="alert">Não foi possível carregar os veículos.</p>
        <button className="veiculo-acao" onClick={tentarNovamente}>Tentar novamente</button>
      </div>
    );
  }

  if (!resultado) return <p className="veiculo-mensagem" role="status">Carregando veículos…</p>;

  if (!resultado.content.length) {
    return (
      <div className="veiculo-mensagem">
        <p>{resultado.totalElements ? "Esta página está vazia." : "Nenhum veículo encontrado para os filtros selecionados."}</p>
        {pagina > 1 && <Link className="veiculo-acao" to={linkPagina(1)}>Voltar à primeira página</Link>}
      </div>
    );
  }

  return (
    <>
      <p className="veiculos-total">
        {resultado.totalElements} {resultado.totalElements === 1 ? "veículo" : "veículos"}
      </p>
      <div className="veiculos-grid">
        {resultado.content.map((veiculo) => (
          <VeiculoCartao key={veiculo.id} veiculo={veiculo} retorno={consulta ? `?${consulta}` : ""} />
        ))}
      </div>
      {resultado.totalPages > 1 && (
        <nav className="veiculos-paginacao" aria-label="Paginação do catálogo">
          {pagina > 1 && <Link className="veiculo-acao" to={linkPagina(pagina - 1)}>Anterior</Link>}
          <span>Página {pagina} de {resultado.totalPages}</span>
          {pagina < resultado.totalPages && (
            <Link className="veiculo-acao" to={linkPagina(pagina + 1)}>Próxima</Link>
          )}
        </nav>
      )}
    </>
  );
}

export default function ListagemVeiculos() {
  const pagina = usePaginaCatalogo();
  const [params, setParams] = useSearchParams();
  const [erroFiltro, setErroFiltro] = useState("");
  const consulta = params.toString();

  function filtrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    const dados = new FormData(evento.currentTarget);
    const novos = new URLSearchParams();
    for (const chave of ["busca", "precoMin", "precoMax", "anoMin", "anoMax"]) {
      const valor = String(dados.get(chave) ?? "").trim();
      if (valor) novos.set(chave, valor);
    }
    for (const [min, max] of [["precoMin", "precoMax"], ["anoMin", "anoMax"]]) {
      if (novos.has(min) && novos.has(max) && Number(novos.get(min)) > Number(novos.get(max))) {
        setErroFiltro("O valor mínimo não pode ser maior que o máximo.");
        return;
      }
    }
    setErroFiltro("");
    setParams(novos);
  }

  return (
    <>
      <Header />
      <main className="veiculos-pagina">
        <div className="container">
          <h1>Veículos</h1>
          <form className="catalogo-filtros" key={`form-${consulta}`} onSubmit={filtrar}>
            <label>Marca ou modelo<input name="busca" defaultValue={params.get("busca") ?? ""} placeholder="Ex.: Toyota ou Corolla" /></label>
            <label>Preço mínimo (R$)<input name="precoMin" type="number" min="0" step="0.01" defaultValue={params.get("precoMin") ?? ""} /></label>
            <label>Preço máximo (R$)<input name="precoMax" type="number" min="0" step="0.01" defaultValue={params.get("precoMax") ?? ""} /></label>
            <label>Ano-modelo mínimo<input name="anoMin" type="number" min="1886" step="1" defaultValue={params.get("anoMin") ?? ""} /></label>
            <label>Ano-modelo máximo<input name="anoMax" type="number" min="1886" step="1" defaultValue={params.get("anoMax") ?? ""} /></label>
            <div className="catalogo-filtros-acoes">
              <button className="veiculo-acao" type="submit">Buscar</button>
              <button className="veiculo-acao" type="button" onClick={(evento) => {
                evento.currentTarget.form?.reset();
                setErroFiltro("");
                setParams({});
              }}>Limpar filtros</button>
            </div>
            {erroFiltro && <p role="alert">{erroFiltro}</p>}
          </form>
          <Lista key={`lista-${consulta}`} pagina={pagina} consulta={consulta} />
        </div>
      </main>
      <Footer />
    </>
  );
}
