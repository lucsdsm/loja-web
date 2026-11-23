export type SituacaoVeiculo = "DISPONIVEL" | "VENDIDO" | "INATIVO";

export interface Veiculo {
  id: number;
  marca: string;
  modelo: string;
  anoFabricacao: number;
  anoModelo: number;
  cor: string;
  quilometragem: number;
  combustivel: string;
  transmissao: string;
  preco: number;
  descricao: string;
  situacao: SituacaoVeiculo;
  criadoEm: string;
  atualizadoEm: string;
}

export interface FotografiaVeiculo {
  id: number;
  veiculoId: number;
  tipoConteudo: string;
  tamanhoBytes: number;
  principal: boolean;
  criadoEm: string;
  url: string;
}

export type CadastroVeiculo = Omit<Veiculo, "id" | "criadoEm" | "atualizadoEm">;

export interface PaginaVeiculos {
  content: Veiculo[];
  number: number;
  totalPages: number;
  totalElements: number;
}
