import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { HelpTooltip } from '@/components/ui/HelpTooltip';
import { posicaoAtivo } from '@/calculations/financas';
import type { InvestmentAsset, InvestmentMovement } from '@/types/database';

export interface AssetListProps {
  ativos: InvestmentAsset[];
  movimentos: InvestmentMovement[];
  loading: boolean;
  avisoCotacao: string | null;
  atualizandoCotacao: string | null;
  onAtualizarCotacao: (ativo: InvestmentAsset) => void;
  onExcluir: (id: string) => void;
}

/** Lista de ativos com posição atual e ações de atualizar cotação / excluir. */
export function AssetList({
  ativos,
  movimentos,
  loading,
  avisoCotacao,
  atualizandoCotacao,
  onAtualizarCotacao,
  onExcluir,
}: AssetListProps) {
  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-semibold">Ativos</h2>
        <HelpTooltip titulo="Investimentos">
          <p>Cadastre cada ativo uma vez e registre compras/vendas como movimentações.</p>
          <p>
            "Atualizar cotação" busca o preço mais recente numa API pública gratuita (quando o ativo tem ticker).
            Se não conseguir, é só informar o preço manualmente numa nova movimentação.
          </p>
        </HelpTooltip>
      </div>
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
                <Button variant="secondary" disabled={atualizandoCotacao === ativo.id} onClick={() => onAtualizarCotacao(ativo)}>
                  {atualizandoCotacao === ativo.id ? 'Buscando…' : 'Atualizar cotação'}
                </Button>
                <Button variant="ghost" onClick={() => onExcluir(ativo.id)}>
                  Excluir
                </Button>
              </div>
            </Card>
          );
        })
      )}
    </div>
  );
}
