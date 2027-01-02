import { useMemo, useState } from 'react';
import { listTransactions } from '@/services/db/transactions';
import { listCategories } from '@/services/db/categories';
import { exportarRelatorioExcel, exportarRelatorioPDF } from '@/services/export';
import { intervaloDoPeriodo, montarLinhasRelatorio, resumirRelatorio, type PeriodoRelatorio } from '@/calculations/relatorios';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { HelpTooltip } from '@/components/ui/HelpTooltip';
import { formatCurrencyBRL } from '@/calculations/format';

const periodos: { value: PeriodoRelatorio; label: string }[] = [
  { value: 'mensal', label: 'Mensal' },
  { value: 'trimestral', label: 'Trimestral' },
  { value: 'anual', label: 'Anual' },
];

export function ReportsPage() {
  const [periodo, setPeriodo] = useState<PeriodoRelatorio>('mensal');
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resumo, setResumo] = useState<{ receitas: number; despesas: number; saldo: number; titulo: string } | null>(
    null
  );

  const intervalo = useMemo(() => intervaloDoPeriodo(periodo, new Date()), [periodo]);

  async function gerarDados() {
    const [transacoes, categorias] = await Promise.all([
      listTransactions(intervalo.inicio, intervalo.fim),
      listCategories(),
    ]);
    const linhas = montarLinhasRelatorio(transacoes, categorias);
    const resumoCalculado = resumirRelatorio(linhas);
    return { linhas, resumoCalculado };
  }

  async function handleExportar(formato: 'pdf' | 'excel') {
    setGerando(true);
    setErro(null);
    try {
      const { linhas, resumoCalculado } = await gerarDados();
      if (formato === 'pdf') exportarRelatorioPDF(intervalo.titulo, linhas, resumoCalculado);
      else exportarRelatorioExcel(intervalo.titulo, linhas, resumoCalculado);
      setResumo({
        receitas: resumoCalculado.totalReceitas,
        despesas: resumoCalculado.totalDespesas,
        saldo: resumoCalculado.saldo,
        titulo: intervalo.titulo,
      });
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao gerar relatório.');
    } finally {
      setGerando(false);
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <Card>
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Relatórios</h2>
          <HelpTooltip titulo="Relatórios">
            <p>Escolha o período (mensal, trimestral ou anual) e veja o resumo de receitas e despesas.</p>
            <p>
              Os botões de exportar geram um arquivo <strong>PDF</strong> ou <strong>Excel</strong> direto no seu
              celular/computador — tudo local, sem nenhum serviço pago envolvido.
            </p>
          </HelpTooltip>
        </div>
        <div className="space-y-3">
          <div>
            <label className="mb-1 block text-xs text-gray-500">Período</label>
            <Select value={periodo} onChange={(e) => setPeriodo(e.target.value as PeriodoRelatorio)}>
              {periodos.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </Select>
          </div>
          <p className="text-xs text-gray-400">Período selecionado: {intervalo.titulo}</p>

          {erro && <p className="text-sm text-red-600">{erro}</p>}

          <div className="flex gap-2">
            <Button className="flex-1" disabled={gerando} onClick={() => handleExportar('pdf')}>
              {gerando ? 'Gerando…' : 'Exportar PDF'}
            </Button>
            <Button variant="secondary" className="flex-1" disabled={gerando} onClick={() => handleExportar('excel')}>
              {gerando ? 'Gerando…' : 'Exportar Excel'}
            </Button>
          </div>
          <p className="text-[11px] text-gray-400">
            Os arquivos são gerados direto no seu navegador — nenhum dado é enviado para servidores externos.
          </p>
        </div>
      </Card>

      {resumo && (
        <Card>
          <h3 className="mb-2 text-sm font-semibold">Resumo de {resumo.titulo}</h3>
          <div className="grid grid-cols-3 gap-3 text-sm">
            <div>
              <p className="text-xs text-gray-500">Receitas</p>
              <p className="font-medium text-prospera-700">{formatCurrencyBRL(resumo.receitas)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Despesas</p>
              <p className="font-medium">{formatCurrencyBRL(resumo.despesas)}</p>
            </div>
            <div>
              <p className="text-xs text-gray-500">Saldo</p>
              <p className="font-medium">{formatCurrencyBRL(resumo.saldo)}</p>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}
