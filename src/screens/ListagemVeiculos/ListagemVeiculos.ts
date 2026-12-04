import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { veiculoService, type FiltrosVeiculos } from "../../services/veiculoService";
import type { PaginaVeiculos } from "../../types/veiculo";

export function useListagem(pagina: number, consulta: string) {
  const [resultado, setResultado] = useState<PaginaVeiculos | null>(null);
  const [erro, setErro] = useState(false);
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const params = new URLSearchParams(consulta);
    const filtros: FiltrosVeiculos = {};
    for (const chave of ["busca", "precoMin", "precoMax", "anoMin", "anoMax"] as const) {
      const valor = params.get(chave);
      if (valor) filtros[chave] = valor;
    }
    veiculoService.listar(pagina - 1, controller.signal, filtros).then(
      (dados) => {
        if (!controller.signal.aborted) setResultado(dados);
      },
      () => {
        if (!controller.signal.aborted) setErro(true);
      },
    );
    return () => controller.abort();
  }, [pagina, consulta, tentativa]);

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
