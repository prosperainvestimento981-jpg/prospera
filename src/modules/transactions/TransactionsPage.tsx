import { useEffect, useState } from 'react';
import { useAuth } from '@/modules/auth/AuthContext';
import { listAccounts } from '@/services/db/accounts';
import { listCategories } from '@/services/db/categories';
import {
  createTransaction,
  deleteTransaction,
  importTransactions,
  listTransactions,
  type NovaTransacaoInput,
} from '@/services/db/transactions';
import type { Account, Category, MovementType, Transaction } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { HelpTooltip } from '@/components/ui/HelpTooltip';
import { TransactionForm } from './components/TransactionForm';
import { TransactionList } from './components/TransactionList';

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

  async function handleSalvar(input: NovaTransacaoInput) {
    if (!user) return;
    await createTransaction(user.id, input);
    await carregar();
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
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Novo lançamento</h2>
          <HelpTooltip titulo="Lançamentos">
            <p>
              Registre aqui tudo que entra ou sai: escolha <strong>Despesa</strong> ou{' '}
              <strong>Receita</strong>, preencha valor e data e salve.
            </p>
            <p>
              <strong>Parcelas:</strong> uma compra parcelada (ex.: 10x) já cria as parcelas futuras sozinha.
            </p>
            <p>
              <strong>Repetição:</strong> para algo que se repete todo mês (salário, aluguel, assinatura), escolha
              "Repete todo mês". Se o valor sempre cai num dia útil específico (ex.: salário no 5º dia útil), marque
              a opção de dia útil em vez de usar um dia fixo do calendário.
            </p>
            <p>Você também pode importar um extrato em CSV de uma vez só, no botão abaixo do formulário.</p>
          </HelpTooltip>
        </div>
        <TransactionForm contas={contas} categorias={categorias} onSalvar={handleSalvar} onImportar={handleImportar} />
      </Card>

      <div className="space-y-2 lg:col-span-2">
        <h2 className="text-base font-semibold">Lançamentos deste mês</h2>
        <TransactionList transacoes={transacoes} categorias={categorias} loading={loading} onExcluir={handleExcluir} />
      </div>
    </div>
  );
}
