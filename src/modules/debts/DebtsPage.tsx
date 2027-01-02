import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '@/modules/auth/AuthContext';
import { createDebt, deleteDebt, listDebts, updateDebt } from '@/services/db/debts';
import type { Debt } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { HelpTooltip } from '@/components/ui/HelpTooltip';
import { formatCurrencyBRL } from '@/calculations/format';

export function DebtsPage() {
  const { user } = useAuth();
  const [dividas, setDividas] = useState<Debt[]>([]);
  const [loading, setLoading] = useState(true);
  const [descricao, setDescricao] = useState('');
  const [valorTotal, setValorTotal] = useState('');
  const [valorPago, setValorPago] = useState('0');
  const [taxaJuros, setTaxaJuros] = useState('');
  const [dataPrevista, setDataPrevista] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  async function carregar() {
    setLoading(true);
    setDividas(await listDebts());
    setLoading(false);
  }

  useEffect(() => {
    carregar();
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setErro(null);
    try {
      await createDebt(user.id, {
        descricao,
        valor_total: Number(valorTotal.replace(',', '.')),
        valor_pago: Number(valorPago.replace(',', '.')) || 0,
        taxa_juros_mensal: taxaJuros ? Number(taxaJuros.replace(',', '.')) : null,
        parcelas_total: null,
        data_prevista_quitacao: dataPrevista || null,
      });
      setDescricao('');
      setValorTotal('');
      setValorPago('0');
      setTaxaJuros('');
      setDataPrevista('');
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar dívida.');
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Nova dívida</h2>
          <HelpTooltip titulo="Dívidas e como o app avisa">
            <p>
              Cadastre dívidas (empréstimo, financiamento, parcelamento fora do cartão) com o valor total e, se
              tiver, a data de vencimento da próxima parcela.
            </p>
            <p>
              <strong>Como você é avisado:</strong> sempre que abrir o app, o Dashboard mostra um card de
              "Alertas" com dívidas atrasadas ou perto de vencer — em vermelho se já passou do prazo, em amarelo se
              está próximo. É só dentro do app (sem e-mail/push), então vale o hábito de abrir o Próspera com
              frequência.
            </p>
          </HelpTooltip>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input placeholder="Descrição" value={descricao} onChange={(e) => setDescricao(e.target.value)} required />
          <Input
            type="number"
            step="0.01"
            placeholder="Valor total"
            value={valorTotal}
            onChange={(e) => setValorTotal(e.target.value)}
            required
          />
          <Input
            type="number"
            step="0.01"
            placeholder="Valor já pago"
            value={valorPago}
            onChange={(e) => setValorPago(e.target.value)}
          />
          <Input
            type="number"
            step="0.01"
            placeholder="Taxa de juros mensal % (opcional)"
            value={taxaJuros}
            onChange={(e) => setTaxaJuros(e.target.value)}
          />
          <div>
            <label className="mb-1 block text-xs text-gray-500">Previsão de quitação</label>
            <Input type="date" value={dataPrevista} onChange={(e) => setDataPrevista(e.target.value)} />
          </div>
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          <Button type="submit" className="w-full">
            Cadastrar dívida
          </Button>
        </form>
      </Card>

      <div className="space-y-3 lg:col-span-2">
        {loading ? (
          <p className="text-sm text-gray-500">Carregando…</p>
        ) : dividas.length === 0 ? (
          <Card>
            <p className="text-sm text-gray-500">Nenhuma dívida cadastrada. 🎉</p>
          </Card>
        ) : (
          dividas.map((divida) => {
            const restante = divida.valor_total - divida.valor_pago;
            return (
              <Card key={divida.id} className="flex items-center justify-between">
                <div>
                  <p className="font-medium">
                    {divida.descricao} {divida.quitada && <Badge tone="success">quitada</Badge>}
                  </p>
                  <p className="text-xs text-gray-500">
                    Pago {formatCurrencyBRL(divida.valor_pago)} de {formatCurrencyBRL(divida.valor_total)} · Restam{' '}
                    {formatCurrencyBRL(Math.max(0, restante))}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {!divida.quitada && (
                    <Button
                      variant="secondary"
                      onClick={async () => {
                        await updateDebt(divida.id, { valor_pago: divida.valor_total, quitada: true });
                        await carregar();
                      }}
                    >
                      Marcar quitada
                    </Button>
                  )}
                  <Button
                    variant="ghost"
                    onClick={async () => {
                      await deleteDebt(divida.id);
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
  );
}
