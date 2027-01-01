// Módulo de relatórios — puro e testável: decide os períodos e monta as linhas do relatório.
// A geração do arquivo em si (PDF/Excel) fica em services/export.ts, que tem efeito colateral.
import type { Category, Transaction } from '@/types/database';

export type PeriodoRelatorio = 'mensal' | 'trimestral' | 'anual';

export interface IntervaloData {
  inicio: string; // YYYY-MM-DD
  fim: string;
  titulo: string;
}

export function intervaloDoPeriodo(tipo: PeriodoRelatorio, referencia: Date): IntervaloData {
  const ano = referencia.getFullYear();

  if (tipo === 'mensal') {
    const inicio = new Date(ano, referencia.getMonth(), 1);
    const fim = new Date(ano, referencia.getMonth() + 1, 0);
    return {
      inicio: paraISO(inicio),
      fim: paraISO(fim),
      titulo: inicio.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }),
    };
  }

  if (tipo === 'trimestral') {
    const trimestre = Math.floor(referencia.getMonth() / 3);
    const inicio = new Date(ano, trimestre * 3, 1);
    const fim = new Date(ano, trimestre * 3 + 3, 0);
    return { inicio: paraISO(inicio), fim: paraISO(fim), titulo: `${trimestre + 1}º trimestre de ${ano}` };
  }

  const inicio = new Date(ano, 0, 1);
  const fim = new Date(ano, 11, 31);
  return { inicio: paraISO(inicio), fim: paraISO(fim), titulo: `Ano de ${ano}` };
}

export interface LinhaRelatorio {
  data: string;
  descricao: string;
  categoria: string;
  tipo: 'receita' | 'despesa';
  valor: number;
}

export interface ResumoRelatorio {
  totalReceitas: number;
  totalDespesas: number;
  saldo: number;
}

export function montarLinhasRelatorio(transacoes: Transaction[], categorias: Category[]): LinhaRelatorio[] {
  const mapaCategorias = new Map(categorias.map((c) => [c.id, c.nome]));
  return transacoes
    .filter((t) => t.status !== 'cancelado')
    .sort((a, b) => a.data.localeCompare(b.data))
    .map((t) => ({
      data: t.data,
      descricao: t.descricao,
      categoria: (t.categoria_id && mapaCategorias.get(t.categoria_id)) || 'Sem categoria',
      tipo: t.tipo,
      valor: t.valor,
    }));
}

export function resumirRelatorio(linhas: LinhaRelatorio[]): ResumoRelatorio {
  const totalReceitas = arredondar(linhas.filter((l) => l.tipo === 'receita').reduce((acc, l) => acc + l.valor, 0));
  const totalDespesas = arredondar(linhas.filter((l) => l.tipo === 'despesa').reduce((acc, l) => acc + l.valor, 0));
  return { totalReceitas, totalDespesas, saldo: arredondar(totalReceitas - totalDespesas) };
}

function paraISO(data: Date): string {
  return data.toISOString().slice(0, 10);
}

function arredondar(valor: number): number {
  return Math.round(valor * 100) / 100;
}
