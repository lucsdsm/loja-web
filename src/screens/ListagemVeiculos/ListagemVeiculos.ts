import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { veiculoService } from "../../services/veiculoService";
import type { FotografiaVeiculo, PaginaVeiculos } from "../../types/veiculo";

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

export function useListagem(pagina: number) {
  const [resultado, setResultado] = useState<PaginaVeiculos | null>(null);
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    veiculoService.listar(pagina - 1, controller.signal).then(
      (dados) => {
        if (!controller.signal.aborted) setResultado(dados);
      },
      () => {
        if (!controller.signal.aborted) setErro(true);
      },
    );
    return () => controller.abort();
  }, [pagina, tentativa]);

  function tentarNovamente() {
    setErro(false);
    setTentativa((atual) => atual + 1);
  }

  return { resultado, erro, tentarNovamente };
}

export function usePaginaCatalogo() {
  const [params] = useSearchParams();
  const numeroPagina = Number(params.get("pagina"));
  const pagina = Number.isInteger(numeroPagina) && numeroPagina > 0 && numeroPagina <= 2_147_483_647
    ? numeroPagina
    : 1;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pagina]);

  return pagina;
}
