import { useEffect, useMemo, useState } from 'react';
import { useAuth } from '@/modules/auth/AuthContext';
import {
  createAsset,
  createMovement,
  deleteAsset,
  listAssets,
  listLatestSnapshots,
  listMovements,
  upsertSnapshot,
} from '@/services/db/investments';
import type { InvestmentAsset, InvestmentMovement, InvestmentMovementType, InvestmentPriceSnapshot, InvestmentType } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { formatCurrencyBRL } from '@/calculations/format';
import { valorCarteira } from '@/calculations/financas';
import { buscarCotacaoGratuita } from '@/services/quotes';
import { AssetForm } from './components/AssetForm';
import { MovementForm } from './components/MovementForm';
import { AssetList } from './components/AssetList';

export function InvestmentsPage() {
  const { user } = useAuth();
  const [ativos, setAtivos] = useState<InvestmentAsset[]>([]);
  const [movimentos, setMovimentos] = useState<InvestmentMovement[]>([]);
  const [snapshots, setSnapshots] = useState<InvestmentPriceSnapshot[]>([]);
  const [loading, setLoading] = useState(true);
  const [atualizandoCotacao, setAtualizandoCotacao] = useState<string | null>(null);
  const [avisoCotacao, setAvisoCotacao] = useState<string | null>(null);

  async function carregar() {
    setLoading(true);
    const [a, m, s] = await Promise.all([listAssets(), listMovements(), listLatestSnapshots()]);
    setAtivos(a);
    setMovimentos(m);
    setSnapshots(s);
    setLoading(false);
  }

  useEffect(() => {
    carregar();
  }, []);

  const valorTotalCarteira = useMemo(() => valorCarteira(ativos, movimentos, snapshots), [ativos, movimentos, snapshots]);

  async function handleCriarAtivo(input: { nome: string; tipo: InvestmentType; ticker: string | null }) {
    if (!user) return;
    await createAsset(user.id, input);
    await carregar();
  }

  async function handleRegistrarMovimento(input: {
    ativo_id: string;
    tipo: InvestmentMovementType;
    quantidade: number;
    preco_unitario: number | null;
    data: string;
  }) {
    if (!user) return;
    await createMovement(user.id, { ...input, custos: 0 });
    if (input.preco_unitario) {
      await upsertSnapshot(user.id, { ativo_id: input.ativo_id, preco: input.preco_unitario, data: input.data });
    }
    await carregar();
  }

  async function handleAtualizarCotacao(ativo: InvestmentAsset) {
    if (!user || !ativo.ticker) {
      setAvisoCotacao('Esse ativo não tem ticker cadastrado — atualize a cotação manualmente registrando uma movimentação.');
      return;
    }
    setAtualizandoCotacao(ativo.id);
    setAvisoCotacao(null);
    const resultado = await buscarCotacaoGratuita(ativo.ticker);
    if (resultado) {
      await upsertSnapshot(user.id, { ativo_id: ativo.id, preco: resultado.preco, data: resultado.data });
      await carregar();
    } else {
      setAvisoCotacao(
        `Não foi possível buscar a cotação de "${ativo.ticker}" agora (API gratuita indisponível ou sem internet). Você pode informar o preço manualmente registrando uma movimentação.`
      );
    }
    setAtualizandoCotacao(null);
  }

  async function handleExcluir(id: string) {
    await deleteAsset(id);
    await carregar();
  }

  return (
    <div className="space-y-6">
      <Card>
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">Carteira consolidada</p>
        <p className="mt-1 text-2xl font-semibold">{formatCurrencyBRL(valorTotalCarteira)}</p>
        <p className="mt-1 text-xs text-gray-400">
          Calculado com a cotação manual mais recente informada por ativo (quando não há cotação, usa-se o custo de
          aquisição).
        </p>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <AssetForm onCriar={handleCriarAtivo} />
        <MovementForm ativos={ativos} onRegistrar={handleRegistrarMovimento} />
        <AssetList
          ativos={ativos}
          movimentos={movimentos}
          loading={loading}
          avisoCotacao={avisoCotacao}
          atualizandoCotacao={atualizandoCotacao}
          onAtualizarCotacao={handleAtualizarCotacao}
          onExcluir={handleExcluir}
        />
      </div>
    </div>
  );
}
