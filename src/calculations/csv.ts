// Parser simples e testável de CSV de extrato bancário (importação manual, fase 7).
// Formato: data,descrição,valor — sem dependência de biblioteca externa nem serviço pago.
import type { MovementType } from '@/types/database';

export interface LinhaExtrato {
  descricao: string;
  valor: number;
  data: string; // YYYY-MM-DD
  tipo: MovementType;
}

export function parseCsvExtrato(conteudo: string): LinhaExtrato[] {
  const linhas = conteudo
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const resultado: LinhaExtrato[] = [];

  for (const linha of linhas) {
    const colunas = linha.split(',').map((c) => c.trim());
    if (colunas.length < 3) continue;
    const [dataBruta, descricao, valorBruto] = colunas;

    const data = normalizarData(dataBruta);
    // O valor usa ponto como separador decimal (a vírgula já é o delimitador de colunas do CSV).
    const valorNumerico = Number(valorBruto);

    if (!data || Number.isNaN(valorNumerico) || !descricao) continue;
    if (/^data$/i.test(dataBruta)) continue; // pula cabeçalho, se houver

    resultado.push({
      descricao,
      valor: Math.abs(valorNumerico),
      data,
      tipo: valorNumerico < 0 ? 'despesa' : 'receita',
    });
  }

  return resultado;
}

function normalizarData(valor: string): string | null {
  // Aceita YYYY-MM-DD ou DD/MM/YYYY
  if (/^\d{4}-\d{2}-\d{2}$/.test(valor)) return valor;
  const match = valor.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (match) {
    const [, dia, mes, ano] = match;
    return `${ano}-${mes}-${dia}`;
  }
  return null;
}
