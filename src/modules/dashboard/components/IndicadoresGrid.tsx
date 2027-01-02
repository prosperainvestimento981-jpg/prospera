import { Card } from '@/components/ui/Card';
import { formatCurrencyBRL } from '@/calculations/format';

export interface IndicadoresGridProps {
  patrimonio: number;
  saldo: number;
  receitasMes: number;
  despesasMes: number;
  capacidade: number;
}

/** Cartões de resumo do topo do Dashboard: patrimônio, saldo, receitas/despesas e capacidade de investir. */
export function IndicadoresGrid({ patrimonio, saldo, receitasMes, despesasMes, capacidade }: IndicadoresGridProps) {
  const indicadores = [
    { label: 'Patrimônio líquido', valor: patrimonio, destaque: true },
    { label: 'Saldo disponível', valor: saldo },
    { label: 'Receitas do mês', valor: receitasMes, positivo: true },
    { label: 'Despesas do mês', valor: despesasMes },
  ];

  return (
    <>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {indicadores.map((item) => (
          <Card key={item.label} className={item.destaque ? 'ring-1 ring-prospera-200 dark:ring-prospera-800' : ''}>
            <p className="text-xs font-medium uppercase tracking-wide text-gray-500">{item.label}</p>
            <p
              className={`mt-2 text-xl font-semibold ${
                item.positivo ? 'text-prospera-700 dark:text-prospera-400' : ''
              }`}
            >
              {formatCurrencyBRL(item.valor)}
            </p>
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
    </>
  );
}
