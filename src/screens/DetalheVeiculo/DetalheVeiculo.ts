import { useEffect, useState } from "react";
import { useLocation, useParams } from "react-router-dom";
import { isAxiosError } from "axios";
import { veiculoService } from "../../services/veiculoService";
import type { FotografiaVeiculo, Veiculo } from "../../types/veiculo";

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

export function useDetalhe(id: string) {
  const [veiculo, setVeiculo] = useState<Veiculo>();
  const [erro, setErro] = useState<"naoEncontrado" | "consulta">();
  const [tentativa, setTentativa] = useState(0);

  const idValido = /^[1-9]\d{0,18}$/.test(id);

  useEffect(() => {
    if (!idValido) return;

    const controller = new AbortController();
    veiculoService.consultar(id, controller.signal).then(
      (dados) => {
        if (!controller.signal.aborted) setVeiculo(dados);
      },
      (falha: unknown) => {
        if (controller.signal.aborted) return;
        setErro(isAxiosError(falha) && falha.response?.status === 404 ? "naoEncontrado" : "consulta");
      },
    );
    return () => controller.abort();
  }, [id, idValido, tentativa]);

  function tentarNovamente() {
    setErro(undefined);
    setTentativa((atual) => atual + 1);
  }

  return { veiculo, erro: idValido ? erro : "naoEncontrado", tentarNovamente };
}

export function useRotaDetalhe() {
  const { id = "" } = useParams();
  const { search } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [id]);

  return { id, search };
}
