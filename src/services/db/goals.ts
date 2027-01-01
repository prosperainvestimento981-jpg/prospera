import { supabase } from '@/lib/supabaseClient';
import type { Goal } from '@/types/database';

export async function listGoals(): Promise<Goal[]> {
  const { data, error } = await supabase.from('goals').select('*').order('created_at', { ascending: true });
  if (error) throw error;
  return (data ?? []) as Goal[];
}

export async function createGoal(
  userId: string,
  input: Pick<Goal, 'nome' | 'tipo' | 'valor_alvo' | 'valor_atual' | 'prazo'>
): Promise<Goal> {
  const { data, error } = await supabase
    .from('goals')
    .insert({ ...input, user_id: userId })
    .select()
    .single();
  if (error) throw error;
  return data as Goal;
}

export async function updateGoal(id: string, input: Partial<Goal>): Promise<void> {
  const { error } = await supabase.from('goals').update(input).eq('id', id);
  if (error) throw error;
}

export async function deleteGoal(id: string): Promise<void> {
  const { error } = await supabase.from('goals').delete().eq('id', id);
  if (error) throw error;
}
