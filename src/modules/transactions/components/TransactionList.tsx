import type { Category, Transaction } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { formatCurrencyBRL } from '@/calculations/format';

export interface TransactionListProps {
  transacoes: Transaction[];
  categorias: Category[];
  loading: boolean;
  onExcluir: (id: string) => void;
}

/** Lista de lançamentos do mês, com parcela/recorrência, status e ação de excluir. */
export function TransactionList({ transacoes, categorias, loading, onExcluir }: TransactionListProps) {
  if (loading) return <p className="text-sm text-gray-500">Carregando…</p>;

  if (transacoes.length === 0) {
    return (
      <Card>
        <p className="text-sm text-gray-500">Nenhum lançamento neste mês ainda.</p>
      </Card>
    );
  }

  return (
    <div className="space-y-2">
      {transacoes.map((t) => (
        <Card key={t.id} className="flex items-center justify-between py-3">
          <div>
            <p className="font-medium">
              {t.descricao}
              {t.parcela_total ? (
                <span className="ml-2 text-xs text-gray-400">
                  {t.parcela_atual}/{t.parcela_total}
                </span>
              ) : null}
              {t.grupo_recorrencia_id ? <span className="ml-2 text-xs text-gray-400">↻ recorrente</span> : null}
            </p>
            <p className="text-xs text-gray-500">
              {new Date(`${t.data}T00:00:00`).toLocaleDateString('pt-BR')} ·{' '}
              {categorias.find((c) => c.id === t.categoria_id)?.nome ?? 'Sem categoria'}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Badge tone={t.status === 'pago' ? 'success' : t.status === 'atrasado' ? 'danger' : 'neutral'}>
              {t.status}
            </Badge>
            <span className={`font-medium ${t.tipo === 'receita' ? 'text-prospera-700' : 'text-gray-900 dark:text-gray-100'}`}>
              {t.tipo === 'receita' ? '+' : '-'}
              {formatCurrencyBRL(t.valor)}
            </span>
            <Button variant="ghost" onClick={() => onExcluir(t.id)}>
              Excluir
            </Button>
          </div>
        </Card>
      ))}
    </div>
  );
}
