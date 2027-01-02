import { useEffect, useState, type FormEvent } from 'react';
import { useAuth } from '@/modules/auth/AuthContext';
import { createCard, deleteCard, listCards } from '@/services/db/cards';
import type { Card as CardType } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { HelpTooltip } from '@/components/ui/HelpTooltip';
import { formatCurrencyBRL } from '@/calculations/format';

export function CardsPage() {
  const { user } = useAuth();
  const [cartoes, setCartoes] = useState<CardType[]>([]);
  const [loading, setLoading] = useState(true);
  const [nome, setNome] = useState('');
  const [limite, setLimite] = useState('');
  const [diaFechamento, setDiaFechamento] = useState('1');
  const [diaVencimento, setDiaVencimento] = useState('10');
  const [erro, setErro] = useState<string | null>(null);

  async function carregar() {
    setLoading(true);
    setCartoes(await listCards());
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
      await createCard(user.id, {
        nome,
        limite: Number(limite.replace(',', '.')) || 0,
        dia_fechamento: Number(diaFechamento),
        dia_vencimento: Number(diaVencimento),
        conta_vinculada_id: null,
      });
      setNome('');
      setLimite('');
      await carregar();
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Erro ao salvar cartão.');
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-1">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-base font-semibold">Novo cartão</h2>
          <HelpTooltip titulo="Cartões">
            <p>Cadastre seus cartões de crédito com o limite total.</p>
            <p>
              Ao lançar uma compra parcelada em "Lançamentos" e escolher esse cartão, o app acompanha o quanto do
              limite já está comprometido e avisa quando estiver perto de estourar.
            </p>
          </HelpTooltip>
        </div>
        <form onSubmit={handleSubmit} className="space-y-3">
          <Input placeholder="Nome (ex.: Nubank Ultravioleta)" value={nome} onChange={(e) => setNome(e.target.value)} required />
          <Input type="number" step="0.01" placeholder="Limite" value={limite} onChange={(e) => setLimite(e.target.value)} required />
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs text-gray-500">Dia de fechamento</label>
              <Input type="number" min={1} max={31} value={diaFechamento} onChange={(e) => setDiaFechamento(e.target.value)} />
            </div>
            <div>
              <label className="mb-1 block text-xs text-gray-500">Dia de vencimento</label>
              <Input type="number" min={1} max={31} value={diaVencimento} onChange={(e) => setDiaVencimento(e.target.value)} />
            </div>
          </div>
          {erro && <p className="text-sm text-red-600">{erro}</p>}
          <Button type="submit" className="w-full">
            Adicionar cartão
          </Button>
        </form>
      </Card>

      <div className="space-y-3 lg:col-span-2">
        {loading ? (
          <p className="text-sm text-gray-500">Carregando…</p>
        ) : cartoes.length === 0 ? (
          <Card>
            <p className="text-sm text-gray-500">Nenhum cartão cadastrado ainda.</p>
          </Card>
        ) : (
          cartoes.map((cartao) => (
            <Card key={cartao.id} className="flex items-center justify-between">
              <div>
                <p className="font-medium">{cartao.nome}</p>
                <p className="text-xs text-gray-500">
                  Fecha dia {cartao.dia_fechamento}, vence dia {cartao.dia_vencimento}
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-sm font-medium">{formatCurrencyBRL(cartao.limite)}</span>
                <Button
                  variant="ghost"
                  onClick={async () => {
                    await deleteCard(cartao.id);
                    await carregar();
                  }}
                >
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
