// "PROSPERA AI" — diagnósticos por regras locais, sem depender de nenhum serviço pago de IA.
// Usa exclusivamente os dados reais do usuário; nunca inventa números.
import type { Category, Transaction } from '@/types/database';

export interface Insight {
  tipo: string;
  mensagem: string;
}

export function gerarInsights(params: {
  transacoesMesAtual: Transaction[];
  transacoesMesAnterior: Transaction[];
  categorias: Category[];
  rendaMensalLiquida: number | null;
  diasRestantesNoMes: number;
}): Insight[] {
  const insights: Insight[] = [];
  const { transacoesMesAtual, transacoesMesAnterior, categorias } = params;

  const despesasAtual = transacoesMesAtual.filter((t) => t.tipo === 'despesa' && t.status !== 'cancelado');
  const receitasAtual = transacoesMesAtual.filter((t) => t.tipo === 'receita' && t.status !== 'cancelado');
  const totalDespesas = soma(despesasAtual);
  const totalReceitas = soma(receitasAtual);

  // Categoria com maior gasto no mês
  const porCategoria = agruparPorCategoria(despesasAtual, categorias);
  const categoriaTop = Object.entries(porCategoria).sort((a, b) => b[1] - a[1])[0];
  if (categoriaTop && categoriaTop[1] > 0) {
    insights.push({
      tipo: 'categoria_top',
      mensagem: `Sua maior despesa este mês foi com "${categoriaTop[0]}".`,
    });
  }

  // Comparação com o mês anterior, por categoria
  const despesasAnterior = transacoesMesAnterior.filter((t) => t.tipo === 'despesa' && t.status !== 'cancelado');
  const porCategoriaAnterior = agruparPorCategoria(despesasAnterior, categorias);
  for (const [categoria, valorAtual] of Object.entries(porCategoria)) {
    const valorAnterior = porCategoriaAnterior[categoria] ?? 0;
    if (valorAnterior > 0 && valorAtual > valorAnterior * 1.3) {
      const aumento = Math.round(((valorAtual - valorAnterior) / valorAnterior) * 100);
      insights.push({
        tipo: 'aumento_categoria',
        mensagem: `Você gastou ${aumento}% a mais com "${categoria}" em relação ao mês anterior.`,
      });
    }
  }

  // Projeção de fechamento do mês (regra simples: ritmo diário de gasto x dias restantes)
  const diasDecorridos = new Date().getDate();
  if (diasDecorridos > 0 && params.diasRestantesNoMes > 0) {
    const ritmoDiario = totalDespesas / diasDecorridos;
    const projecaoDespesas = totalDespesas + ritmoDiario * params.diasRestantesNoMes;
    const saldoProjetado = totalReceitas - projecaoDespesas;
    if (saldoProjetado < 0) {
      insights.push({
        tipo: 'projecao_negativa',
        mensagem: 'Mantendo o ritmo atual de despesas, você pode terminar o mês com saldo negativo.',
      });
    }
  }

  // Assinaturas (categoria fixa "Assinaturas") como oportunidade de economia
  const categoriaAssinaturas = categorias.find((c) => c.nome === 'Assinaturas');
  if (categoriaAssinaturas) {
    const totalAssinaturas = despesasAtual
      .filter((t) => t.categoria_id === categoriaAssinaturas.id)
      .reduce((acc, t) => acc + t.valor, 0);
    if (totalAssinaturas > 0) {
      insights.push({
        tipo: 'oportunidade_assinaturas',
        mensagem: 'Existe uma oportunidade de economizar revisando suas assinaturas ativas.',
      });
    }
  }

  // Capacidade estimada de investimento
  const capacidade = Math.max(0, totalReceitas - totalDespesas);
  if (capacidade > 0) {
    insights.push({
      tipo: 'capacidade_investimento',
      mensagem: `Considerando suas receitas e despesas cadastradas, sua capacidade estimada de investimento este mês é de ${formatarBRL(capacidade)}.`,
    });
  }

  return insights;
}

function soma(transacoes: Transaction[]): number {
  return transacoes.reduce((acc, t) => acc + t.valor, 0);
}

function agruparPorCategoria(transacoes: Transaction[], categorias: Category[]): Record<string, number> {
  const mapa = new Map(categorias.map((c) => [c.id, c.nome]));
  const resultado: Record<string, number> = {};
  for (const t of transacoes) {
    const nome = (t.categoria_id && mapa.get(t.categoria_id)) || 'Sem categoria';
    resultado[nome] = (resultado[nome] ?? 0) + t.valor;
  }
  return resultado;
}

function formatarBRL(valor: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valor);
}
