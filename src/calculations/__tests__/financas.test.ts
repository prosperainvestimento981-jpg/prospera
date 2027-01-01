import { describe, expect, it } from 'vitest';
import {
  capacidadeInvestimento,
  patrimonioLiquido,
  posicaoAtivo,
  reservaEmergenciaRecomendada,
  saldoDisponivel,
  totalDividasAbertas,
  totalPorTipo,
  valorCarteira,
} from '../financas';
import type { Account, Debt, InvestmentAsset, InvestmentMovement, InvestmentPriceSnapshot, Transaction } from '@/types/database';

function conta(overrides: Partial<Account> = {}): Account {
  return {
    id: 'c1',
    user_id: 'u1',
    nome: 'Conta',
    tipo: 'corrente',
    instituicao: null,
    saldo_inicial: 0,
    ativo: true,
    created_at: '',
    updated_at: '',
    ...overrides,
  };
}

function transacao(overrides: Partial<Transaction> = {}): Transaction {
  return {
    id: 't1',
    user_id: 'u1',
    conta_id: 'c1',
    cartao_id: null,
    categoria_id: null,
    tipo: 'despesa',
    descricao: 'Teste',
    valor: 100,
    data: '2026-01-10',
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

describe('saldoDisponivel', () => {
  it('soma saldo inicial das contas com os lançamentos pagos', () => {
    const contas = [conta({ id: 'c1', saldo_inicial: 1000 })];
    const transacoes = [
      transacao({ conta_id: 'c1', tipo: 'receita', valor: 500, status: 'pago' }),
      transacao({ conta_id: 'c1', tipo: 'despesa', valor: 200, status: 'pago' }),
      transacao({ conta_id: 'c1', tipo: 'despesa', valor: 9999, status: 'pendente' }), // não entra
    ];
    expect(saldoDisponivel(contas, transacoes)).toBeCloseTo(1300, 2);
  });
});

describe('totalPorTipo', () => {
  it('ignora transações canceladas', () => {
    const transacoes = [
      transacao({ tipo: 'despesa', valor: 100, status: 'pago' }),
      transacao({ tipo: 'despesa', valor: 50, status: 'cancelado' }),
    ];
    expect(totalPorTipo(transacoes, 'despesa')).toBeCloseTo(100, 2);
  });
});

describe('posicaoAtivo e valorCarteira', () => {
  it('calcula quantidade líquida após compra e venda parcial', () => {
    const movimentos: InvestmentMovement[] = [
      {
        id: 'm1',
        user_id: 'u1',
        ativo_id: 'a1',
        tipo: 'compra',
        quantidade: 10,
        preco_unitario: 10,
        custos: 0,
        data: '2026-01-01',
        observacoes: null,
        created_at: '',
      },
      {
        id: 'm2',
        user_id: 'u1',
        ativo_id: 'a1',
        tipo: 'venda',
        quantidade: 4,
        preco_unitario: 12,
        custos: 0,
        data: '2026-02-01',
        observacoes: null,
        created_at: '',
      },
    ];
    const posicao = posicaoAtivo(movimentos);
    expect(posicao.quantidade).toBeCloseTo(6, 4);
  });

  it('usa a cotação mais recente quando disponível, senão o custo', () => {
    const ativos: InvestmentAsset[] = [
      { id: 'a1', user_id: 'u1', tipo: 'acao', ticker: 'AAA3', nome: 'Ativo A', created_at: '' },
    ];
    const movimentos: InvestmentMovement[] = [
      {
        id: 'm1',
        user_id: 'u1',
        ativo_id: 'a1',
        tipo: 'compra',
        quantidade: 10,
        preco_unitario: 10,
        custos: 0,
        data: '2026-01-01',
        observacoes: null,
        created_at: '',
      },
    ];
    const snapshots: InvestmentPriceSnapshot[] = [
      { id: 's1', user_id: 'u1', ativo_id: 'a1', preco: 15, data: '2026-02-01', created_at: '' },
    ];
    expect(valorCarteira(ativos, movimentos, snapshots)).toBeCloseTo(150, 2);
    expect(valorCarteira(ativos, movimentos, [])).toBeCloseTo(100, 2); // sem cotação, usa custo
  });
});

describe('totalDividasAbertas e patrimonioLiquido', () => {
  it('soma apenas dívidas não quitadas', () => {
    const dividas: Debt[] = [
      {
        id: 'd1',
        user_id: 'u1',
        descricao: 'Financiamento',
        valor_total: 1000,
        valor_pago: 400,
        taxa_juros_mensal: null,
        parcelas_total: null,
        parcelas_pagas: 0,
        data_inicio: null,
        data_prevista_quitacao: null,
        quitada: false,
        created_at: '',
        updated_at: '',
      },
      {
        id: 'd2',
        user_id: 'u1',
        descricao: 'Quitada',
        valor_total: 500,
        valor_pago: 500,
        taxa_juros_mensal: null,
        parcelas_total: null,
        parcelas_pagas: 0,
        data_inicio: null,
        data_prevista_quitacao: null,
        quitada: true,
        created_at: '',
        updated_at: '',
      },
    ];
    expect(totalDividasAbertas(dividas)).toBeCloseTo(600, 2);
  });

  it('calcula o patrimônio líquido', () => {
    expect(patrimonioLiquido({ saldoContas: 1000, valorInvestimentos: 500, dividasAbertas: 300 })).toBeCloseTo(
      1200,
      2
    );
  });
});

describe('capacidadeInvestimento', () => {
  it('nunca retorna valor negativo', () => {
    expect(capacidadeInvestimento(1000, 1500)).toBe(0);
    expect(capacidadeInvestimento(1500, 1000)).toBeCloseTo(500, 2);
  });
});

describe('reservaEmergenciaRecomendada', () => {
  it('recomenda mais meses para renda instável', () => {
    expect(reservaEmergenciaRecomendada(1000, true)).toBeCloseTo(6000, 2);
    expect(reservaEmergenciaRecomendada(1000, false)).toBeCloseTo(12000, 2);
  });
});
