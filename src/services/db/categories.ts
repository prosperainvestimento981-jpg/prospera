import { supabase } from '@/lib/supabaseClient';
import type { Category, MovementType } from '@/types/database';

export async function listCategories(tipo?: MovementType): Promise<Category[]> {
  let query = supabase.from('categories').select('*').order('nome', { ascending: true });
  if (tipo) query = query.eq('tipo', tipo);
  const { data, error } = await query;
  if (error) throw error;
  return (data ?? []) as Category[];
}

export async function createCategory(
  userId: string,
  input: Pick<Category, 'nome' | 'tipo' | 'cor' | 'icone'>
): Promise<Category> {
  const { data, error } = await supabase
    .from('categories')
    .insert({ ...input, user_id: userId, fixa: false })
    .select()
    .single();
  if (error) throw error;
  return data as Category;
}
