import { api } from "./api";
import type { AtualizacaoUsuario, CadastroUsuario, User } from "../types/auth";

export const adminService = {
  async listarUsuarios() {
    const { data } = await api.get<User[]>("/admin/usuarios");
    return data;
  },

  async cadastrarUsuario(dados: CadastroUsuario) {
    const { data } = await api.post<User>("/admin/usuarios", dados);
    return data;
  },

  async atualizarUsuario(id: number, dados: AtualizacaoUsuario) {
    const { data } = await api.put<User>(`/admin/usuarios/${id}`, dados);
    return data;
  },

  async excluirUsuario(id: number) {
    await api.delete(`/admin/usuarios/${id}`);
  },
};
