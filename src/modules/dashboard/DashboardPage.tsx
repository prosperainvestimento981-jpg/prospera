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
import { IndicadoresGrid } from './components/IndicadoresGrid';
import { AlertasPanel } from './components/AlertasPanel';
import { InsightsPanel } from './components/InsightsPanel';

function limitesDoMes(referencia: Date) {
  const inicio = new Date(referencia.getFullYear(), referencia.getMonth(), 1);
  const fim = new Date(referencia.getFullYear(), referencia.getMonth() + 1, 0);
  return { inicio: inicio.toISOString().slice(0, 10), fim: fim.toISOString().slice(0, 10) };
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
          <IndicadoresGrid
            patrimonio={patrimonio}
            saldo={saldo}
            receitasMes={receitasMes}
            despesasMes={despesasMes}
            capacidade={capacidade}
          />
          <AlertasPanel alertas={alertas} />
          <InsightsPanel insights={insights} />
        </>
      )}
    </div>
  );
}
