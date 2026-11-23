import { useState } from "react";
import { veiculoService } from "../../services/veiculoService";
import type { FotografiaVeiculo } from "../../types/veiculo";

export function useFotoVeiculo(foto?: FotografiaVeiculo) {
  const [falhou, setFalhou] = useState(false);

  return {
    falhou,
    marcarFalha: () => setFalhou(true),
    url: foto ? veiculoService.urlFoto(foto) : undefined,
  };
}
