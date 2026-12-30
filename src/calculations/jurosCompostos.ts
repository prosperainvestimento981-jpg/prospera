// Módulo de cálculos financeiros — independente de UI e de banco de dados,
// conforme exigido pela arquitetura do projeto (seção 3 do briefing).
// Toda fórmula aqui é verificável e coberta por testes automatizados
// (ver src/calculations/__tests__/jurosCompostos.test.ts).

export interface ParametrosJurosCompostos {
  capitalInicial: number;
  aporteMensal: number;
  taxaMensal: number; // ex.: 0.01 = 1% ao mês
  meses: number;
}

export interface PontoEvolucao {
  mes: number;
  saldo: number;
  totalAportado: number;
  totalJuros: number;
}

/**
 * Simula a evolução de um investimento com aportes mensais e juros compostos.
 * Fórmula padrão de valor futuro de série uniforme + capital inicial corrigido mês a mês.
 */
export function simularJurosCompostos(params: ParametrosJurosCompostos): PontoEvolucao[] {
  const { capitalInicial, aporteMensal, taxaMensal, meses } = params;

  if (meses < 0) throw new Error('O número de meses não pode ser negativo.');
  if (taxaMensal < -1) throw new Error('Taxa mensal inválida.');

  const evolucao: PontoEvolucao[] = [];
  let saldo = capitalInicial;
  let totalAportado = capitalInicial;

  for (let mes = 1; mes <= meses; mes++) {
    saldo = saldo * (1 + taxaMensal) + aporteMensal;
    totalAportado += aporteMensal;
    evolucao.push({
      mes,
      saldo: arredondar(saldo),
      totalAportado: arredondar(totalAportado),
      totalJuros: arredondar(saldo - totalAportado),
    });
  }

  return evolucao;
}

/** Quanto aportar por mês para acumular um valor-alvo em N meses, dada uma taxa mensal. */
export function aporteMensalParaAtingirAlvo(
  valorAlvo: number,
  capitalInicial: number,
  taxaMensal: number,
  meses: number
): number {
  if (meses <= 0) throw new Error('O número de meses deve ser maior que zero.');

  const saldoFuturoCapitalInicial = capitalInicial * Math.pow(1 + taxaMensal, meses);
  const faltante = valorAlvo - saldoFuturoCapitalInicial;

  if (taxaMensal === 0) return arredondar(faltante / meses);

  const fatorAnuidade = (Math.pow(1 + taxaMensal, meses) - 1) / taxaMensal;
  return arredondar(faltante / fatorAnuidade);
}

/** Capital necessário para gerar uma renda passiva mensal perpétua, dado um rendimento mensal esperado. */
export function capitalParaRendaPassiva(rendaMensalDesejada: number, taxaMensalRendimento: number): number {
  if (taxaMensalRendimento <= 0) throw new Error('A taxa de rendimento deve ser maior que zero.');
  return arredondar(rendaMensalDesejada / taxaMensalRendimento);
}

function arredondar(valor: number): number {
  return Math.round(valor * 100) / 100;
}
