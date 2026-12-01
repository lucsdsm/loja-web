import { beforeEach, expect, it, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import AgendarTestDrive from '../src/components/VeiculoDetalhe/AgendarTestDrive';
import { useAuth } from '../src/contexts/AuthContext.ts';
import { testDriveService } from '../src/services/testDriveService';

vi.mock('../src/contexts/AuthContext.ts', () => ({ useAuth: vi.fn() }));
vi.mock('../src/services/testDriveService', () => ({ testDriveService: {
  consultarDisponibilidade: vi.fn(), meus: vi.fn(), agendar: vi.fn(), cancelar: vi.fn(),
} }));

const carro = { id: 2, marca: 'Toyota', modelo: 'Corolla', anoFabricacao: 2023, anoModelo: 2024,
  cor: 'Preto', quilometragem: 1000, combustivel: 'Flex', transmissao: 'Manual', preco: 85000,
  descricao: 'Sedan', situacao: 'DISPONIVEL' as const, criadoEm: '', atualizadoEm: '' };

beforeEach(() => {
  vi.clearAllMocks();
  vi.mocked(useAuth).mockReturnValue({ isAuthenticated: true } as ReturnType<typeof useAuth>);
  vi.mocked(testDriveService.consultarDisponibilidade).mockResolvedValue(['10:00:00']);
  vi.mocked(testDriveService.meus).mockResolvedValue([]);
  vi.mocked(testDriveService.agendar).mockResolvedValue({} as Awaited<ReturnType<typeof testDriveService.agendar>>);
});

it('permite ao cliente agendar o veículo selecionado', async () => {
  const user = userEvent.setup();
  render(<MemoryRouter><AgendarTestDrive veiculo={carro} /></MemoryRouter>);
  await screen.findByRole('option', { name: '10:00' });
  const data = (screen.getByLabelText('Data') as HTMLInputElement).value;
  await user.selectOptions(screen.getByLabelText('Horário'), '10:00');
  await user.click(screen.getByRole('button', { name: 'Agendar test-drive' }));
  await waitFor(() => expect(testDriveService.agendar).toHaveBeenCalledWith({ veiculoId: 2, inicio: `${data}T10:00:00` }));
  expect(await screen.findByText('Test-drive agendado.')).toBeInTheDocument();
});

it('orienta o visitante a entrar antes de agendar', () => {
  vi.mocked(useAuth).mockReturnValue({ isAuthenticated: false } as ReturnType<typeof useAuth>);
  render(<MemoryRouter><AgendarTestDrive veiculo={carro} /></MemoryRouter>);
  expect(screen.getByRole('link', { name: 'Entre na sua conta' })).toHaveAttribute('href', '/login');
  expect(testDriveService.consultarDisponibilidade).not.toHaveBeenCalled();
});
