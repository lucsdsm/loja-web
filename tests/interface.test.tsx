import { beforeEach, describe, expect, it, vi } from 'vitest';
import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ListagemVeiculos from '../src/screens/ListagemVeiculos/ListagemVeiculos.tsx';
import Login from '../src/screens/Login/Login.tsx';
import Admin from '../src/screens/Admin/Admin.tsx';
import { veiculoService } from '../src/services/veiculoService';
import { adminService } from '../src/services/adminService';
import { testDriveService } from '../src/services/testDriveService';
import { useAuth } from '../src/contexts/AuthContext.ts';

vi.mock('../src/components/Header/Header.tsx', () => ({ default: () => null }));
vi.mock('../src/components/Footer/Footer.tsx', () => ({ default: () => null }));
vi.mock('../src/components/VeiculoCartao/VeiculoCartao.tsx', () => ({
  default: ({ veiculo }: { veiculo: { marca: string; modelo: string } }) =>
    <article>{veiculo.marca} {veiculo.modelo}</article>,
}));
vi.mock('../src/contexts/AuthContext.ts', () => ({ useAuth: vi.fn() }));
vi.mock('../src/services/veiculoService', () => ({
  veiculoService: { listar: vi.fn(), listarTodos: vi.fn(), cadastrar: vi.fn(), excluir: vi.fn() },
}));
vi.mock('../src/services/adminService', () => ({ adminService: { listarUsuarios: vi.fn() } }));
vi.mock('../src/services/testDriveService', () => ({
  testDriveService: { listar: vi.fn(), consultarDisponibilidade: vi.fn(), agendar: vi.fn(), realizar: vi.fn() },
}));

const carro = {
  id: 2, marca: 'Toyota', modelo: 'Corolla', anoFabricacao: 2023, anoModelo: 2024,
  cor: 'Preto', quilometragem: 1000, combustivel: 'Flex', transmissao: 'Automática',
  preco: 85000, descricao: 'Sedan', situacao: 'DISPONIVEL' as const, criadoEm: '', atualizadoEm: '',
};
const cliente = { id: 3, nome: 'Maria', email: 'maria@teste.com', perfil: 'CLIENTE' as const, ativo: true };
const login = vi.fn();

function abrir(componente: React.ReactNode) {
  return render(<MemoryRouter>{componente}</MemoryRouter>);
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubGlobal('scrollTo', vi.fn());
  vi.mocked(useAuth).mockReturnValue({ user: { ...cliente, perfil: 'ADMIN' }, isAuthenticated: true, login } as ReturnType<typeof useAuth>);
  vi.mocked(adminService.listarUsuarios).mockResolvedValue([cliente]);
  vi.mocked(veiculoService.listarTodos).mockResolvedValue([carro]);
  vi.mocked(testDriveService.listar).mockResolvedValue([]);
  vi.mocked(testDriveService.consultarDisponibilidade).mockResolvedValue(['10:00:00']);
  vi.mocked(testDriveService.agendar).mockResolvedValue({} as Awaited<ReturnType<typeof testDriveService.agendar>>);
});

describe('catálogo', () => {
  it('renderiza os veículos recebidos do serviço', async () => {
    vi.mocked(veiculoService.listar).mockResolvedValue({ content: [carro], number: 0, totalPages: 1, totalElements: 1 });
    abrir(<ListagemVeiculos />);
    expect(await screen.findByText('Toyota Corolla')).toBeInTheDocument();
    expect(screen.getByText('1 veículo')).toBeInTheDocument();
    expect(veiculoService.listar).toHaveBeenCalledWith(0, expect.any(AbortSignal), {});
  });

  it('aplica filtros, reinicia a página e permite limpá-los', async () => {
    const user = userEvent.setup();
    vi.mocked(veiculoService.listar).mockResolvedValue({ content: [carro], number: 0, totalPages: 2, totalElements: 10 });
    render(<MemoryRouter initialEntries={['/veiculos?pagina=2']}><ListagemVeiculos /></MemoryRouter>);
    await user.type(screen.getByLabelText('Marca ou modelo'), 'Corolla');
    await user.type(screen.getByLabelText('Preço mínimo (R$)'), '50000');
    await user.type(screen.getByLabelText('Ano-modelo máximo'), '2024');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    await waitFor(() => expect(veiculoService.listar).toHaveBeenLastCalledWith(0, expect.any(AbortSignal), {
      busca: 'Corolla', precoMin: '50000', anoMax: '2024',
    }));
    expect(screen.getByRole('link', { name: 'Próxima' })).toHaveAttribute('href', expect.stringContaining('busca=Corolla'));
    await user.click(screen.getByRole('button', { name: 'Limpar filtros' }));
    await waitFor(() => expect(veiculoService.listar).toHaveBeenLastCalledWith(0, expect.any(AbortSignal), {}));
    expect(screen.getByLabelText('Marca ou modelo')).toHaveValue('');
  });

  it('não envia uma faixa invertida', async () => {
    const user = userEvent.setup();
    vi.mocked(veiculoService.listar).mockResolvedValue({ content: [], number: 0, totalPages: 0, totalElements: 0 });
    abrir(<ListagemVeiculos />);
    await user.type(screen.getByLabelText('Preço mínimo (R$)'), '90000');
    await user.type(screen.getByLabelText('Preço máximo (R$)'), '50000');
    await user.click(screen.getByRole('button', { name: 'Buscar' }));
    expect(screen.getByRole('alert')).toHaveTextContent('mínimo não pode ser maior');
    expect(veiculoService.listar).toHaveBeenCalledTimes(1);
  });
});

