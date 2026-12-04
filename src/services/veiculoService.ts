import { api } from "./api";
import type { CadastroVeiculo, FotografiaVeiculo, PaginaVeiculos, Veiculo } from "../types/veiculo";

const headers = { Authorization: false } as const;

export type FiltrosVeiculos = {
  busca?: string;
  precoMin?: string;
  precoMax?: string;
  anoMin?: string;
  anoMax?: string;
};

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

  async listar(pagina: number, signal: AbortSignal, filtros: FiltrosVeiculos = {}) {
    const { data } = await api.get<PaginaVeiculos>("/veiculos", {
      params: { pagina, tamanho: 9, ...filtros },
      headers,
      signal,
    });
    return data;
  },

  async listarTodos(signal?: AbortSignal) {
    const primeira = await api.get<PaginaVeiculos>("/admin/veiculos", {
      params: { pagina: 0, tamanho: 100 },
      signal,
    });
    const paginas = Array.from(
      { length: Math.max(0, primeira.data.totalPages - 1) },
      (_, indice) => api.get<PaginaVeiculos>("/admin/veiculos", {
        params: { pagina: indice + 1, tamanho: 100 },
        signal,
      }),
    );
    const restantes = await Promise.all(paginas);
    return [primeira.data, ...restantes.map(({ data }) => data)]
      .flatMap((pagina) => pagina.content);
  },

  async atualizar(id: number, dados: CadastroVeiculo) {
    const { data } = await api.put<Veiculo>(`/veiculos/${id}`, dados);
    return data;
  },

  async excluir(id: number) {
    await api.delete(`/veiculos/${id}`);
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

  /** Resolve a URL da foto usando a origem configurada para a API. */
  urlFoto(foto: FotografiaVeiculo) {
    const base = new URL(api.defaults.baseURL ?? "/", window.location.origin);
    return new URL(foto.url, base).href;
  },
};
