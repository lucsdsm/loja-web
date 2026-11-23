import { useEffect, useState } from "react";
import { veiculoService } from "../../services/veiculoService";
import type { FotografiaVeiculo } from "../../types/veiculo";

export function useGaleria(id: string) {
  const [fotos, setFotos] = useState<FotografiaVeiculo[]>();
  const [ativa, setAtiva] = useState<FotografiaVeiculo>();
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    veiculoService.listarFotos(id, controller.signal).then(
      (dados) => {
        if (controller.signal.aborted) return;
        setFotos(dados);
        setAtiva(dados.find((foto) => foto.principal) ?? dados[0]);
      },
      () => {
        if (!controller.signal.aborted) setErro(true);
      },
    );
    return () => controller.abort();
  }, [id, tentativa]);

  function tentarNovamente() {
    setErro(false);
    setTentativa((atual) => atual + 1);
  }

  return { fotos, ativa, setAtiva, erro, tentarNovamente };
}
