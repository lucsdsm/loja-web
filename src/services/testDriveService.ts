import { api } from "./api";
import type { AgendamentoTestDrive, NovoAgendamento } from "../types/testDrive";

export const testDriveService = {
  async listar(data: string, signal?: AbortSignal, veiculoId?: number) {
    const resposta = await api.get<AgendamentoTestDrive[]>("/test-drives", {
      params: { data, veiculoId }, signal,
    });
    return resposta.data;
  },

  async consultarDisponibilidade(veiculoId: number, data: string, signal?: AbortSignal) {
    const resposta = await api.get<string[]>("/test-drives/disponibilidade", {
      params: { veiculoId, data }, signal,
    });
    return resposta.data;
  },

  async meus(signal?: AbortSignal) {
    const resposta = await api.get<AgendamentoTestDrive[]>("/test-drives/meus", { signal });
    return resposta.data;
  },

  async agendar(dados: NovoAgendamento) {
    const resposta = await api.post<AgendamentoTestDrive>("/test-drives", dados);
    return resposta.data;
  },

  async cancelar(id: number) {
    await api.delete(`/test-drives/${id}`);
  },
  async realizar(id: number) {
    const resposta = await api.post<AgendamentoTestDrive>(`/test-drives/${id}/realizar`);
    return resposta.data;
  },
};
