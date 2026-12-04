export interface AgendamentoTestDrive {
  id: number;
  usuarioId: number;
  usuario: string;
  veiculoId: number;
  veiculo: string;
  inicio: string;
  fim: string;
  criadoEm: string;
  situacao: "CONFIRMADO" | "CANCELADO" | "REALIZADO";
}

export interface NovoAgendamento {
  usuarioId?: number;
  veiculoId: number;
  inicio: string;
}
