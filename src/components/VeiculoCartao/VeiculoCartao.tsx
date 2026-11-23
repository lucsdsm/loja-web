import { Link } from "react-router-dom";
import type { Veiculo } from "../../types/veiculo";
import FotoVeiculo from "../FotoVeiculo/FotoVeiculo.tsx";
import { useFotoPrincipal } from "./VeiculoCartao.ts";
import "../../styles/veiculos.css";
import "./VeiculoCartao.css";

export default function VeiculoCartao({ veiculo, retorno }: { veiculo: Veiculo; retorno: string }) {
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
