import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '@/modules/auth/AuthContext';
import { createGoal, deleteGoal, listGoals, updateGoal } from '@/services/db/goals';
import type { Goal, GoalType } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { HelpTooltip } from '@/components/ui/HelpTooltip';
import { formatCurrencyBRL } from '@/calculations/format';

const tipos: { value: GoalType; label: string }[] = [
  { value: 'reserva_emergencia', label: 'Reserva de emergência' },
  { value: 'quitacao_dividas', label: 'Quitação de dívidas' },
  { value: 'aquisicao_bem', label: 'Aquisição de bem' },
  { value: 'viagem', label: 'Viagem' },
  { value: 'educacao', label: 'Educação' },
  { value: 'patrimonio', label: 'Construção de patrimônio' },
  { value: 'renda_complementar', label: 'Renda complementar' },
  { value: 'independencia_financeira', label: 'Independência financeira' },
  { value: 'outro', label: 'Outro' },
];

export function GoalsPage() {
  const { user } = useAuth();
  const [metas, setMetas] = useState<Goal[]>([]);
  const [loading, setLoading] = useState(true);
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState<GoalType>('reserva_emergencia');
  const [valorAlvo, setValorAlvo] = useState('');
  const [prazo, setPrazo] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  async function carregar() {
    setLoading(true);
    setMetas(await listGoals());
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
      await createGoal(user.id, {
        nome,
        tipo,
        valor_alvo: Number(valorAlvo.replace(',', '.')),
        valor_atual: 0,
        prazo: prazo || null,
      });
      setNome('');
      setValorAlvo('');
      setPrazo('');
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar meta.');
    }
  }

  async function handleAtualizarProgresso(meta: Goal, novoValor: number) {
    await updateGoal(meta.id, { valor_atual: novoValor, concluida: novoValor >= meta.valor_alvo });
    await carregar();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Nova meta</h2>
          <HelpTooltip titulo="Metas">
            <p>
              Defina um objetivo (reserva de emergência, viagem, compra) com valor e, se quiser, um prazo. Informe
              quanto você já tem guardado e vá atualizando com o tempo.
            </p>
            <p>O app te avisa no Dashboard se uma meta com prazo estiver atrasada.</p>
          </HelpTooltip>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input placeholder="Nome da meta" value={nome} onChange={(e) => setNome(e.target.value)} required />
          <Select value={tipo} onChange={(e) => setTipo(e.target.value as GoalType)}>
            {tipos.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
          <Input
            type="number"
            step="0.01"
            placeholder="Valor alvo"
            value={valorAlvo}
            onChange={(e) => setValorAlvo(e.target.value)}
            required
          />
          <div>
            <label className="mb-1 block text-xs text-gray-500">Prazo (opcional)</label>
            <Input type="date" value={prazo} onChange={(e) => setPrazo(e.target.value)} />
          </div>
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          <Button type="submit" className="w-full">
            Criar meta
          </Button>
        </form>
      </Card>

      <div className="space-y-3 lg:col-span-2">
        {loading ? (
          <p className="text-sm text-gray-500">Carregando…</p>
        ) : metas.length === 0 ? (
          <Card>
            <p className="text-sm text-gray-500">Nenhuma meta cadastrada ainda.</p>
          </Card>
        ) : (
          metas.map((meta) => {
            const progresso = meta.valor_alvo > 0 ? Math.min(100, (meta.valor_atual / meta.valor_alvo) * 100) : 0;
            return (
              <Card key={meta.id}>
                <div className="mb-2 flex items-center justify-between">
                  <div>
                    <p className="font-medium">{meta.nome}</p>
                    <p className="text-xs text-gray-500">{tipos.find((t) => t.value === meta.tipo)?.label}</p>
                  </div>
                  <Button
                    variant="ghost"
                    onClick={async () => {
                      await deleteGoal(meta.id);
                      await carregar();
                    }}
                  >
                    Excluir
                  </Button>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-gray-100 dark:bg-gray-800">
                  <div className="h-full bg-prospera-500" style={{ width: `${progresso}%` }} />
                </div>
                <div className="mt-2 flex items-center justify-between text-sm">
                  <span>
                    {formatCurrencyBRL(meta.valor_atual)} de {formatCurrencyBRL(meta.valor_alvo)}
                  </span>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Atualizar valor atual"
                    className="w-40"
                    defaultValue={meta.valor_atual}
                    onBlur={(e) => {
                      const novo = Number(e.target.value.replace(',', '.'));
                      if (!Number.isNaN(novo) && novo !== meta.valor_atual) handleAtualizarProgresso(meta, novo);
                    }}
                  />
                </div>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
