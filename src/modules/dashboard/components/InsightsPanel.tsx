import { Card } from '@/components/ui/Card';
import type { Insight } from '@/calculations/insights';

export interface InsightsPanelProps {
  insights: Insight[];
}

/** Painel "Próspera AI": diagnóstico do mês gerado por regras locais (sem IA paga). */
export function InsightsPanel({ insights }: InsightsPanelProps) {
  if (insights.length === 0) return null;

  return (
    <Card>
      <h2 className="mb-3 text-base font-semibold">Próspera AI — diagnóstico do mês</h2>
      <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-300">
        {insights.map((insight, i) => (
          <li key={i}>• {insight.mensagem}</li>
        ))}
      </ul>
    </Card>
  );
}
