import { describe, expect, it } from 'vitest';
import { parseCsvExtrato } from '../csv';

describe('parseCsvExtrato', () => {
  it('interpreta valores negativos como despesa e positivos como receita', () => {
    const csv = ['2026-01-05,Supermercado,-150.30', '2026-01-10,Salário,5000.00'].join('\n');
    const linhas = parseCsvExtrato(csv);
    expect(linhas).toHaveLength(2);
    expect(linhas[0]).toMatchObject({ descricao: 'Supermercado', valor: 150.3, tipo: 'despesa', data: '2026-01-05' });
    expect(linhas[1]).toMatchObject({ descricao: 'Salário', valor: 5000, tipo: 'receita', data: '2026-01-10' });
  });

  it('aceita datas no formato DD/MM/YYYY', () => {
    const linhas = parseCsvExtrato('05/01/2026,Aluguel,-1200');
    expect(linhas[0].data).toBe('2026-01-05');
  });

  it('ignora cabeçalho e linhas inválidas', () => {
    const csv = ['data,descricao,valor', '2026-01-05,Teste,-10', 'linha,incompleta'].join('\n');
    const linhas = parseCsvExtrato(csv);
    expect(linhas).toHaveLength(1);
  });
});
