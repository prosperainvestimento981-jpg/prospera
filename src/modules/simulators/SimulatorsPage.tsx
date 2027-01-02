import { useMemo, useState } from 'react';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { HelpTooltip } from '@/components/ui/HelpTooltip';
import { formatCurrencyBRL } from '@/calculations/format';
import { aporteMensalParaAtingirAlvo, capitalParaRendaPassiva, simularJurosCompostos } from '@/calculations/jurosCompostos';

export function SimulatorsPage() {
  const [capitalInicial, setCapitalInicial] = useState('1000');
  const [aporteMensal, setAporteMensal] = useState('300');
  const [taxaMensalPercentual, setTaxaMensalPercentual] = useState('0.8');
  const [meses, setMeses] = useState('120');

  const [valorAlvo, setValorAlvo] = useState('100000');
  const [prazoMeses, setPrazoMeses] = useState('60');

  const [rendaDesejada, setRendaDesejada] = useState('2000');
  const [taxaRendaPercentual, setTaxaRendaPercentual] = useState('0.6');

  const taxaMensal = Number(taxaMensalPercentual.replace(',', '.')) / 100;

  const evolucao = useMemo(() => {
    try {
      return simularJurosCompostos({
        capitalInicial: Number(capitalInicial.replace(',', '.')) || 0,
        aporteMensal: Number(aporteMensal.replace(',', '.')) || 0,
        taxaMensal: taxaMensal || 0,
        meses: Math.max(0, Number(meses) || 0),
      });
    } catch {
      return [];
    }
  }, [capitalInicial, aporteMensal, taxaMensal, meses]);

  const ultimoPonto = evolucao.at(-1);

  const aporteNecessario = useMemo(() => {
    try {
      return aporteMensalParaAtingirAlvo(
        Number(valorAlvo.replace(',', '.')) || 0,
        Number(capitalInicial.replace(',', '.')) || 0,
        taxaMensal || 0,
        Math.max(1, Number(prazoMeses) || 1)
      );
    } catch {
      return 0;
    }
  }, [valorAlvo, capitalInicial, taxaMensal, prazoMeses]);

  const capitalParaRenda = useMemo(() => {
    try {
      const taxa = Number(taxaRendaPercentual.replace(',', '.')) / 100;
      return capitalParaRendaPassiva(Number(rendaDesejada.replace(',', '.')) || 0, taxa || 0.0001);
    } catch {
      return 0;
    }
  }, [rendaDesejada, taxaRendaPercentual]);

  return (
    <div className="space-y-6">
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Simulador de juros compostos</h2>
          <HelpTooltip titulo="Simuladores">
            <p>Três calculadoras independentes, sem ligação com seus lançamentos reais — só para planejar:</p>
            <p>
              <strong>Juros compostos:</strong> quanto seu dinheiro cresce com um aporte mensal fixo.
            </p>
            <p>
              <strong>Aporte para atingir um alvo:</strong> quanto investir por mês para chegar num valor, em X
              meses.
            </p>
            <p>
              <strong>Renda passiva:</strong> quanto capital acumular para viver de uma renda mensal sem consumir o
              principal.
            </p>
          </HelpTooltip>
        </div>
        <div className="grid gap-3 sm:grid-cols-4">
          <Field label="Capital inicial" value={capitalInicial} onChange={setCapitalInicial} />
          <Field label="Aporte mensal" value={aporteMensal} onChange={setAporteMensal} />
          <Field label="Taxa mensal (%)" value={taxaMensalPercentual} onChange={setTaxaMensalPercentual} />
          <Field label="Meses" value={meses} onChange={setMeses} />
        </div>
        {ultimoPonto && (
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Resultado label="Saldo final" valor={ultimoPonto.saldo} />
            <Resultado label="Total aportado" valor={ultimoPonto.totalAportado} />
            <Resultado label="Total em juros" valor={ultimoPonto.totalJuros} />
          </div>
        )}
        <p className="mt-3 text-xs text-gray-400">
          Cenários conservador/intermediário/otimista: refaça a simulação variando a taxa mensal (ex.: 0,5% / 0,8% /
          1,2%) para comparar.
        </p>
      </Card>

      <Card>
        <h2 className="mb-3 text-base font-semibold">Quanto preciso aportar por mês?</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          <Field label="Valor alvo" value={valorAlvo} onChange={setValorAlvo} />
          <Field label="Prazo (meses)" value={prazoMeses} onChange={setPrazoMeses} />
          <Field label="Taxa mensal (%)" value={taxaMensalPercentual} onChange={setTaxaMensalPercentual} />
        </div>
        <div className="mt-4">
          <Resultado label="Aporte mensal necessário" valor={aporteNecessario} />
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 text-base font-semibold">Quanto preciso acumular para uma renda passiva?</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Renda mensal desejada" value={rendaDesejada} onChange={setRendaDesejada} />
          <Field label="Rendimento mensal esperado (%)" value={taxaRendaPercentual} onChange={setTaxaRendaPercentual} />
        </div>
        <div className="mt-4">
          <Resultado label="Capital necessário" valor={capitalParaRenda} />
        </div>
        <p className="mt-3 text-xs text-gray-400">
          Premissa: rendimento nominal mensal informado por você; valores não consideram inflação nem impostos.
        </p>
      </Card>
    </div>
  );
}

function Field({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <label className="mb-1 block text-xs text-gray-500">{label}</label>
      <Input type="number" step="0.01" value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Resultado({ label, valor }: { label: string; valor: number }) {
  return (
    <div className="rounded-lg bg-prospera-50 p-3 dark:bg-prospera-900/20">
      <p className="text-xs text-gray-500">{label}</p>
      <p className="text-lg font-semibold text-prospera-700 dark:text-prospera-300">{formatCurrencyBRL(valor)}</p>
    </div>
  );
}
