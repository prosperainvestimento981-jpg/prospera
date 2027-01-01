import { supabase } from '@/lib/supabaseClient';
import type { Card, CardInvoice } from '@/types/database';

export async function listCards(): Promise<Card[]> {
  const { data, error } = await supabase.from('cards').select('*').order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Card[];
}

export async function createCard(
  userId: string,
  input: Pick<Card, 'nome' | 'limite' | 'dia_fechamento' | 'dia_vencimento' | 'conta_vinculada_id'>
): Promise<Card> {
  const { data, error } = await supabase
    .from('cards')
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data as Card;
}

export async function updateCard(id: string, input: Partial<Card>): Promise<void> {
  const { error } = await supabase.from('cards').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteCard(id: string): Promise<void> {
  const { error } = await supabase.from('cards').delete().eq('id', id);
  if (error) throw error;
}

export async function listCardInvoices(cardId: string): Promise<CardInvoice[]> {
  const { data, error } = await supabase
    .from('card_invoices')
    .select('*')
    .eq('card_id', cardId)
    .order('mes_referencia', { ascending: false });
  if (error) throw error;
  return (data ?? []) as CardInvoice[];
}
