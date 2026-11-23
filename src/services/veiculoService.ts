import { api } from "./api";
import type { FotografiaVeiculo, PaginaVeiculos, Veiculo } from "../types/veiculo";

// As consultas de catálogo são públicas, inclusive quando há um JWT expirado na sessão.
const headers = { Authorization: false } as const;

export const veiculoService = {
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
