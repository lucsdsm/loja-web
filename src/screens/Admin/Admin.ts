import { useEffect, useRef, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { useAuth } from "../../contexts/AuthContext.ts";
import { adminService } from "../../services/adminService";
import { veiculoService } from "../../services/veiculoService";
import type { AtualizacaoUsuario, User } from "../../types/auth";
import type { CadastroVeiculo, SituacaoVeiculo, Veiculo } from "../../types/veiculo";

type Mensagem = { tipo: "sucesso" | "erro"; texto: string; veiculoId?: number };

const limiteFotoMB = 5;
const limiteEnvioMB = 12;
const bytesPorMB = 1024 * 1024;
const limitesFotos = `Limite de ${limiteFotoMB} MB por foto e ${limiteEnvioMB} MB por envio.`;
const ler = (dados: FormData, campo: string) => String(dados.get(campo) ?? "");

function mensagemErro(erro: unknown) {
  if (isAxiosError(erro)) {
    switch (erro.response?.status) {
      case 400: return erro.response.data?.detail ?? "Confira os dados informados e tente novamente.";
      case 401: return "Sua sessão expirou. Entre novamente.";
      case 403: return "Sua conta não tem permissão para realizar esta ação.";
      case 404: return "O registro não foi encontrado.";
      case 409: return "Já existe um usuário com este e-mail.";
      case 413: return `As fotos excedem o tamanho permitido. ${limitesFotos}`;
    }
  }
  return "Não foi possível concluir a operação. Tente novamente.";
}

function dadosVeiculo(dados: FormData): CadastroVeiculo {
  return {
    marca: ler(dados, "marca").trim(),
    modelo: ler(dados, "modelo").trim(),
    anoFabricacao: Number(ler(dados, "anoFabricacao")),
    anoModelo: Number(ler(dados, "anoModelo")),
    cor: ler(dados, "cor").trim(),
    quilometragem: Number(ler(dados, "quilometragem")),
    combustivel: ler(dados, "combustivel").trim(),
    transmissao: ler(dados, "transmissao").trim(),
    preco: Number(ler(dados, "preco")),
    descricao: ler(dados, "descricao").trim(),
    situacao: ler(dados, "situacao") as SituacaoVeiculo,
  };
}

function useCadastro(cadastrar: (dados: FormData) => Promise<Mensagem>, aoCadastrar: () => void) {
  const [mensagem, setMensagem] = useState<Mensagem>();
  const [enviando, setEnviando] = useState(false);
  const envioEmAndamento = useRef(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (envioEmAndamento.current) return;
    const formulario = evento.currentTarget;
    envioEmAndamento.current = true;
    setEnviando(true);
    setMensagem(undefined);
    try {
      const resultado = await cadastrar(new FormData(formulario));
      if (resultado.tipo === "sucesso") {
        formulario.reset();
        aoCadastrar();
      }
      setMensagem(resultado);
    } catch (erro) {
      setMensagem({ tipo: "erro", texto: mensagemErro(erro) });
    } finally {
      envioEmAndamento.current = false;
      setEnviando(false);
    }
  }
  return { mensagem, enviando, enviar };
}

export function useAdmin() {
  const { user, isAuthenticated } = useAuth();
  const isAdmin = user?.perfil === "ADMIN";
  const [usuarios, setUsuarios] = useState<User[]>([]);
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
  const [carregando, setCarregando] = useState(false);
  const [processando, setProcessando] = useState<string>();
  const [mensagemGestao, setMensagemGestao] = useState<Mensagem>();
  const [versao, setVersao] = useState(0);
  const atualizarListas = () => setVersao((atual) => atual + 1);

  useEffect(() => {
    if (!isAdmin) return;
    const controller = new AbortController();
    setCarregando(true);
    Promise.all([adminService.listarUsuarios(), veiculoService.listarTodos(controller.signal)])
      .then(([listaUsuarios, listaVeiculos]) => {
        if (!controller.signal.aborted) {
          setUsuarios(listaUsuarios);
          setVeiculos(listaVeiculos);
        }
      })
      .catch((erro) => {
        if (!controller.signal.aborted) setMensagemGestao({ tipo: "erro", texto: mensagemErro(erro) });
      })
      .finally(() => {
        if (!controller.signal.aborted) setCarregando(false);
      });
    return () => controller.abort();
  }, [isAdmin, versao]);

  const usuario = useCadastro(async (dados) => {
    const senha = ler(dados, "senha");
    if (new TextEncoder().encode(senha).length > 72) {
      return { tipo: "erro", texto: "A senha deve ter no máximo 72 bytes em UTF-8." };
    }
    const novo = await adminService.cadastrarUsuario({
      nome: ler(dados, "nome").trim(), email: ler(dados, "email").trim(), senha,
    });
    return { tipo: "sucesso", texto: `Usuário ${novo.nome} cadastrado.` };
  }, atualizarListas);

  const veiculo = useCadastro(async (dados) => {
    const fotos = dados.getAll("fotos").filter(
      (arquivo): arquivo is File => arquivo instanceof File && arquivo.name !== "",
    );
    if (!fotos.length) return { tipo: "erro", texto: "Selecione pelo menos uma foto do veículo." };
    if (fotos.some((foto) => !foto.size)) return { tipo: "erro", texto: "Selecione fotos JPEG ou PNG com conteúdo." };
    if (fotos.some((foto) => foto.size > limiteFotoMB * bytesPorMB)) {
      return { tipo: "erro", texto: `Cada foto pode ter até ${limiteFotoMB} MB.` };
    }
    if (fotos.reduce((total, foto) => total + foto.size, 0) >= limiteEnvioMB * bytesPorMB) {
      return { tipo: "erro", texto: `O envio completo pode ter até ${limiteEnvioMB} MB. Reduza o tamanho das fotos.` };
    }
    const novo = await veiculoService.cadastrar(dadosVeiculo(dados), fotos);
    return { tipo: "sucesso", texto: "Veículo cadastrado.", veiculoId: novo.id };
  }, atualizarListas);

  async function executar(chave: string, acao: () => Promise<void>, sucesso: string) {
    setProcessando(chave);
    setMensagemGestao(undefined);
    try {
      await acao();
      setMensagemGestao({ tipo: "sucesso", texto: sucesso });
      atualizarListas();
    } catch (erro) {
      setMensagemGestao({ tipo: "erro", texto: mensagemErro(erro) });
    } finally {
      setProcessando(undefined);
    }
  }

  const atualizarUsuario = (id: number, dados: AtualizacaoUsuario) =>
    executar(`usuario-${id}`, async () => { await adminService.atualizarUsuario(id, dados); }, "Usuário atualizado.");
  const excluirUsuario = (id: number) =>
    executar(`usuario-${id}`, () => adminService.excluirUsuario(id), "Usuário excluído.");
  const atualizarVeiculo = (id: number, dados: CadastroVeiculo) =>
    executar(`veiculo-${id}`, async () => { await veiculoService.atualizar(id, dados); }, "Veículo atualizado.");
  const excluirVeiculo = (id: number) =>
    executar(`veiculo-${id}`, () => veiculoService.excluir(id), "Veículo excluído.");

  return {
    user, isAuthenticated, isAdmin, usuarios, veiculos, carregando, processando,
    mensagemGestao, anoMaximo: new Date().getFullYear() + 1, limitesFotos,
    usuario, veiculo, atualizarUsuario, excluirUsuario, atualizarVeiculo, excluirVeiculo,
  };
}

export { dadosVeiculo };
