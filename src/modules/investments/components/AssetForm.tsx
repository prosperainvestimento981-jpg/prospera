import { useState, type FormEvent } from 'react';
import type { InvestmentType } from '@/types/database';
import { Card } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

const tiposAtivo: { value: InvestmentType; label: string }[] = [
  { value: 'acao', label: 'Ação' },
  { value: 'fii', label: 'Fundo Imobiliário (FII)' },
  { value: 'etf', label: 'ETF' },
  { value: 'tesouro_direto', label: 'Tesouro Direto' },
  { value: 'cdb', label: 'CDB' },
  { value: 'lci', label: 'LCI' },
  { value: 'lca', label: 'LCA' },
  { value: 'outro', label: 'Outro' },
];

export interface AssetFormProps {
  onCriar: (input: { nome: string; tipo: InvestmentType; ticker: string | null }) => Promise<void>;
}

/** Formulário para cadastrar um novo ativo (ação, FII, renda fixa, etc.). */
export function AssetForm({ onCriar }: AssetFormProps) {
  const [nome, setNome] = useState('');
  const [ticker, setTicker] = useState('');
  const [tipo, setTipo] = useState<InvestmentType>('acao');

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!nome) return;
    await onCriar({ nome, tipo, ticker: ticker || null });
    setNome('');
    setTicker('');
  }

  return (
    <Card>
      <h2 className="mb-3 text-base font-semibold">Novo ativo</h2>
      <form onSubmit={handleSubmit} className="space-y-3">
        <Input placeholder="Nome (ex.: Petrobras PN)" value={nome} onChange={(e) => setNome(e.target.value)} required />
        <Input placeholder="Ticker (ex.: PETR4)" value={ticker} onChange={(e) => setTicker(e.target.value)} />
        <Select value={tipo} onChange={(e) => setTipo(e.target.value as InvestmentType)}>
          {tiposAtivo.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </Select>
        <Button type="submit" className="w-full">
          Adicionar ativo
        </Button>
      </form>
    </Card>
  );
}
