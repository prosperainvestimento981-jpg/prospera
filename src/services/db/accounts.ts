import { supabase } from '@/lib/supabaseClient';
import type { Account } from '@/types/database';

export async function listAccounts(): Promise<Account[]> {
  const { data, error } = await supabase.from('accounts').select('*').order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Account[];
}

export async function createAccount(
  userId: string,
  input: Pick<Account, 'nome' | 'tipo' | 'instituicao' | 'saldo_inicial'>
): Promise<Account> {
  const { data, error } = await supabase
    .from('accounts')
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data as Account;
}

export async function updateAccount(id: string, input: Partial<Account>): Promise<void> {
  const { error } = await supabase.from('accounts').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteAccount(id: string): Promise<void> {
  const { error } = await supabase.from('accounts').delete().eq('id', id);
  if (error) throw error;
}
