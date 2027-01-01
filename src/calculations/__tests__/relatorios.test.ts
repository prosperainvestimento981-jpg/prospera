import { describe, expect, it } from 'vitest';
import { intervaloDoPeriodo, montarLinhasRelatorio, resumirRelatorio } from '../relatorios';
import type { Category, Transaction } from '@/types/database';

describe('intervaloDoPeriodo', () => {
  it('calcula o intervalo mensal corretamente', () => {
    const intervalo = intervaloDoPeriodo('mensal', new Date(2026, 1, 15)); // fevereiro/2026 (bissexto)
    expect(intervalo.inicio).toBe('2026-02-01');
    expect(intervalo.fim).toBe('2026-02-28');
  });

  it('calcula o intervalo trimestral corretamente', () => {
    const intervalo = intervaloDoPeriodo('trimestral', new Date(2026, 4, 10)); // maio -> 2º trimestre
    expect(intervalo.inicio).toBe('2026-04-01');
    expect(intervalo.fim).toBe('2026-06-30');
  });

  it('calcula o intervalo anual corretamente', () => {
    const intervalo = intervaloDoPeriodo('anual', new Date(2026, 4, 10));
    expect(intervalo.inicio).toBe('2026-01-01');
    expect(intervalo.fim).toBe('2026-12-31');
  });
});

describe('montarLinhasRelatorio e resumirRelatorio', () => {
  it('ordena por data, ignora canceladas e resume totais', () => {
    const categorias: Category[] = [
      { id: 'cat1', user_id: null, nome: 'Salário', tipo: 'receita', fixa: true, cor: null, icone: null, categoria_pai_id: null, created_at: '' },
    ];
    const transacoes: Transaction[] = [
      transacao({ id: 't2', data: '2026-02-02', tipo: 'despesa', valor: 100, categoria_id: null, status: 'pago' }),
      transacao({ id: 't1', data: '2026-02-01', tipo: 'receita', valor: 1000, categoria_id: 'cat1', status: 'pago' }),
      transacao({ id: 't3', data: '2026-02-03', tipo: 'despesa', valor: 50, status: 'cancelado' }),
    ];

    const linhas = montarLinhasRelatorio(transacoes, categorias);
    expect(linhas).toHaveLength(2); // a cancelada fica de fora
    expect(linhas[0].data).toBe('2026-02-01');
    expect(linhas[0].categoria).toBe('Salário');
    expect(linhas[1].categoria).toBe('Sem categoria');

    const resumo = resumirRelatorio(linhas);
    expect(resumo.totalReceitas).toBeCloseTo(1000, 2);
    expect(resumo.totalDespesas).toBeCloseTo(100, 2);
    expect(resumo.saldo).toBeCloseTo(900, 2);
  });
});

function transacao(overrides: Partial<Transaction>): Transaction {
  return {
    id: 'x',
    user_id: 'u1',
    conta_id: null,
    cartao_id: null,
    categoria_id: null,
    tipo: 'despesa',
    descricao: 'Teste',
    valor: 0,
    data: '2026-01-01',
    forma_pagamento: 'outro',
    status: 'pago',
    recorrencia: 'nenhuma',
    grupo_recorrencia_id: null,
    parcela_atual: null,
    parcela_total: null,
    grupo_parcelamento_id: null,
    observacoes: null,
    created_at: '',
    updated_at: '',
    ...overrides,
  };
}
