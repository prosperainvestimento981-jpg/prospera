import { useEffect, useState } from 'react';
import { useAuth } from '@/modules/auth/AuthContext';
import { supabase } from '@/lib/supabaseClient';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { formatCurrencyBRL } from '@/calculations/format';
import type { Profile } from '@/types/database';

export function DashboardPage() {
  const { user, signOut } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from('profiles')
      .select('*')
      .eq('id', user.id)
      .single()
      .then(({ data }) => {
        setProfile(data as Profile | null);
        setLoading(false);
      });
  }, [user]);

  // Fase 1 entrega apenas a casca do dashboard: autenticação funcionando e
  // a estrutura dos indicadores. Os valores reais (receitas, despesas,
  // patrimônio) chegam na Fase 2, quando o módulo de lançamentos existir.
  const indicadores = [
    { label: 'Patrimônio líquido', valor: 0 },
    { label: 'Saldo disponível', valor: 0 },
    { label: 'Receitas do mês', valor: 0 },
    { label: 'Despesas do mês', valor: 0 },
  ];

  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      <header className="mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-prospera-700 dark:text-prospera-400">Próspera</h1>
          <p className="text-sm text-gray-500">
            Olá{profile?.nome ? `, ${profile.nome}` : ''} — aqui está o seu resumo financeiro.
          </p>
        </div>
        <Button variant="ghost" onClick={signOut}>
          Sair
        </Button>
      </header>

      {loading ? (
        <p className="text-sm text-gray-500">Carregando…</p>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {indicadores.map((item) => (
              <Card key={item.label}>
                <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{item.label}</p>
                <p className="mt-2 text-xl font-semibold">{formatCurrencyBRL(item.valor)}</p>
              </Card>
            ))}
          </div>

          <Card className="mt-6">
            <h2 className="mb-2 text-base font-semibold">Próximos passos</h2>
            <p className="text-sm text-gray-500">
              A Fase 1 entrega autenticação, conexão com o Supabase e esta estrutura de dashboard. Os módulos de
              receitas/despesas, contas, cartões e inteligência financeira chegam nas próximas fases, conforme o
              plano de desenvolvimento por etapas.
            </p>
          </Card>
        </>
      )}
    </div>
  );
}
