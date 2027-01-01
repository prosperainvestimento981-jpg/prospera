import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { useAuth } from '@/modules/auth/AuthContext';
import { listAccounts } from '@/services/db/accounts';
import { listCategories } from '@/services/db/categories';
import { createTransaction, deleteTransaction, importTransactions, listTransactions } from '@/services/db/transactions';
import type { Account, Category, MovementType, PaymentMethod, Transaction } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Badge } from '@/components/ui/Badge';
import { formatCurrencyBRL } from '@/calculations/format';
import { CsvImportButton } from './CsvImportButton';

const formasPagamento: { value: PaymentMethod; label: string }[] = [
  { value: 'dinheiro', label: 'Dinheiro' },
  { value: 'debito', label: 'Débito' },
  { value: 'credito', label: 'Crédito' },
  { value: 'pix', label: 'Pix' },
  { value: 'boleto', label: 'Boleto' },
  { value: 'transferencia', label: 'Transferência' },
  { value: 'outro', label: 'Outro' },
];

function primeiroEUltimoDiaDoMes(referencia: Date) {
  const inicio = new Date(referencia.getFullYear(), referencia.getMonth(), 1);
  const fim = new Date(referencia.getFullYear(), referencia.getMonth() + 1, 0);
  return { inicio: inicio.toISOString().slice(0, 10), fim: fim.toISOString().slice(0, 10) };
}

export function TransactionsPage() {
  const { user } = useAuth();
  const [mesReferencia] = useState(new Date());
  const [transacoes, setTransacoes] = useState<Transaction[]>([]);
  const [contas, setContas] = useState<Account[]>([]);
  const [categorias, setCategorias] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  const [tipo, setTipo] = useState<MovementType>('despesa');
  const [descricao, setDescricao] = useState('');
  const [valor, setValor] = useState('');
  const [data, setData] = useState(() => new Date().toISOString().slice(0, 10));
  const [contaId, setContaId] = useState('');
  const [categoriaId, setCategoriaId] = useState('');
  const [formaPagamento, setFormaPagamento] = useState<PaymentMethod>('pix');
  const [parcelas, setParcelas] = useState('1');
  const [erro, setErro] = useState<string | null>(null);

  const categoriasDoTipo = useMemo(() => categorias.filter((c) => c.tipo === tipo), [categorias, tipo]);

  async function carregar() {
    setLoading(true);
    const { inicio, fim } = primeiroEUltimoDiaDoMes(mesReferencia);
    const [t, c, cat] = await Promise.all([listTransactions(inicio, fim), listAccounts(), listCategories()]);
    setTransacoes(t);
    setContas(c);
    setCategorias(cat);
    setLoading(false);
  }

  useEffect(() => {
    carregar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!user) return;
    setErro(null);
    try {
      await createTransaction(user.id, {
        descricao,
        valor: Number(valor.replace(',', '.')),
        data,
        tipo,
        conta_id: contaId || null,
        cartao_id: null,
        categoria_id: categoriaId || null,
        forma_pagamento: formaPagamento,
        status: 'pago',
        recorrencia: 'nenhuma',
        parcela_total: Number(parcelas) || 1,
      });
      setDescricao('');
      setValor('');
      setParcelas('1');
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar lançamento.');
    }
  }

  async function handleExcluir(id: string) {
    await deleteTransaction(id);
    await carregar();
  }

  async function handleImportar(linhas: { descricao: string; valor: number; data: string; tipo: MovementType }[]) {
    if (!user) return;
    await importTransactions(user.id, linhas);
    await carregar();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <h2 className="mb-3 text-base font-semibold">Novo lançamento</h2>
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
            <label className="mb-1 block text-xs text-gray-500">Parcelas (1 = à vista)</label>
            <Input type="number" min={1} max={48} value={parcelas} onChange={(e) => setParcelas(e.target.value)} />
          </div>
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          <Button type="submit" className="w-full">
            Salvar
          </Button>
        </form>

        <div className="mt-4 border-t border-gray-200 pt-4 dark:border-gray-800">
          <p className="mb-2 text-xs font-medium text-gray-500">Importar extrato (CSV)</p>
          <CsvImportButton onImport={handleImportar} />
        </div>
      </Card>

      <div className="space-y-2 lg:col-span-2">
        <h2 className="text-base font-semibold">Lançamentos deste mês</h2>
        {loading ? (
          <p className="text-sm text-gray-500">Carregando…</p>
        ) : transacoes.length === 0 ? (
          <Card>
            <p className="text-sm text-gray-500">Nenhum lançamento neste mês ainda.</p>
          </Card>
        ) : (
          transacoes.map((t) => (
            <Card key={t.id} className="flex items-center justify-between py-3">
              <div>
                <p className="font-medium">
                  {t.descricao}
                  {t.parcela_total ? (
                    <span className="ml-2 text-xs text-gray-400">
                      {t.parcela_atual}/{t.parcela_total}
                    </span>
                  ) : null}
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
                <Button variant="ghost" onClick={() => handleExcluir(t.id)}>
                  Excluir
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
