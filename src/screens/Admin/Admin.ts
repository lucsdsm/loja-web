import { useRef, useState, type FormEvent } from "react";
import { isAxiosError } from "axios";
import { useAuth } from "../../contexts/AuthContext.ts";
import { adminService } from "../../services/adminService";
import { veiculoService } from "../../services/veiculoService";
import type { SituacaoVeiculo } from "../../types/veiculo";

type Mensagem = { tipo: "sucesso" | "erro"; texto: string; veiculoId?: number };

const limiteFotoMB = 5;
const limiteEnvioMB = 12;
const bytesPorMB = 1024 * 1024;
const limitesFotos = `Limite de ${limiteFotoMB} MB por foto e ${limiteEnvioMB} MB por envio.`;

const ler = (dados: FormData, campo: string) => String(dados.get(campo) ?? "");

function mensagemErro(erro: unknown) {
  if (isAxiosError(erro)) {
    switch (erro.response?.status) {
      case 400: return "Confira os dados informados e tente novamente.";
      case 401: return "Sua sessão expirou. Entre novamente.";
      case 403: return "Sua conta não tem permissão para fazer este cadastro.";
      case 409: return "Já existe um usuário com este e-mail.";
      case 413: return `As fotos excedem o tamanho permitido. ${limitesFotos}`;
    }
  }
  return "Não foi possível concluir o cadastro. Tente novamente.";
}

function useCadastro(cadastrar: (dados: FormData) => Promise<Mensagem>) {
  const [mensagem, setMensagem] = useState<Mensagem>();
  const [enviando, setEnviando] = useState(false);
  const envioEmAndamento = useRef(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (envioEmAndamento.current) return;
    const formulario = evento.currentTarget;
    const dados = new FormData(formulario);
    envioEmAndamento.current = true;
    setEnviando(true);
    setMensagem(undefined);

    try {
      const resultado = await cadastrar(dados);
      if (resultado.tipo === "sucesso") formulario.reset();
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
  const usuario = useCadastro(async (dados) => {
    const senha = ler(dados, "senha");
    if (new TextEncoder().encode(senha).length > 72) {
      return { tipo: "erro", texto: "A senha deve ter no máximo 72 bytes em UTF-8." };
    }

    const novoUsuario = await adminService.cadastrarUsuario({
      nome: ler(dados, "nome").trim(),
      email: ler(dados, "email").trim(),
      senha,
    });
    return { tipo: "sucesso", texto: `Usuário ${novoUsuario.nome} cadastrado.` };
  });
  const veiculo = useCadastro(async (dados) => {
    const fotos = dados.getAll("fotos").filter(
      (arquivo): arquivo is File => arquivo instanceof File && arquivo.name !== "",
    );
    if (!fotos.length) {
      return { tipo: "erro", texto: "Selecione pelo menos uma foto do veículo." };
    }
    if (fotos.some((foto) => !foto.size)) {
      return { tipo: "erro", texto: "Selecione fotos JPEG ou PNG com conteúdo." };
    }
    if (fotos.some((foto) => foto.size > limiteFotoMB * bytesPorMB)) {
      return { tipo: "erro", texto: `Cada foto pode ter até ${limiteFotoMB} MB.` };
    }
    if (fotos.reduce((total, foto) => total + foto.size, 0) >= limiteEnvioMB * bytesPorMB) {
      return { tipo: "erro", texto: `O envio completo pode ter até ${limiteEnvioMB} MB. Reduza o tamanho das fotos.` };
    }

    const novoVeiculo = await veiculoService.cadastrar({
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
    }, fotos);
    return { tipo: "sucesso", texto: "Veículo cadastrado.", veiculoId: novoVeiculo.id };
  });

  const anoMaximo = new Date().getFullYear() + 1;
  return { isAuthenticated, isAdmin: user?.perfil === "ADMIN", anoMaximo, limitesFotos, usuario, veiculo };
}
