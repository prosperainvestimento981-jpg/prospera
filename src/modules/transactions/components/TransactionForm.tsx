import { useMemo, useState, type FormEvent } from 'react';
import type { Account, Category, MovementType, PaymentMethod, RecurrenceType } from '@/types/database';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import type { NovaTransacaoInput } from '@/services/db/transactions';
import { CsvImportButton } from '../CsvImportButton';

const formasPagamento: { value: PaymentMethod; label: string }[] = [
  { value: 'dinheiro', label: 'Dinheiro' },
  { value: 'debito', label: 'Débito' },
  { value: 'credito', label: 'Crédito' },
  { value: 'pix', label: 'Pix' },
  { value: 'boleto', label: 'Boleto' },
  { value: 'transferencia', label: 'Transferência' },
  { value: 'outro', label: 'Outro' },
];

const opcoesRecorrencia: { value: RecurrenceType; label: string }[] = [
  { value: 'nenhuma', label: 'Não se repete' },
  { value: 'diaria', label: 'Repete todo dia' },
  { value: 'semanal', label: 'Repete toda semana' },
  { value: 'mensal', label: 'Repete todo mês' },
  { value: 'anual', label: 'Repete todo ano' },
];

export interface TransactionFormProps {
  contas: Account[];
  categorias: Category[];
  onSalvar: (input: NovaTransacaoInput) => Promise<void>;
  onImportar: (linhas: { descricao: string; valor: number; data: string; tipo: MovementType }[]) => Promise<void>;
}

/** Formulário de novo lançamento: à vista, parcelado, ou recorrente (com opção de "Nº dia útil do mês"). */
export function TransactionForm({ contas, categorias, onSalvar, onImportar }: TransactionFormProps) {
  const [tipo, setTipo] = useState<MovementType>('despesa');
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [data, setData] = useState(() => new Date().toISOString().slice(0, 10));
  const [contaId, setContaId] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [formaPagamento, setFormaPagamento] = useState<PaymentMethod>('pix');
  const [parcelas, setParcelas] = useState('1');
  const [recorrencia, setRecorrencia] = useState<RecurrenceType>('nenhuma');
  const [usarDiaUtil, setUsarDiaUtil] = useState(false);
  const [diaUtilMes, setDiaUtilMes] = useState('5');
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  const categoriasDoTipo = useMemo(() => categorias.filter((c) => c.tipo === tipo), [categorias, tipo]);
  const ehRecorrente = recorrencia !== 'nenhuma';

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setErro(null);
    setSalvando(true);
    try {
      await onSalvar({
        descricao,
        valor: Number(valor.replace(',', '.')),
        data,
        tipo,
        conta_id: contaId || null,
        cartao_id: null,
        categoria_id: categoriaId || null,
        forma_pagamento: formaPagamento,
        status: 'pago',
        recorrencia,
        parcela_total: ehRecorrente ? 1 : Number(parcelas) || 1,
        dia_util_mes: ehRecorrente && recorrencia === 'mensal' && usarDiaUtil ? Number(diaUtilMes) || null : null,
      });
      setDescricao('');
      setValor('');
      setParcelas('1');
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar lançamento.');
    } finally {
      setSalvando(false);
    }
  }

  return (
    <>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div className="flex gap-2">
          <Button
            type="button"
            variant={tipo === 'despesa' ? 'primary' : 'secondary'}
            className="flex-1"
            onClick={() => setTipo('despesa')}
          >
            Despesa
          </Button>
          <Button
            type="button"
            variant={tipo === 'receita' ? 'primary' : 'secondary'}
            className="flex-1"
            onClick={() => setTipo('receita')}
          >
            Receita
          </Button>
        </div>
        <Input placeholder="Descrição" value={descricao} onChange={(e) => setDescricao(e.target.value)} required />
        <Input
          type="number"
          step="0.01"
          placeholder="Valor"
          value={valor}
          onChange={(e) => setValor(e.target.value)}
          required
        />
        <Input type="date" value={data} onChange={(e) => setData(e.target.value)} required />
        <Select value={contaId} onChange={(e) => setContaId(e.target.value)}>
          <option value="">Sem conta vinculada</option>
          {contas.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </Select>
        <Select value={categoriaId} onChange={(e) => setCategoriaId(e.target.value)}>
          <option value="">Sem categoria</option>
          {categoriasDoTipo.map((c) => (
            <option key={c.id} value={c.id}>
              {c.nome}
            </option>
          ))}
        </Select>
        <Select value={formaPagamento} onChange={(e) => setFormaPagamento(e.target.value as PaymentMethod)}>
          {formasPagamento.map((f) => (
            <option key={f.value} value={f.value}>
              {f.label}
            </option>
          ))}
        </Select>

        <div>
          <label className="mb-1 block text-xs text-gray-500">Repetição</label>
          <Select value={recorrencia} onChange={(e) => setRecorrencia(e.target.value as RecurrenceType)}>
            {opcoesRecorrencia.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </Select>
        </div>

        {!ehRecorrente && (
          <div>
            <label className="mb-1 block text-xs text-gray-500">Parcelas (1 = à vista)</label>
            <Input type="number" min={1} max={48} value={parcelas} onChange={(e) => setParcelas(e.target.value)} />
          </div>
        )}

        {ehRecorrente && recorrencia === 'mensal' && (
          <div className="rounded-lg bg-gray-50 p-3 dark:bg-gray-800/60">
            <label className="flex items-center gap-2 text-xs text-gray-600 dark:text-gray-300">
              <input
                type="checkbox"
                checked={usarDiaUtil}
                onChange={(e) => setUsarDiaUtil(e.target.checked)}
                className="h-4 w-4 rounded border-gray-300"
              />
              Cai sempre no <strong>Nº dia útil</strong> do mês (ex.: salário no 5º dia útil), em vez de um dia fixo
            </label>
            {usarDiaUtil && (
              <div className="mt-2">
                <label className="mb-1 block text-xs text-gray-500">Qual dia útil?</label>
                <Input
                  type="number"
                  min={1}
                  max={23}
                  value={diaUtilMes}
                  onChange={(e) => setDiaUtilMes(e.target.value)}
                />
              </div>
            )}
          </div>
        )}

        {erro && <p className="text-sm text-red-600">{erro}</p>}
        <Button type="submit" className="w-full" disabled={salvando}>
          {salvando ? 'Salvando…' : 'Salvar'}
        </Button>
      </form>

      <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-800">
        <p className="mb-2 text-xs font-medium text-gray-500">Importar extrato (CSV)</p>
        <CsvImportButton onImport={onImportar} />
      </div>
    </>
  );
}
