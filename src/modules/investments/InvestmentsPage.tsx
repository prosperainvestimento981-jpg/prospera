import { useEffect, useMemo, useState, type FormEvent } from 'react';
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
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { formatCurrencyBRL } from '@/calculations/format';
import { posicaoAtivo, valorCarteira } from '@/calculations/financas';
import { buscarCotacaoGratuita } from '@/services/quotes';

const tiposAtivo: { value: InvestmentType; label: string }[] = [
  { value: 'acao', label: 'Ação' },
  { value: 'fii', label: 'Fundo Imobiliário (FII)' },
  { value: 'etf', label: 'ETF' },
  { value: 'tesouro_direto', label: 'Tesouro Direto' },
  { value: 'cdb', label: 'CDB' },
  { value: 'lci', label: 'LCI' },
  { value: 'lca', label: 'LCA' },
  { value: 'outro', label: 'Outro' },
];

export function InvestmentsPage() {
  const { user } = useAuth();
  const [ativos, setAtivos] = useState<InvestmentAsset[]>([]);
  const [movimentos, setMovimentos] = useState<InvestmentMovement[]>([]);
  const [snapshots, setSnapshots] = useState<InvestmentPriceSnapshot[]>([]);
  const [loading, setLoading] = useState(true);

  const [nomeAtivo, setNomeAtivo] = useState('');
  const [tickerAtivo, setTickerAtivo] = useState('');
  const [tipoAtivo, setTipoAtivo] = useState<InvestmentType>('acao');

  const [ativoMovSelecionado, setAtivoMovSelecionado] = useState('');
  const [tipoMovimento, setTipoMovimento] = useState<InvestmentMovementType>('compra');
  const [quantidade, setQuantidade] = useState('');
  const [precoUnitario, setPrecoUnitario] = useState('');
  const [dataMovimento, setDataMovimento] = useState(() => new Date().toISOString().slice(0, 10));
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

  async function handleCriarAtivo(e: FormEvent) {
    e.preventDefault();
    if (!user || !nomeAtivo) return;
    await createAsset(user.id, { nome: nomeAtivo, tipo: tipoAtivo, ticker: tickerAtivo || null });
    setNomeAtivo('');
    setTickerAtivo('');
    await carregar();
  }

  async function handleRegistrarMovimento(e: FormEvent) {
    e.preventDefault();
    if (!user || !ativoMovSelecionado) return;
    await createMovement(user.id, {
      ativo_id: ativoMovSelecionado,
      tipo: tipoMovimento,
      quantidade: Number(quantidade.replace(',', '.')),
      preco_unitario: precoUnitario ? Number(precoUnitario.replace(',', '.')) : null,
      custos: 0,
      data: dataMovimento,
    });
    if (precoUnitario) {
      await upsertSnapshot(user.id, {
        ativo_id: ativoMovSelecionado,
        preco: Number(precoUnitario.replace(',', '.')),
        data: dataMovimento,
      });
    }
    setQuantidade('');
    setPrecoUnitario('');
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
        <Card>
          <h2 className="mb-3 text-base font-semibold">Novo ativo</h2>
          <form onSubmit={handleCriarAtivo} className="space-y-3">
            <Input placeholder="Nome (ex.: Petrobras PN)" value={nomeAtivo} onChange={(e) => setNomeAtivo(e.target.value)} required />
            <Input placeholder="Ticker (ex.: PETR4)" value={tickerAtivo} onChange={(e) => setTickerAtivo(e.target.value)} />
            <Select value={tipoAtivo} onChange={(e) => setTipoAtivo(e.target.value as InvestmentType)}>
              {tiposAtivo.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </Select>
            <Button type="submit" className="w-full">
              Adicionar ativo
            </Button>
          </form>
        </Card>

        <Card>
          <h2 className="mb-3 text-base font-semibold">Registrar movimentação</h2>
          <form onSubmit={handleRegistrarMovimento} className="space-y-3">
            <Select value={ativoMovSelecionado} onChange={(e) => setAtivoMovSelecionado(e.target.value)} required>
              <option value="">Selecione o ativo</option>
              {ativos.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.nome} {a.ticker ? `(${a.ticker})` : ''}
                </option>
              ))}
            </Select>
            <div className="flex gap-2">
              <Button
                type="button"
                variant={tipoMovimento === 'compra' ? 'primary' : 'secondary'}
                className="flex-1"
                onClick={() => setTipoMovimento('compra')}
              >
                Compra
              </Button>
              <Button
                type="button"
                variant={tipoMovimento === 'venda' ? 'primary' : 'secondary'}
                className="flex-1"
                onClick={() => setTipoMovimento('venda')}
              >
                Venda
              </Button>
            </div>
            <Input
              type="number"
              step="0.00000001"
              placeholder="Quantidade"
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
              required
            />
            <Input
              type="number"
              step="0.01"
              placeholder="Preço unitário (cotação informada por você)"
              value={precoUnitario}
              onChange={(e) => setPrecoUnitario(e.target.value)}
            />
            <Input type="date" value={dataMovimento} onChange={(e) => setDataMovimento(e.target.value)} />
            <Button type="submit" className="w-full">
              Registrar
            </Button>
          </form>
        </Card>

        <div className="space-y-3">
          <h2 className="text-base font-semibold">Ativos</h2>
          {avisoCotacao && <p className="text-xs text-amber-700">{avisoCotacao}</p>}
          {loading ? (
            <p className="text-sm text-gray-500">Carregando…</p>
          ) : ativos.length === 0 ? (
            <Card>
              <p className="text-sm text-gray-500">Nenhum ativo cadastrado ainda.</p>
            </Card>
          ) : (
            ativos.map((ativo) => {
              const posicao = posicaoAtivo(movimentos.filter((m) => m.ativo_id === ativo.id));
              return (
                <Card key={ativo.id} className="flex items-center justify-between">
                  <div>
                    <p className="font-medium">
                      {ativo.nome} {ativo.ticker ? <span className="text-xs text-gray-400">({ativo.ticker})</span> : null}
                    </p>
                    <p className="text-xs text-gray-500">Quantidade atual: {posicao.quantidade}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="secondary"
                      disabled={atualizandoCotacao === ativo.id}
                      onClick={() => handleAtualizarCotacao(ativo)}
                    >
                      {atualizandoCotacao === ativo.id ? 'Buscando…' : 'Atualizar cotação'}
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={async () => {
                        await deleteAsset(ativo.id);
                        await carregar();
                      }}
                    >
                      Excluir
                    </Button>
                  </div>
                </Card>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
