import { describe, expect, it } from 'vitest';
import { enesimoDiaUtilDoMes, paraISODate } from '../diasUteis';

describe('enesimoDiaUtilDoMes', () => {
  it('janeiro de 2027 começa numa sexta-feira — 5º dia útil é a quinta seguinte (07/01)', () => {
    // 01/01/2027 é sexta-feira: dias úteis = 1,4,5,6,7 (pula sáb/dom 2-3)
    const data = enesimoDiaUtilDoMes(2027, 0, 5);
    expect(paraISODate(data)).toBe('2027-01-07');
  });

  it('1º dia útil do mês é o próprio dia 1 quando cai em dia de semana', () => {
    const data = enesimoDiaUtilDoMes(2027, 2, 1); // março/2027 começa numa segunda
    expect(paraISODate(data)).toBe('2027-03-01');
  });

  it('pula fim de semana quando o mês começa no sábado', () => {
    // maio/2027 começa num sábado
    const data = enesimoDiaUtilDoMes(2027, 4, 1);
    expect(paraISODate(data)).toBe('2027-05-03'); // segunda-feira
  });
});
