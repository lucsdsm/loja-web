import { Link } from "react-router-dom";
import Header from "../../components/Header/Header.tsx";
import Footer from "../../components/Footer/Footer.tsx";
import FotoVeiculo from "../../components/FotoVeiculo/FotoVeiculo.tsx";
import { useDetalhe, useGaleria, useRotaDetalhe } from "./DetalheVeiculo.ts";
import "../../styles/veiculos.css";
import "./DetalheVeiculo.css";

function Galeria({ id, titulo }: { id: string; titulo: string }) {
  const { fotos, ativa, setAtiva, erro, tentarNovamente } = useGaleria(id);

  return (
    <section aria-label="Fotos do veículo">
      <div className="veiculo-foto veiculo-foto-detalhe">
        {fotos && <FotoVeiculo key={ativa?.id} foto={ativa} alt={`Foto de ${titulo}`} />}
        {!fotos && !erro && <p className="veiculo-foto-vazia" role="status">Carregando fotos…</p>}
        {erro && (
          <div className="veiculo-foto-vazia">
            <p role="alert">Não foi possível carregar as fotos.</p>
            <button className="veiculo-acao" onClick={tentarNovamente}>Tentar novamente</button>
          </div>
        )}
      </div>
      {fotos && fotos.length > 1 && (
        <div className="veiculo-miniaturas">
          {fotos.map((foto, indice) => (
            <button
              key={foto.id}
              type="button"
              aria-label={`Mostrar foto ${indice + 1}${foto.principal ? " (principal)" : ""}`}
              aria-pressed={ativa?.id === foto.id}
              onClick={() => setAtiva(foto)}
            >
              <FotoVeiculo foto={foto} alt="" lazy />
            </button>
          ))}
        </div>
      )}
    </section>
  );
}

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

  const titulo = `${veiculo.marca} ${veiculo.modelo}`;
  const ficha = [
    ["Marca", veiculo.marca],
    ["Modelo", veiculo.modelo],
    ["Ano de fabricação", veiculo.anoFabricacao],
    ["Ano-modelo", veiculo.anoModelo],
    ["Quilometragem", `${veiculo.quilometragem} km`],
    ["Cor", veiculo.cor],
    ["Combustível", veiculo.combustivel],
    ["Transmissão", veiculo.transmissao],
  ];

  return (
    <>
      <h1>{titulo}</h1>
      <div className="veiculo-detalhe-grid">
        <Galeria id={id} titulo={titulo} />
        <div className="veiculo-ficha">
          <div className="veiculo-resumo">
            <strong>R$ {veiculo.preco}</strong>
            <span className={`veiculo-situacao ${veiculo.situacao}`}>
              {veiculo.situacao}
            </span>
          </div>
          <h2>Ficha técnica</h2>
          <dl>
            {ficha.map(([rotulo, valor]) => (
              <div key={rotulo}>
                <dt>{rotulo}</dt>
                <dd>{valor}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
      <section className="veiculo-descricao">
        <h2>Sobre o veículo</h2>
        <p>{veiculo.descricao}</p>
        <div className="veiculo-datas">
          <span>Cadastrado em <time dateTime={veiculo.criadoEm}>{veiculo.criadoEm}</time></span>
          <span>Atualizado em <time dateTime={veiculo.atualizadoEm}>{veiculo.atualizadoEm}</time></span>
        </div>
      </section>
    </>
  );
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
