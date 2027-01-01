import { describe, expect, it } from 'vitest';
import { gerarAlertas } from '../alertas';
import type { AlertSettings, Transaction } from '@/types/database';

function configPadrao(): AlertSettings {
  return {
    id: 's1',
    user_id: 'u1',
    contas_a_vencer: true,
    contas_atrasadas: true,
    gastos_excessivos: true,
    cartao_proximo_limite: true,
    saldo_insuficiente: true,
    metas_atrasadas: true,
    limite_percentual_cartao: 80,
    updated_at: '',
  };
}

describe('gerarAlertas', () => {
  it('alerta saldo insuficiente quando negativo', () => {
    const alertas = gerarAlertas({
      configuracoes: configPadrao(),
      transacoesMesAtual: [],
      transacoesMesAnterior: [],
      saldoDisponivel: -50,
      cartoes: [],
      faturasPorCartao: {},
      dividas: [],
      metas: [],
      hoje: new Date('2026-06-15'),
    });
    expect(alertas.some((a) => a.tipo === 'saldo_insuficiente')).toBe(true);
  });

  it('alerta conta atrasada quando a data já passou e não foi paga', () => {
    const transacao: Transaction = {
      id: 't1',
      user_id: 'u1',
      conta_id: null,
      cartao_id: null,
      categoria_id: null,
      tipo: 'despesa',
      descricao: 'Aluguel',
      valor: 1200,
      data: '2026-06-01',
      forma_pagamento: 'boleto',
      status: 'pendente',
      recorrencia: 'mensal',
      grupo_recorrencia_id: null,
      parcela_atual: null,
      parcela_total: null,
      grupo_parcelamento_id: null,
      observacoes: null,
      created_at: '',
      updated_at: '',
    };
    const alertas = gerarAlertas({
      configuracoes: configPadrao(),
      transacoesMesAtual: [transacao],
      transacoesMesAnterior: [],
      saldoDisponivel: 1000,
      cartoes: [],
      faturasPorCartao: {},
      dividas: [],
      metas: [],
      hoje: new Date('2026-06-15'),
    });
    expect(alertas.some((a) => a.tipo === 'conta_atrasada')).toBe(true);
  });

  it('alerta cartão próximo do limite respeitando o percentual configurado', () => {
    const alertas = gerarAlertas({
      configuracoes: configPadrao(),
      transacoesMesAtual: [],
      transacoesMesAnterior: [],
      saldoDisponivel: 1000,
      cartoes: [
        {
          id: 'card1',
          user_id: 'u1',
          conta_vinculada_id: null,
          nome: 'Cartão X',
          limite: 1000,
          dia_fechamento: 10,
          dia_vencimento: 20,
          ativo: true,
          created_at: '',
          updated_at: '',
        },
      ],
      faturasPorCartao: { card1: 900 },
      dividas: [],
      metas: [],
      hoje: new Date('2026-06-15'),
    });
    // 900/1000 = 90% — acima do limite configurado (80%) mas abaixo do patamar crítico (95%)
    expect(alertas.some((a) => a.tipo === 'cartao_proximo_limite' && a.severidade === 'atencao')).toBe(true);
  });
});
