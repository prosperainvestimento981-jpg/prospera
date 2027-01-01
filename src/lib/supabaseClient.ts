import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !anonKey) {
  // eslint-disable-next-line no-console
  console.warn(
    'Supabase não configurado: defina VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY em um arquivo .env.local (veja .env.example).'
  );
}

// Observação: o tipo `Database` (src/types/database.ts) descreve o schema para uso manual
// (services/db/*) com casts explícitos. Não é passado como genérico aqui porque o
// supabase-js exige o shape completo (Relationships etc.) para inferir tipos de insert/update
// automaticamente — preferimos tipagem explícita e simples nos serviços a replicar esse shape.
export const supabase = createClient(url ?? '', anonKey ?? '');
