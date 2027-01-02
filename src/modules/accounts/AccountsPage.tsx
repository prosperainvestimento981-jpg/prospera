import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '@/modules/auth/AuthContext';
import { createAccount, deleteAccount, listAccounts } from '@/services/db/accounts';
import type { Account, AccountType } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { HelpTooltip } from '@/components/ui/HelpTooltip';
import { formatCurrencyBRL } from '@/calculations/format';

const tipos: { value: AccountType; label: string }[] = [
  { value: 'corrente', label: 'Conta corrente' },
  { value: 'poupanca', label: 'Poupança' },
  { value: 'investimento', label: 'Conta investimento' },
  { value: 'dinheiro', label: 'Dinheiro' },
  { value: 'outro', label: 'Outro' },
];

export function AccountsPage() {
  const { user } = useAuth();
  const [contas, setContas] = useState<Account[]>([]);
  const [loading, setLoading] = useState(true);
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState<AccountType>('corrente');
  const [saldoInicial, setSaldoInicial] = useState('0');
  const [instituicao, setInstituicao] = useState('');
  const [erro, setErro] = useState<string | null>(null);

  async function carregar() {
    setLoading(true);
    setContas(await listAccounts());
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
      await createAccount(user.id, {
        nome,
        tipo,
        instituicao: instituicao || null,
        saldo_inicial: Number(saldoInicial.replace(',', '.')) || 0,
      });
      setNome('');
      setInstituicao('');
      setSaldoInicial('0');
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar conta.');
    }
  }

  async function handleExcluir(id: string) {
    await deleteAccount(id);
    await carregar();
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Nova conta</h2>
          <HelpTooltip titulo="Contas">
            <p>Contas são os "lugares" onde seu dinheiro fica: conta corrente, poupança, carteira, etc.</p>
            <p>Cadastre o saldo atual de cada uma — o app usa isso para calcular seu saldo disponível e patrimônio.</p>
          </HelpTooltip>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input placeholder="Nome (ex.: Nubank, Carteira)" value={nome} onChange={(e) => setNome(e.target.value)} required />
          <Select value={tipo} onChange={(e) => setTipo(e.target.value as AccountType)}>
            {tipos.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </Select>
          <Input placeholder="Instituição (opcional)" value={instituicao} onChange={(e) => setInstituicao(e.target.value)} />
          <Input
            type="number"
            step="0.01"
            placeholder="Saldo inicial"
            value={saldoInicial}
            onChange={(e) => setSaldoInicial(e.target.value)}
          />
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          <Button type="submit" className="w-full">
            Adicionar conta
          </Button>
        </form>
      </Card>

      <div className="space-y-3 lg:col-span-2">
        {loading ? (
          <p className="text-sm text-gray-500">Carregando…</p>
        ) : contas.length === 0 ? (
          <Card>
            <p className="text-sm text-gray-500">Nenhuma conta cadastrada ainda.</p>
          </Card>
        ) : (
          contas.map((conta) => (
            <Card key={conta.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium">{conta.nome}</p>
                <p className="text-xs text-gray-500">
                  {tipos.find((t) => t.value === conta.tipo)?.label}
                  {conta.instituicao ? ` · ${conta.instituicao}` : ''}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">{formatCurrencyBRL(conta.saldo_inicial)}</span>
                <Button variant="ghost" onClick={() => handleExcluir(conta.id)}>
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
