export interface AgendamentoTestDrive {
  id: number;
  usuarioId: number;
  usuario: string;
  veiculoId: number;
  veiculo: string;
  inicio: string;
  fim: string;
}

export interface NovoAgendamento {
  usuarioId: number;
  veiculoId: number;
  inicio: string;
}
