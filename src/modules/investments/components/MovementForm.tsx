import { useState, type FormEvent } from 'react';
import type { InvestmentAsset, InvestmentMovementType } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

export interface MovementFormProps {
  ativos: InvestmentAsset[];
  onRegistrar: (input: {
    ativo_id: string;
    tipo: InvestmentMovementType;
    quantidade: number;
    preco_unitario: number | null;
    data: string;
  }) => Promise<void>;
}

/** Formulário para registrar compra/venda de um ativo já cadastrado. */
export function MovementForm({ ativos, onRegistrar }: MovementFormProps) {
  const [ativoId, setAtivoId] = useState('');
  const [tipo, setTipo] = useState<InvestmentMovementType>('compra');
  const [quantidade, setQuantidade] = useState('');
  const [precoUnitario, setPrecoUnitario] = useState('');
  const [data, setData] = useState(() => new Date().toISOString().slice(0, 10));

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!ativoId) return;
    await onRegistrar({
      ativo_id: ativoId,
      tipo,
      quantidade: Number(quantidade.replace(',', '.')),
      preco_unitario: precoUnitario ? Number(precoUnitario.replace(',', '.')) : null,
      data,
    });
    setQuantidade('');
    setPrecoUnitario('');
  }

  return (
    <Card>
      <h2 className="mb-3 text-base font-semibold">Registrar movimentação</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <Select value={ativoId} onChange={(e) => setAtivoId(e.target.value)} required>
          <option value="">Selecione o ativo</option>
          {ativos.map((a) => (
            <option key={a.id} value={a.id}>
              {a.nome} {a.ticker ? `(${a.ticker})` : ''}
            </option>
          ))}
        </Select>
        <div className="flex gap-2">
          <Button type="button" variant={tipo === 'compra' ? 'primary' : 'secondary'} className="flex-1" onClick={() => setTipo('compra')}>
            Compra
          </Button>
          <Button type="button" variant={tipo === 'venda' ? 'primary' : 'secondary'} className="flex-1" onClick={() => setTipo('venda')}>
            Venda
          </Button>
        </div>
        <Input
          type="number"
          step="0.00000001"
          placeholder="Quantidade"
          value={quantidade}
          onChange={(e) => setQuantidade(e.target.value)}
          required
        />
        <Input
          type="number"
          step="0.01"
          placeholder="Preço unitário (cotação informada por você)"
          value={precoUnitario}
          onChange={(e) => setPrecoUnitario(e.target.value)}
        />
        <Input type="date" value={data} onChange={(e) => setData(e.target.value)} />
        <Button type="submit" className="w-full">
          Registrar
        </Button>
      </form>
    </Card>
  );
}
