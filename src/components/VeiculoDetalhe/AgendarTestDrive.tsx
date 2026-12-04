import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { isAxiosError } from 'axios';
import { useAuth } from '../../contexts/AuthContext.ts';
import { testDriveService } from '../../services/testDriveService';
import type { AgendamentoTestDrive } from '../../types/testDrive';
import type { Veiculo } from '../../types/veiculo';
import './AgendarTestDrive.css';

function hojeLocal() {
  const agora = new Date();
  return new Date(agora.getTime() - agora.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export default function AgendarTestDrive({ veiculo }: { veiculo: Veiculo }) {
  const { isAuthenticated } = useAuth();
  const [data, setData] = useState(hojeLocal);
  const [horarios, setHorarios] = useState<string[]>([]);
  const [horario, setHorario] = useState('');
  const [meus, setMeus] = useState<AgendamentoTestDrive[]>([]);
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');
  const [atualizacao, setAtualizacao] = useState(0);
  const [enviando, setEnviando] = useState(false);

  useEffect(() => {
    if (!isAuthenticated || veiculo.situacao !== 'DISPONIVEL') return;
    const controller = new AbortController();
    testDriveService.consultarDisponibilidade(veiculo.id, data, controller.signal)
      .then((lista) => { if (!controller.signal.aborted) setHorarios(lista); })
      .catch(() => { if (!controller.signal.aborted) setErro('Não foi possível consultar os horários.'); });
    return () => controller.abort();
  }, [isAuthenticated, veiculo.id, veiculo.situacao, data, atualizacao]);

  useEffect(() => {
    if (!isAuthenticated) return;
    const controller = new AbortController();
    testDriveService.meus(controller.signal)
      .then((lista) => { if (!controller.signal.aborted) setMeus(lista); })
      .catch(() => { if (!controller.signal.aborted) setErro('Não foi possível consultar seus agendamentos.'); });
    return () => controller.abort();
  }, [isAuthenticated, atualizacao]);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setEnviando(true);
    setErro('');
    setMensagem('');
    try {
      await testDriveService.agendar({ veiculoId: veiculo.id, inicio: `${data}T${horario}:00` });
      setMensagem('Test-drive agendado.');
      setHorario('');
    } catch (e) {
      setErro(isAxiosError(e) && e.response?.status === 409
        ? 'Horário indisponível. Selecione outro horário.' : 'Não foi possível agendar o test-drive.');
    } finally {
      setAtualizacao((valor) => valor + 1);
      setEnviando(false);
    }
  }

  async function cancelar(id: number) {
    setErro('');
    setMensagem('');
    try {
      await testDriveService.cancelar(id);
      setMensagem('Agendamento cancelado.');
      setAtualizacao((valor) => valor + 1);
    } catch {
      setErro('Não foi possível cancelar o agendamento.');
    }
  }

  if (!isAuthenticated) return <section><h2>Test-drive</h2><p><Link to="/login">Entre na sua conta</Link> para agendar.</p></section>;
  return <section className="veiculo-descricao test-drive">
    <h2>Agendar test-drive</h2>
    {veiculo.situacao === 'DISPONIVEL' ? <form onSubmit={enviar}>
      <p>Escolha uma data e um horário. Cada test-drive dura 30 minutos.</p>
      <div className="test-drive-campos">
        <label>Data <input type="date" min={hojeLocal()} value={data} required onChange={(e) => { setData(e.target.value); setHorario(''); setHorarios([]); }} /></label>
        <label>Horário <select value={horario} required onChange={(e) => setHorario(e.target.value)}>
          <option value="">Selecione</option>
          {horarios.map((h) => <option key={h} value={h.slice(0, 5)}>{h.slice(0, 5)}</option>)}
        </select></label>
      </div>
      <button className="veiculo-acao" disabled={enviando || !horarios.length}>Agendar test-drive</button>
    </form> : <p>Este veículo não está disponível para test-drive.</p>}
    {mensagem && <p role="status">{mensagem}</p>}
    {erro && <p role="alert">{erro}</p>}
    <h3>Meus agendamentos</h3>
    {meus.length === 0 ? <p>Nenhum agendamento encontrado.</p> : <ul className="test-drive-lista">{meus.map((item) =>
      <li key={item.id}>{item.veiculo} — {item.inicio.replace('T', ' ').slice(0, 16)} — {item.situacao === 'CONFIRMADO' ? 'Confirmado' : item.situacao === 'CANCELADO' ? 'Cancelado' : 'Realizado'}{' '}
        {item.situacao === 'CONFIRMADO' && new Date(item.inicio).getTime() > Date.now() && <button type="button" onClick={() => cancelar(item.id)}>Cancelar</button>}
      </li>)}</ul>}
  </section>;
}
