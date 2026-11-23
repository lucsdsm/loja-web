import { Link } from "react-router-dom";
import Header from "../../components/Header/Header.tsx";
import Footer from "../../components/Footer/Footer.tsx";
import { useListagem, usePaginaCatalogo } from "./ListagemVeiculos.ts";
import "../../styles/veiculos.css";
import "./ListagemVeiculos.css";

import VeiculoCartao from "../../components/VeiculoCartao/VeiculoCartao.tsx";

function Lista({ pagina }: { pagina: number }) {
  const { resultado, erro, tentarNovamente } = useListagem(pagina);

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
        <p>{resultado.totalElements ? "Esta página está vazia." : "Nenhum veículo no catálogo no momento."}</p>
        {pagina > 1 && <Link className="veiculo-acao" to="/veiculos">Voltar à primeira página</Link>}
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
          <VeiculoCartao key={veiculo.id} veiculo={veiculo} retorno={pagina > 1 ? `?pagina=${pagina}` : ""} />
        ))}
      </div>
      {resultado.totalPages > 1 && (
        <nav className="veiculos-paginacao" aria-label="Paginação do catálogo">
          {pagina > 1 && <Link className="veiculo-acao" to={`?pagina=${pagina - 1}`}>Anterior</Link>}
          <span>Página {pagina} de {resultado.totalPages}</span>
          {pagina < resultado.totalPages && (
            <Link className="veiculo-acao" to={`?pagina=${pagina + 1}`}>Próxima</Link>
          )}
        </nav>
      )}
    </>
  );
}

export default function ListagemVeiculos() {
  const pagina = usePaginaCatalogo();

  return (
    <>
      <Header />
      <main className="veiculos-pagina">
        <div className="container">
          <h1>Veículos</h1>
          <Lista key={pagina} pagina={pagina} />
        </div>
      </main>
      <Footer />
    </>
  );
}
