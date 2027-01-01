// Cálculos financeiros centrais do dashboard — puros, sem UI e sem acesso a banco.
import type { Account, Debt, InvestmentAsset, InvestmentMovement, InvestmentPriceSnapshot, Transaction } from '@/types/database';

/** Soma o saldo inicial de cada conta ativa aos lançamentos pagos associados a ela. */
export function saldoPorConta(contas: Account[], transacoes: Transaction[]): Record<string, number> {
  const saldos: Record<string, number> = {};
  for (const conta of contas) saldos[conta.id] = conta.saldo_inicial;

  for (const t of transacoes) {
    if (t.status !== 'pago' || !t.conta_id || !(t.conta_id in saldos)) continue;
    saldos[t.conta_id] += t.tipo === 'receita' ? t.valor : -t.valor;
  }
  return saldos;
}

export function saldoDisponivel(contas: Account[], transacoes: Transaction[]): number {
  const saldos = saldoPorConta(contas, transacoes);
  return arredondar(Object.values(saldos).reduce((acc, v) => acc + v, 0));
}

export function totalPorTipo(transacoes: Transaction[], tipo: 'receita' | 'despesa'): number {
  return arredondar(
    transacoes.filter((t) => t.tipo === tipo && t.status !== 'cancelado').reduce((acc, t) => acc + t.valor, 0)
  );
}

/** Quantidade líquida e custo médio de um ativo, a partir do histórico de movimentações. */
export function posicaoAtivo(movimentos: InvestmentMovement[]): { quantidade: number; custoTotal: number } {
  let quantidade = 0;
  let custoTotal = 0;
  for (const m of movimentos) {
    if (m.tipo === 'compra') {
      quantidade += m.quantidade;
      custoTotal += m.quantidade * (m.preco_unitario ?? 0) + m.custos;
    } else if (m.tipo === 'venda') {
      const precoMedio = quantidade > 0 ? custoTotal / quantidade : 0;
      quantidade -= m.quantidade;
      custoTotal -= m.quantidade * precoMedio;
    }
  }
  return { quantidade: arredondar(quantidade), custoTotal: arredondar(custoTotal) };
}

/** Valor de mercado da carteira usando a cotação manual mais recente de cada ativo; sem cotação, usa o custo. */
export function valorCarteira(
  ativos: InvestmentAsset[],
  movimentos: InvestmentMovement[],
  snapshots: InvestmentPriceSnapshot[]
): number {
  let total = 0;
  for (const ativo of ativos) {
    const movs = movimentos.filter((m) => m.ativo_id === ativo.id);
    const { quantidade, custoTotal } = posicaoAtivo(movs);
    const ultimaCotacao = snapshots
      .filter((s) => s.ativo_id === ativo.id)
      .sort((a, b) => b.data.localeCompare(a.data))[0];
    total += ultimaCotacao ? quantidade * ultimaCotacao.preco : custoTotal;
  }
  return arredondar(total);
}

export function totalDividasAbertas(dividas: Debt[]): number {
  return arredondar(
    dividas.filter((d) => !d.quitada).reduce((acc, d) => acc + (d.valor_total - d.valor_pago), 0)
  );
}

/** Patrimônio líquido = saldo em contas + valor da carteira de investimentos − dívidas em aberto. */
export function patrimonioLiquido(params: {
  saldoContas: number;
  valorInvestimentos: number;
  dividasAbertas: number;
}): number {
  return arredondar(params.saldoContas + params.valorInvestimentos - params.dividasAbertas);
}

/** Capacidade estimada de investimento do mês: receitas - despesas, nunca negativa. */
export function capacidadeInvestimento(receitas: number, despesas: number): number {
  return Math.max(0, arredondar(receitas - despesas));
}

/**
 * Reserva de emergência recomendada: meses de despesas essenciais cobertos.
 * Renda instável (sem dia de recebimento informado) pede uma reserva maior.
 */
export function reservaEmergenciaRecomendada(despesaMensalEssencial: number, rendaEstavel: boolean): number {
  const meses = rendaEstavel ? 6 : 12;
  return arredondar(despesaMensalEssencial * meses);
}

function arredondar(valor: number): number {
  return Math.round(valor * 100) / 100;
}
