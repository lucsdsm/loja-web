import { useEffect, useState } from "react";
import { veiculoService } from "../../services/veiculoService";
import type { FotografiaVeiculo } from "../../types/veiculo";

export function useFotoPrincipal(id: number) {
  const [foto, setFoto] = useState<FotografiaVeiculo>();
  const [carregandoFoto, setCarregandoFoto] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    veiculoService.listarFotos(String(id), controller.signal).then(
      (fotos) => {
        if (controller.signal.aborted) return;
        setFoto(fotos.find((item) => item.principal) ?? fotos[0]);
        setCarregandoFoto(false);
      },
      () => {
        if (!controller.signal.aborted) setCarregandoFoto(false);
      },
    );
    return () => controller.abort();
  }, [id]);

  return { foto, carregandoFoto };
}
