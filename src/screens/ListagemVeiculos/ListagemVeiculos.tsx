import { Link } from "react-router-dom";
import Header from "../../components/Header/Header.tsx";
import Footer from "../../components/Footer/Footer.tsx";
import type { Veiculo } from "../../types/veiculo";
import FotoVeiculo from "../../components/FotoVeiculo/FotoVeiculo.tsx";
import { useFotoPrincipal, useListagem, usePaginaCatalogo } from "./ListagemVeiculos.ts";
import "../../styles/veiculos.css";
import "./ListagemVeiculos.css";

function VeiculoCard({ veiculo, retorno }: { veiculo: Veiculo; retorno: string }) {
  const { foto, carregandoFoto } = useFotoPrincipal(veiculo.id);
  const titulo = veiculo.marca + " " + veiculo.modelo;

  return (
    <article className="veiculo-card">
      <Link to={`/veiculos/${veiculo.id}${retorno}`} className="veiculo-card-link">
        <div className="veiculo-foto">
          {carregandoFoto
            ? <div className="veiculo-foto-vazia">Carregando foto…</div>
            : <FotoVeiculo key={foto?.id} foto={foto} alt="" lazy />}
        </div>
        <div className="veiculo-card-conteudo">
          <span className={`veiculo-situacao ${veiculo.situacao}`}>
            {veiculo.situacao}
          </span>
          <h2>{titulo}</h2>
          <p>{veiculo.anoFabricacao}/{veiculo.anoModelo} · {veiculo.quilometragem} km</p>
          <p>{veiculo.combustivel} · {veiculo.transmissao}</p>
          <div className="veiculo-card-rodape">
            <strong>R$ {veiculo.preco}</strong>
            <span>Ver detalhes <span aria-hidden="true">↗</span></span>
          </div>
        </div>
      </Link>
    </article>
  );
}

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
          <VeiculoCard key={veiculo.id} veiculo={veiculo} retorno={pagina > 1 ? `?pagina=${pagina}` : ""} />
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
