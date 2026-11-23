import { useFotoVeiculo } from "./FotoVeiculo.ts";
import "./FotoVeiculo.css";
import type { FotografiaVeiculo } from "../../types/veiculo";

export default function FotoVeiculo({ foto, alt, lazy = false }: {
  foto?: FotografiaVeiculo;
  alt: string;
  lazy?: boolean;
}) {
  const { falhou, marcarFalha, url } = useFotoVeiculo(foto);

  if (!foto || falhou) {
    return <div className="veiculo-foto-vazia">Foto indisponível</div>;
  }

  return (
    <img
      src={url}
      alt={alt}
      loading={lazy ? "lazy" : "eager"}
      onError={marcarFalha}
    />
  );
}
