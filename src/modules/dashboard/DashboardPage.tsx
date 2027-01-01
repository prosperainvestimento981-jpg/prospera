import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/modules/auth/AuthContext';
import { supabase } from '@/lib/supabaseClient';
import { listAccounts } from '@/services/db/accounts';
import { listCards } from '@/services/db/cards';
import { listCategories } from '@/services/db/categories';
import { listTransactions } from '@/services/db/transactions';
import { listDebts } from '@/services/db/debts';
import { listGoals } from '@/services/db/goals';
import { listAssets, listLatestSnapshots, listMovements } from '@/services/db/investments';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { formatCurrencyBRL } from '@/calculations/format';
import {
  capacidadeInvestimento,
  patrimonioLiquido,
  saldoDisponivel,
  totalDividasAbertas,
  totalPorTipo,
  valorCarteira,
} from '@/calculations/financas';
import { gerarAlertas, type Alerta } from '@/calculations/alertas';
import { gerarInsights, type Insight } from '@/calculations/insights';
import type { Account, AlertSettings, Profile, Transaction } from '@/types/database';

function limitesDoMes(referencia: Date) {
  const inicio = new Date(referencia.getFullYear(), referencia.getMonth(), 1);
  const fim = new Date(referencia.getFullYear(), referencia.getMonth() + 1, 0);
  return { inicio: inicio.toISOString().slice(0, 10), fim: fim.toISOString().slice(0, 10) };
}

export function DashboardPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [contas, setContas] = useState<Account[]>([]);
  const [transacoesMes, setTransacoesMes] = useState<Transaction[]>([]);
  const [alertas, setAlertas] = useState<Alerta[]>([]);
  const [insights, setInsights] = useState<Insight[]>([]);
  const [patrimonio, setPatrimonio] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    carregarTudo();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  async function carregarTudo() {
    if (!user) return;
    setLoading(true);

    const hoje = new Date();
    const mesAtual = limitesDoMes(hoje);
    const mesAnteriorRef = new Date(hoje.getFullYear(), hoje.getMonth() - 1, 1);
    const mesAnterior = limitesDoMes(mesAnteriorRef);

    const [
      { data: profileData },
      contasData,
      categorias,
      transacoesAtual,
      transacoesAnterior,
      cartoes,
      dividas,
      metas,
      ativos,
      movimentos,
      snapshots,
      { data: alertSettingsData },
    ] = await Promise.all([
      supabase.from('profiles').select('*').eq('id', user.id).single(),
      listAccounts(),
      listCategories(),
      listTransactions(mesAtual.inicio, mesAtual.fim),
      listTransactions(mesAnterior.inicio, mesAnterior.fim),
      listCards(),
      listDebts(),
      listGoals(),
      listAssets(),
      listMovements(),
      listLatestSnapshots(),
      supabase.from('alert_settings').select('*').eq('user_id', user.id).single(),
    ]);

    setProfile(profileData as Profile | null);
    setContas(contasData);
    setTransacoesMes(transacoesAtual);

    const saldo = saldoDisponivel(contasData, transacoesAtual);
    const valorInvestimentos = valorCarteira(ativos, movimentos, snapshots);
    const dividasAbertas = totalDividasAbertas(dividas);
    setPatrimonio(patrimonioLiquido({ saldoContas: saldo, valorInvestimentos, dividasAbertas }));

    const config = (alertSettingsData as AlertSettings | null) ?? defaultAlertSettings(user.id);

    setAlertas(
      gerarAlertas({
        configuracoes: config,
        transacoesMesAtual: transacoesAtual,
        transacoesMesAnterior: transacoesAnterior,
        saldoDisponivel: saldo,
        cartoes,
        faturasPorCartao: {}, // faturas consolidadas chegam numa próxima iteração do módulo de cartões
        dividas,
        metas,
        hoje,
      })
    );

    const ultimoDiaDoMes = new Date(hoje.getFullYear(), hoje.getMonth() + 1, 0).getDate();
    setInsights(
      gerarInsights({
        transacoesMesAtual: transacoesAtual,
        transacoesMesAnterior: transacoesAnterior,
        categorias,
        rendaMensalLiquida: (profileData as Profile | null)?.renda_mensal_liquida ?? null,
        diasRestantesNoMes: ultimoDiaDoMes - hoje.getDate(),
      })
    );

    setLoading(false);
  }

  const receitasMes = useMemo(() => totalPorTipo(transacoesMes, 'receita'), [transacoesMes]);
  const despesasMes = useMemo(() => totalPorTipo(transacoesMes, 'despesa'), [transacoesMes]);
  const saldo = useMemo(() => saldoDisponivel(contas, transacoesMes), [contas, transacoesMes]);
  const capacidade = useMemo(() => capacidadeInvestimento(receitasMes, despesasMes), [receitasMes, despesasMes]);

  const indicadores = [
    { label: 'Patrimônio líquido', valor: patrimonio },
    { label: 'Saldo disponível', valor: saldo },
    { label: 'Receitas do mês', valor: receitasMes },
    { label: 'Despesas do mês', valor: despesasMes },
  ];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold text-prospera-700 dark:text-prospera-400">
          Olá{profile?.nome ? `, ${profile.nome}` : ''} 👋
        </h1>
        <p className="text-sm text-gray-500">Aqui está o seu resumo financeiro.</p>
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

          <Card>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Capacidade estimada de investimento</p>
            <p className="mt-2 text-xl font-semibold text-prospera-700 dark:text-prospera-400">
              {formatCurrencyBRL(capacidade)}
            </p>
            <p className="mt-1 text-xs text-gray-400">Receitas menos despesas do mês (nunca inferior a zero).</p>
          </Card>

          {alertas.length > 0 && (
            <Card>
              <h2 className="mb-3 text-base font-semibold">Alertas</h2>
              <div className="space-y-2">
                {alertas.map((alerta, i) => (
                  <div key={i} className="flex items-center gap-2 text-sm">
                    <Badge tone={alerta.severidade === 'critico' ? 'danger' : alerta.severidade === 'atencao' ? 'warning' : 'neutral'}>
                      {alerta.severidade}
                    </Badge>
                    <span>{alerta.mensagem}</span>
                  </div>
                ))}
              </div>
            </Card>
          )}

          {insights.length > 0 && (
            <Card>
              <h2 className="mb-3 text-base font-semibold">Próspera AI — diagnóstico do mês</h2>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
                {insights.map((insight, i) => (
                  <li key={i}>• {insight.mensagem}</li>
                ))}
              </ul>
            </Card>
          )}
        </>
      )}
    </div>
  );
}

function defaultAlertSettings(userId: string): AlertSettings {
  return {
    id: '',
    user_id: userId,
    contas_a_vencer: true,
    contas_atrasadas: true,
    gastos_excessivos: true,
    cartao_proximo_limite: true,
    saldo_insuficiente: true,
    metas_atrasadas: true,
    limite_percentual_cartao: 80,
    updated_at: '',
  };
}
