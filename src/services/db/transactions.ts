import { supabase } from '@/lib/supabaseClient';
import type { Transaction, MovementType, PaymentMethod, RecurrenceType, TransactionStatus } from '@/types/database';
import { enesimoDiaUtilDoMes, paraISODate } from '@/calculations/diasUteis';

export interface NovaTransacaoInput {
  descricao: string;
  valor: number;
  data: string;
  tipo: MovementType;
  conta_id: string | null;
  cartao_id: string | null;
  categoria_id: string | null;
  forma_pagamento: PaymentMethod;
  status: TransactionStatus;
  recorrencia: RecurrenceType;
  parcela_total?: number | null;
  /** Para recorrência mensal: gera a data de cada mês no N-ésimo dia útil, em vez do mesmo dia calendário. */
  dia_util_mes?: number | null;
  observacoes?: string | null;
}

/** Quantas ocorrências futuras pré-gerar para cada tipo de recorrência (não há agendador em segundo
 * plano gratuito, então geramos um horizonte fixo; o usuário cadastra de novo quando estiver acabando). */
const HORIZONTE_RECORRENCIA: Record<Exclude<RecurrenceType, 'nenhuma'>, number> = {
  diaria: 14,
  semanal: 12,
  mensal: 12,
  anual: 5,
};

function proximaDataRecorrencia(dataBase: Date, recorrencia: RecurrenceType, indice: number, diaUtilMes?: number | null): Date {
  if (recorrencia === 'diaria') {
    const d = new Date(dataBase);
    d.setDate(d.getDate() + indice);
    return d;
  }
  if (recorrencia === 'semanal') {
    const d = new Date(dataBase);
    d.setDate(d.getDate() + indice * 7);
    return d;
  }
  if (recorrencia === 'anual') {
    const d = new Date(dataBase);
    d.setFullYear(d.getFullYear() + indice);
    return d;
  }
  // mensal
  if (diaUtilMes) {
    const alvo = new Date(dataBase);
    alvo.setMonth(alvo.getMonth() + indice);
    return enesimoDiaUtilDoMes(alvo.getFullYear(), alvo.getMonth(), diaUtilMes);
  }
  const d = new Date(dataBase);
  d.setMonth(d.getMonth() + indice);
  return d;
}

/** Lista lançamentos de um intervalo de datas (ex.: um mês), mais recentes primeiro. */
export async function listTransactions(inicio: string, fim: string): Promise<Transaction[]> {
  const { data, error } = await supabase
    .from('transactions')
    .select('*')
    .gte('data', inicio)
    .lte('data', fim)
    .order('data', { ascending: false });
  if (error) throw error;
  return (data ?? []) as Transaction[];
}

/**
 * Cria um lançamento.
 * - Se houver parcelamento (parcela_total > 1), cria as parcelas futuras automaticamente,
 *   uma por mês, ligadas por um grupo_parcelamento_id comum.
 * - Se houver recorrência (diária/semanal/mensal/anual), gera um horizonte de ocorrências
 *   futuras ligadas por um grupo_recorrencia_id comum (ver HORIZONTE_RECORRENCIA).
 *   Parcelamento e recorrência são mutuamente exclusivos: recorrência tem prioridade.
 */
export async function createTransaction(userId: string, input: NovaTransacaoInput): Promise<Transaction[]> {
  const comRecorrencia = input.recorrencia !== 'nenhuma';
  const totalParcelas = !comRecorrencia && input.parcela_total && input.parcela_total > 1 ? input.parcela_total : 1;
  const totalOcorrencias = comRecorrencia ? HORIZONTE_RECORRENCIA[input.recorrencia as Exclude<RecurrenceType, 'nenhuma'>] : 1;
  const total = comRecorrencia ? totalOcorrencias : totalParcelas;

  const grupoParcelamentoId = totalParcelas > 1 ? crypto.randomUUID() : null;
  const grupoRecorrenciaId = comRecorrencia ? crypto.randomUUID() : null;
  const dataBase = new Date(`${input.data}T00:00:00`);

  const linhas = Array.from({ length: total }, (_, i) => {
    const data = comRecorrencia
      ? proximaDataRecorrencia(dataBase, input.recorrencia, i, input.dia_util_mes)
      : (() => {
          const d = new Date(dataBase);
          d.setMonth(d.getMonth() + i);
          return d;
        })();
    return {
      user_id: userId,
      descricao: input.descricao,
      valor: totalParcelas > 1 ? arredondar(input.valor / totalParcelas) : input.valor,
      data: paraISODate(data),
      tipo: input.tipo,
      conta_id: input.conta_id,
      cartao_id: input.cartao_id,
      categoria_id: input.categoria_id,
      forma_pagamento: input.forma_pagamento,
      status: i === 0 ? input.status : 'pendente',
      recorrencia: input.recorrencia,
      parcela_atual: totalParcelas > 1 ? i + 1 : null,
      parcela_total: totalParcelas > 1 ? totalParcelas : null,
      grupo_parcelamento_id: grupoParcelamentoId,
      grupo_recorrencia_id: grupoRecorrenciaId,
      observacoes: input.observacoes ?? null,
    };
  });

  const { data, error } = await supabase.from('transactions').insert(linhas).select();
  if (error) throw error;
  return (data ?? []) as Transaction[];
}

export async function updateTransaction(id: string, input: Partial<Transaction>): Promise<void> {
  const { error } = await supabase.from('transactions').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await supabase.from('transactions').delete().eq('id', id);
  if (error) throw error;
}

/** Insere várias transações importadas de um CSV (sem parcelamento/recorrência). */
export async function importTransactions(
  userId: string,
  linhas: Array<Pick<Transaction, 'descricao' | 'valor' | 'data' | 'tipo'>>
): Promise<number> {
  const payload = linhas.map((l) => ({
    user_id: userId,
    descricao: l.descricao,
    valor: l.valor,
    data: l.data,
    tipo: l.tipo,
    forma_pagamento: 'outro' as const,
    status: 'pago' as const,
    recorrencia: 'nenhuma' as const,
  }));
  const { error } = await supabase.from('transactions').insert(payload);
  if (error) throw error;
  return payload.length;
}

function arredondar(valor: number): number {
  return Math.round(valor * 100) / 100;
}
