// Regras de alerta — funções puras, sem dependência de UI, para rodar inteiramente local (sem custo).
import type { AlertSettings, Card, Debt, Goal, Transaction } from '@/types/database';

export interface Alerta {
  tipo: string;
  severidade: 'info' | 'atencao' | 'critico';
  mensagem: string;
}

export function gerarAlertas(params: {
  configuracoes: AlertSettings;
  transacoesMesAtual: Transaction[];
  transacoesMesAnterior: Transaction[];
  saldoDisponivel: number;
  cartoes: Card[];
  faturasPorCartao: Record<string, number>; // card_id -> valor usado no período
  dividas: Debt[];
  metas: Goal[];
  hoje: Date;
}): Alerta[] {
  const alertas: Alerta[] = [];
  const { configuracoes: cfg } = params;

  if (cfg.saldo_insuficiente && params.saldoDisponivel < 0) {
    alertas.push({
      tipo: 'saldo_insuficiente',
      severidade: 'critico',
      mensagem: 'Seu saldo disponível está negativo somando todas as contas.',
    });
  }

  if (cfg.contas_a_vencer || cfg.contas_atrasadas) {
    for (const t of params.transacoesMesAtual) {
      if (t.tipo !== 'despesa' || t.status === 'pago' || t.status === 'cancelado') continue;
      const dataVencimento = new Date(`${t.data}T00:00:00`);
      const diasParaVencer = Math.round((dataVencimento.getTime() - params.hoje.getTime()) / 86_400_000);
      if (cfg.contas_atrasadas && diasParaVencer < 0) {
        alertas.push({
          tipo: 'conta_atrasada',
          severidade: 'critico',
          mensagem: `"${t.descricao}" está atrasada desde ${t.data}.`,
        });
      } else if (cfg.contas_a_vencer && diasParaVencer >= 0 && diasParaVencer <= 5) {
        alertas.push({
          tipo: 'conta_a_vencer',
          severidade: 'atencao',
          mensagem: `"${t.descricao}" vence em ${diasParaVencer} dia(s).`,
        });
      }
    }
  }

  if (cfg.gastos_excessivos) {
    const despesasAtual = somaDespesas(params.transacoesMesAtual);
    const despesasAnterior = somaDespesas(params.transacoesMesAnterior);
    if (despesasAnterior > 0 && despesasAtual > despesasAnterior * 1.2) {
      const aumento = Math.round(((despesasAtual - despesasAnterior) / despesasAnterior) * 100);
      alertas.push({
        tipo: 'gastos_excessivos',
        severidade: 'atencao',
        mensagem: `Suas despesas este mês estão ${aumento}% acima do mês anterior.`,
      });
    }
  }

  if (cfg.cartao_proximo_limite) {
    for (const cartao of params.cartoes) {
      const usado = params.faturasPorCartao[cartao.id] ?? 0;
      if (cartao.limite <= 0) continue;
      const percentual = (usado / cartao.limite) * 100;
      if (percentual >= cfg.limite_percentual_cartao) {
        alertas.push({
          tipo: 'cartao_proximo_limite',
          severidade: percentual >= 95 ? 'critico' : 'atencao',
          mensagem: `O cartão "${cartao.nome}" já usou ${Math.round(percentual)}% do limite.`,
        });
      }
    }
  }

  if (cfg.metas_atrasadas) {
    for (const meta of params.metas) {
      if (meta.concluida || !meta.prazo) continue;
      const prazo = new Date(`${meta.prazo}T00:00:00`);
      if (prazo < params.hoje && meta.valor_atual < meta.valor_alvo) {
        alertas.push({
          tipo: 'meta_atrasada',
          severidade: 'atencao',
          mensagem: `A meta "${meta.nome}" passou do prazo e ainda não foi concluída.`,
        });
      }
    }
  }

  for (const divida of params.dividas) {
    if (!divida.quitada && divida.data_prevista_quitacao) {
      const prevista = new Date(`${divida.data_prevista_quitacao}T00:00:00`);
      if (prevista < params.hoje) {
        alertas.push({
          tipo: 'divida_atrasada',
          severidade: 'critico',
          mensagem: `A dívida "${divida.descricao}" passou da data prevista de quitação.`,
        });
      }
    }
  }

  return alertas;
}

function somaDespesas(transacoes: Transaction[]): number {
  return transacoes.filter((t) => t.tipo === 'despesa' && t.status !== 'cancelado').reduce((acc, t) => acc + t.valor, 0);
}
