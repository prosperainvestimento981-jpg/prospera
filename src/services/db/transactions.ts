import { supabase } from '@/lib/supabaseClient';
import type { Transaction, MovementType, PaymentMethod, RecurrenceType, TransactionStatus } from '@/types/database';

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
  observacoes?: string | null;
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
 * Cria um lançamento. Se houver parcelamento (parcela_total > 1), cria as parcelas futuras
 * automaticamente, uma por mês, todas ligadas por um grupo_parcelamento_id comum.
 */
export async function createTransaction(userId: string, input: NovaTransacaoInput): Promise<Transaction[]> {
  const totalParcelas = input.parcela_total && input.parcela_total > 1 ? input.parcela_total : 1;
  const grupoParcelamentoId = totalParcelas > 1 ? crypto.randomUUID() : null;

  const linhas = Array.from({ length: totalParcelas }, (_, i) => {
    const data = new Date(`${input.data}T00:00:00`);
    data.setMonth(data.getMonth() + i);
    return {
      user_id: userId,
      descricao: input.descricao,
      valor: totalParcelas > 1 ? arredondar(input.valor / totalParcelas) : input.valor,
      data: data.toISOString().slice(0, 10),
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
