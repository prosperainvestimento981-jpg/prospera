import { supabase } from '@/lib/supabaseClient';
import type { Debt } from '@/types/database';

export async function listDebts(): Promise<Debt[]> {
  const { data, error } = await supabase.from('debts').select('*').order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Debt[];
}

export async function createDebt(
  userId: string,
  input: Pick<Debt, 'descricao' | 'valor_total' | 'valor_pago' | 'taxa_juros_mensal' | 'parcelas_total' | 'data_prevista_quitacao'>
): Promise<Debt> {
  const { data, error } = await supabase
    .from('debts')
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data as Debt;
}

export async function updateDebt(id: string, input: Partial<Debt>): Promise<void> {
  const { error } = await supabase.from('debts').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteDebt(id: string): Promise<void> {
  const { error } = await supabase.from('debts').delete().eq('id', id);
  if (error) throw error;
}
