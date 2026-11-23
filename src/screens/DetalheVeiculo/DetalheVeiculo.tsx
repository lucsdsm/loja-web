import { Link } from "react-router-dom";
import Header from "../../components/Header/Header.tsx";
import Footer from "../../components/Footer/Footer.tsx";
import { useDetalhe, useRotaDetalhe } from "./DetalheVeiculo.ts";
import "../../styles/veiculos.css";
import "./DetalheVeiculo.css";

import VeiculoDetalhe from "../../components/VeiculoDetalhe/VeiculoDetalhe.tsx";

function Detalhe({ id }: { id: string }) {
  const { veiculo, erro, tentarNovamente } = useDetalhe(id);

  if (erro === "naoEncontrado") {
    return <h1>Veículo não encontrado</h1>;
  }
  if (erro) {
    return (
      <div className="veiculo-mensagem">
        <p role="alert">Não foi possível carregar os detalhes do veículo.</p>
        <button className="veiculo-acao" onClick={tentarNovamente}>Tentar novamente</button>
      </div>
    );
  }
  if (!veiculo) return <p className="veiculo-mensagem" role="status">Carregando veículo…</p>;

  return <VeiculoDetalhe id={id} veiculo={veiculo} />;
}

export default function DetalheVeiculo() {
  const { id, search } = useRotaDetalhe();

  return (
    <>
      <Header />
      <main className="veiculos-pagina">
        <div className="container">
          <Link className="veiculo-voltar" to={`/veiculos${search}`}>
            <span aria-hidden="true">←</span> Voltar ao catálogo
          </Link>
          <Detalhe key={id} id={id} />
        </div>
      </main>
      <Footer />
    </>
  );
}
