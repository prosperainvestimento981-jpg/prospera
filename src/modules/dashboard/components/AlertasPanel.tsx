import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { HelpTooltip } from '@/components/ui/HelpTooltip';
import type { Alerta } from '@/calculations/alertas';

export interface AlertasPanelProps {
  alertas: Alerta[];
}

/** Painel de alertas do Dashboard: contas a vencer/atrasadas, dívidas atrasadas, cartão no limite, etc. */
export function AlertasPanel({ alertas }: AlertasPanelProps) {
  if (alertas.length === 0) return null;

  return (
    <Card>
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-base font-semibold">Alertas</h2>
        <HelpTooltip titulo="Alertas">
          <p>
            O Próspera avisa sozinho sobre: contas a vencer ou atrasadas, dívidas atrasadas, metas fora do prazo,
            cartão perto do limite e saldo insuficiente — tudo calculado a partir dos seus próprios lançamentos,
            sem nenhum serviço externo.
          </p>
          <p>
            Os avisos aparecem aqui sempre que você abrir o app (são só dentro do app, sem notificação por e-mail
            ou push).
          </p>
        </HelpTooltip>
      </div>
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
  );
}
