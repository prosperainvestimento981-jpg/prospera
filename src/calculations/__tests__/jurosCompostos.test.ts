import { describe, expect, it } from 'vitest';
import { aporteMensalParaAtingirAlvo, capitalParaRendaPassiva, simularJurosCompostos } from '../jurosCompostos';

describe('simularJurosCompostos', () => {
  it('cresce o saldo mês a mês com aportes e juros', () => {
    const resultado = simularJurosCompostos({
      capitalInicial: 1000,
      aporteMensal: 100,
      taxaMensal: 0.01,
      meses: 3,
    });

    expect(resultado).toHaveLength(3);
    expect(resultado[0].saldo).toBeCloseTo(1110, 2); // 1000*1.01 + 100
    expect(resultado[2].totalAportado).toBeCloseTo(1300, 2);
  });

  it('retorna lista vazia para zero meses', () => {
    expect(simularJurosCompostos({ capitalInicial: 500, aporteMensal: 0, taxaMensal: 0.005, meses: 0 })).toEqual([]);
  });

  it('rejeita número de meses negativo', () => {
    expect(() =>
      simularJurosCompostos({ capitalInicial: 0, aporteMensal: 0, taxaMensal: 0, meses: -1 })
    ).toThrow();
  });
});

describe('aporteMensalParaAtingirAlvo', () => {
  it('calcula um aporte mensal consistente com o alvo', () => {
    const aporte = aporteMensalParaAtingirAlvo(100000, 0, 0.008, 60);
    const simulado = simularJurosCompostos({ capitalInicial: 0, aporteMensal: aporte, taxaMensal: 0.008, meses: 60 });
    expect(simulado[59].saldo).toBeCloseTo(100000, 0);
  });
});

describe('capitalParaRendaPassiva', () => {
  it('calcula o capital necessário para uma renda mensal perpétua', () => {
    // Renda de R$ 500/mês com rendimento de 0.5% a.m. exige R$ 100.000
    expect(capitalParaRendaPassiva(500, 0.005)).toBeCloseTo(100000, 2);
  });

  it('rejeita taxa de rendimento zero ou negativa', () => {
    expect(() => capitalParaRendaPassiva(500, 0)).toThrow();
  });
});
