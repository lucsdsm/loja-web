import { api } from "./api";
import type { CadastroUsuario, User } from "../types/auth";

export const adminService = {
  async cadastrarUsuario(dados: CadastroUsuario) {
    const { data } = await api.post<User>("/admin/usuarios", dados);
    return data;
  },
};