describe('login', () => {
  it('impede o envio com campos obrigatórios vazios', async () => {
    const user = userEvent.setup();
    abrir(<Login />);
    await user.click(screen.getByRole('button', { name: /entrar na minha conta/i }));
    expect(screen.getByLabelText('E-mail')).toBeInvalid();
    expect(screen.getByLabelText('Senha')).toBeInvalid();
    expect(login).not.toHaveBeenCalled();
  });
});

describe('painel administrativo', () => {
  it('desativa o veículo com aviso sobre os dados preservados', async () => {
    const user = userEvent.setup();
    const confirmar = vi.spyOn(window, 'confirm').mockReturnValue(true);
    vi.mocked(veiculoService.excluir).mockResolvedValue();
    abrir(<Admin />);
    const registro = (await screen.findByText('Toyota Corolla', { selector: 'strong' })).closest('details')!;
    await user.click(registro.querySelector('summary')!);
    await user.click(screen.getByRole('button', { name: 'Desativar' }));
    expect(confirmar).toHaveBeenCalledWith(expect.stringContaining('Fotos e agendamentos existentes serão mantidos'));
    await waitFor(() => expect(veiculoService.excluir).toHaveBeenCalledWith(2));
    expect(await screen.findByText('Veículo desativado.')).toBeInTheDocument();
  });

  it('mostra histórico, filtra por veículo e permite marcar test-drive encerrado', async () => {
    const user = userEvent.setup();
    const passado = { id: 10, usuarioId: 3, usuario: 'Maria', veiculoId: 2, veiculo: 'Toyota Corolla',
      inicio: '2020-01-01T10:00:00', fim: '2020-01-01T10:30:00', criadoEm: '2019-12-01T10:00:00', situacao: 'CONFIRMADO' as const };
    vi.mocked(testDriveService.listar).mockResolvedValue([passado, { ...passado, id: 11, situacao: 'CANCELADO' }]);
    vi.mocked(testDriveService.realizar).mockResolvedValue({ ...passado, situacao: 'REALIZADO' });
    abrir(<Admin />);
    await user.click(screen.getByRole('button', { name: 'Test-drives' }));
    expect(await screen.findByText('Cancelado')).toBeInTheDocument();
    expect(screen.getByText('Confirmado')).toBeInTheDocument();
    await user.selectOptions(screen.getByLabelText('Filtrar agenda por veículo'), '2');
    await waitFor(() => expect(testDriveService.listar).toHaveBeenLastCalledWith(expect.any(String), expect.any(AbortSignal), 2));
    await user.click(screen.getByRole('button', { name: 'Marcar como realizado' }));
    await waitFor(() => expect(testDriveService.realizar).toHaveBeenCalledWith(10));
  });

  it('exige os dados e a fotografia para cadastrar um veículo', async () => {
    const user = userEvent.setup();
    abrir(<Admin />);
    await user.click(screen.getByRole('button', { name: 'Novos cadastros' }));
    const form = screen.getByRole('heading', { name: 'Adicionar veículo' }).closest('form')!;
    await user.click(within(form).getByRole('button', { name: 'Cadastrar veículo' }));
    expect(within(form).getByLabelText('Marca')).toBeInvalid();
    expect(within(form).getByLabelText(/Fotos do veículo/)).toBeInvalid();
    expect(veiculoService.cadastrar).not.toHaveBeenCalled();
  });

  it('envia cliente, veículo e horário selecionados no agendamento', async () => {
    const user = userEvent.setup();
    abrir(<Admin />);
    await screen.findByText('Maria', { selector: 'strong' });
    await user.click(screen.getByRole('button', { name: 'Test-drives' }));
    await screen.findByRole('option', { name: '10:00' });
    await user.selectOptions(screen.getByLabelText('Cliente'), '3');
    await user.selectOptions(screen.getByLabelText('Horário'), '10:00');
    const data = (screen.getByLabelText('Data') as HTMLInputElement).value;
    await user.click(screen.getByRole('button', { name: 'Agendar test-drive' }));
    await waitFor(() => expect(testDriveService.agendar).toHaveBeenCalledWith({
      usuarioId: 3, veiculoId: 2, inicio: `${data}T10:00:00`,
    }));
    expect(await screen.findByText('Test-drive agendado.')).toBeInTheDocument();
  });

  it('permite pesquisar e percorrer os cadastros sem perder as ações de edição', async () => {
    const user = userEvent.setup();
    vi.mocked(veiculoService.listarTodos).mockResolvedValue(Array.from({ length: 10 }, (_, i) => ({
      ...carro, id: i + 1, modelo: `Modelo ${i + 1}`,
    })));
    abrir(<Admin />);
    const secao = await screen.findByRole('region', { name: 'Veículos' });
    expect(within(secao).getByText('Modelo 1', { exact: false, selector: 'strong' })).toBeInTheDocument();
    expect(within(secao).queryByText('Toyota Modelo 9', { selector: 'strong' })).not.toBeInTheDocument();
    await user.click(within(secao).getByRole('button', { name: 'Próxima' }));
    expect(within(secao).getByText('Toyota Modelo 9', { selector: 'strong' })).toBeInTheDocument();
    await user.type(within(secao).getByLabelText('Buscar veículos'), 'modelo 2');
    const resumo = within(secao).getByText('Toyota Modelo 2', { selector: 'strong' });
    await user.click(resumo.closest('summary')!);
    expect(within(secao).getByLabelText('Marca')).toHaveValue('Toyota');
    expect(within(secao).getByRole('button', { name: 'Desativar' })).toBeEnabled();
  });
});
