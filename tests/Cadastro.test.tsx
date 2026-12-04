import { beforeEach, describe, expect, it, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AxiosError } from "axios";
import { MemoryRouter } from "react-router-dom";
import Cadastro from "../src/screens/Cadastro/Cadastro";
import { authService } from "../src/services/authService";

vi.mock("../src/components/Header/Header.tsx", () => ({ default: () => null }));
vi.mock("../src/services/authService", () => ({ authService: { cadastrar: vi.fn() } }));

beforeEach(() => vi.clearAllMocks());

async function preencher(user: ReturnType<typeof userEvent.setup>, confirmacao = "senha123") {
  await user.type(screen.getByLabelText("Nome"), "  Maria Silva  ");
  await user.type(screen.getByLabelText("E-mail"), "maria@teste.com");
  await user.type(screen.getByLabelText("Senha"), "senha123");
  await user.type(screen.getByLabelText("Confirme a senha"), confirmacao);
}

describe("cadastro público", () => {
  it("envia os dados e oferece acesso ao login após o cadastro", async () => {
    const user = userEvent.setup();
    vi.mocked(authService.cadastrar).mockResolvedValue({ id: 1, nome: "Maria Silva", email: "maria@teste.com", perfil: "CLIENTE", ativo: true });
    render(<MemoryRouter><Cadastro /></MemoryRouter>);
    await preencher(user);
    await user.click(screen.getByRole("button", { name: "Criar conta" }));
    expect(authService.cadastrar).toHaveBeenCalledWith({ nome: "Maria Silva", email: "maria@teste.com", senha: "senha123" });
    expect(await screen.findByRole("status")).toHaveTextContent("Conta criada com sucesso");
    expect(screen.getByRole("link", { name: "Entre na sua conta" })).toHaveAttribute("href", "/login");
  });

  it("rejeita senhas diferentes antes de enviar", async () => {
    const user = userEvent.setup();
    render(<MemoryRouter><Cadastro /></MemoryRouter>);
    await preencher(user, "outrasenha");
    await user.click(screen.getByRole("button", { name: "Criar conta" }));
    expect(screen.getByRole("alert")).toHaveTextContent("As senhas não coincidem");
    expect(authService.cadastrar).not.toHaveBeenCalled();
  });

  it("informa quando o e-mail já está cadastrado", async () => {
    const user = userEvent.setup();
    vi.mocked(authService.cadastrar).mockRejectedValue(new AxiosError("Conflito", "409", undefined, undefined, {
      status: 409, statusText: "Conflict", headers: {}, config: { headers: {} } as never, data: {},
    }));
    render(<MemoryRouter><Cadastro /></MemoryRouter>);
    await preencher(user);
    await user.click(screen.getByRole("button", { name: "Criar conta" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("e-mail já está cadastrado"));
  });
});
