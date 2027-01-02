/**
 * Cálculo de dias úteis (considera apenas sábados/domingos como não-úteis — feriados
 * nacionais/municipais não entram na conta, pois variam por cidade e exigiriam uma
 * lista mantida à parte; o usuário pode ajustar manualmente quando cair em feriado).
 */

/** Retorna o N-ésimo dia útil de um mês (ex.: n=5 → 5º dia útil). mes é 0-indexado (0=janeiro). */
export function enesimoDiaUtilDoMes(ano: number, mes: number, n: number): Date {
  const data = new Date(ano, mes, 1);
  let contados = 0;
  while (true) {
    const diaSemana = data.getDay();
    if (diaSemana !== 0 && diaSemana !== 6) {
      contados += 1;
      if (contados === n) return data;
    }
    data.setDate(data.getDate() + 1);
  }
}

/** Formata uma Date como 'YYYY-MM-DD' (sem depender de timezone do toISOString). */
export function paraISODate(data: Date): string {
  const ano = data.getFullYear();
  const mes = String(data.getMonth() + 1).padStart(2, '0');
  const dia = String(data.getDate()).padStart(2, '0');
  return `${ano}-${mes}-${dia}`;
}
