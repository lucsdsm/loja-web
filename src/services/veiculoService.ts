import { api } from "./api";
import type { CadastroVeiculo, FotografiaVeiculo, PaginaVeiculos, Veiculo } from "../types/veiculo";

const headers = { Authorization: false } as const;

export const veiculoService = {
  async cadastrar(dados: CadastroVeiculo, fotos: File[]) {
    const formulario = new FormData();
    formulario.append("dados", new Blob([JSON.stringify(dados)], { type: "application/json" }));
    fotos.forEach((foto) => formulario.append("fotos", foto));

    const { data } = await api.post<Veiculo>("/veiculos", formulario, {
      headers: { "Content-Type": false },
    });
    return data;
  },

  async listar(pagina: number, signal: AbortSignal) {
    const { data } = await api.get<PaginaVeiculos>("/veiculos", {
      params: { pagina, tamanho: 9 },
      headers,
      signal,
    });
    return data;
  },

  async consultar(id: string, signal: AbortSignal) {
    const { data } = await api.get<Veiculo>(`/veiculos/${id}`, { headers, signal });
    return data;
  },

  async listarFotos(id: string, signal: AbortSignal) {
    const { data } = await api.get<FotografiaVeiculo[]>(`/veiculos/${id}/fotos`, {
      headers,
      signal,
    });
    return data;
  },

  urlFoto(foto: FotografiaVeiculo) {
    const base = new URL(api.defaults.baseURL ?? "/", window.location.origin);
    return new URL(foto.url, base).href;
  },
};
