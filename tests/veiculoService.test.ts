import { afterEach, describe, expect, it, vi } from 'vitest';
import { api } from '../src/services/api';
import { veiculoService } from '../src/services/veiculoService';

afterEach(() => vi.restoreAllMocks());

describe('veiculoService.listar', () => {
  it('solicita a página e devolve os dados recebidos', async () => {
    const dados = { content: [], number: 2, totalPages: 3, totalElements: 18 };
    const get = vi.spyOn(api, 'get').mockResolvedValue({ data: dados });
    const signal = new AbortController().signal;

    await expect(veiculoService.listar(2, signal)).resolves.toEqual(dados);
    expect(get).toHaveBeenCalledWith('/veiculos', {
      params: { pagina: 2, tamanho: 9 }, headers: { Authorization: false }, signal,
    });
  });

  it('propaga falhas da consulta', async () => {
    const erro = new Error('Falha de rede');
    vi.spyOn(api, 'get').mockRejectedValue(erro);
    await expect(veiculoService.listar(0, new AbortController().signal)).rejects.toBe(erro);
  });
});
