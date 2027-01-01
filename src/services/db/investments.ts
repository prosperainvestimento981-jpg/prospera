import { supabase } from '@/lib/supabaseClient';
import type { InvestmentAsset, InvestmentMovement, InvestmentPriceSnapshot, InvestmentType } from '@/types/database';

export async function listAssets(): Promise<InvestmentAsset[]> {
  const { data, error } = await supabase.from('investment_assets').select('*').order('nome', { ascending: true });
  if (error) throw error;
  return (data ?? []) as InvestmentAsset[];
}

export async function createAsset(
  userId: string,
  input: { nome: string; tipo: InvestmentType; ticker: string | null }
): Promise<InvestmentAsset> {
  const { data, error } = await supabase
    .from('investment_assets')
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data as InvestmentAsset;
}

export async function deleteAsset(id: string): Promise<void> {
  const { error } = await supabase.from('investment_assets').delete().eq('id', id);
  if (error) throw error;
}

export async function listMovements(): Promise<InvestmentMovement[]> {
  const { data, error } = await supabase
    .from('investment_movements')
    .select('*')
    .order('data', { ascending: false });
  if (error) throw error;
  return (data ?? []) as InvestmentMovement[];
}

export async function createMovement(
  userId: string,
  input: Pick<InvestmentMovement, 'ativo_id' | 'tipo' | 'quantidade' | 'preco_unitario' | 'custos' | 'data'>
): Promise<InvestmentMovement> {
  const { data, error } = await supabase
    .from('investment_movements')
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data as InvestmentMovement;
}

export async function deleteMovement(id: string): Promise<void> {
  const { error } = await supabase.from('investment_movements').delete().eq('id', id);
  if (error) throw error;
}

/** Última cotação informada manualmente por ativo (nunca inventada). */
export async function listLatestSnapshots(): Promise<InvestmentPriceSnapshot[]> {
  const { data, error } = await supabase
    .from('investment_price_snapshots')
    .select('*')
    .order('data', { ascending: false });
  if (error) throw error;
  return (data ?? []) as InvestmentPriceSnapshot[];
}

export async function upsertSnapshot(
  userId: string,
  input: { ativo_id: string; preco: number; data: string }
): Promise<void> {
  const { error } = await supabase
    .from('investment_price_snapshots')
    .upsert({ ...input, user_id: userId }, { onConflict: 'ativo_id,data' });
  if (error) throw error;
}
