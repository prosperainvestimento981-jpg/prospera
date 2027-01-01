// Geração de arquivos PDF e Excel inteiramente no navegador — sem nenhum serviço pago ou externo.
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import type { LinhaRelatorio, ResumoRelatorio } from '@/calculations/relatorios';
import { formatCurrencyBRL } from '@/calculations/format';

export function exportarRelatorioPDF(titulo: string, linhas: LinhaRelatorio[], resumo: ResumoRelatorio): void {
  const doc = new jsPDF();

  doc.setFontSize(16);
  doc.text('Próspera — Relatório Financeiro', 14, 18);
  doc.setFontSize(11);
  doc.text(titulo, 14, 26);

  doc.setFontSize(10);
  doc.text(`Receitas: ${formatCurrencyBRL(resumo.totalReceitas)}`, 14, 36);
  doc.text(`Despesas: ${formatCurrencyBRL(resumo.totalDespesas)}`, 14, 42);
  doc.text(`Saldo: ${formatCurrencyBRL(resumo.saldo)}`, 14, 48);

  autoTable(doc, {
    startY: 56,
    head: [['Data', 'Descrição', 'Categoria', 'Tipo', 'Valor']],
    body: linhas.map((l) => [
      new Date(`${l.data}T00:00:00`).toLocaleDateString('pt-BR'),
      l.descricao,
      l.categoria,
      l.tipo === 'receita' ? 'Receita' : 'Despesa',
      formatCurrencyBRL(l.valor),
    ]),
    styles: { fontSize: 8 },
    headStyles: { fillColor: [47, 156, 105] },
  });

  doc.save(`prospera-relatorio-${slug(titulo)}.pdf`);
}

export function exportarRelatorioExcel(titulo: string, linhas: LinhaRelatorio[], resumo: ResumoRelatorio): void {
  const linhasPlanilha = linhas.map((l) => ({
    Data: l.data,
    Descrição: l.descricao,
    Categoria: l.categoria,
    Tipo: l.tipo === 'receita' ? 'Receita' : 'Despesa',
    Valor: l.valor,
  }));

  const resumoPlanilha = [
    { Indicador: 'Total de receitas', Valor: resumo.totalReceitas },
    { Indicador: 'Total de despesas', Valor: resumo.totalDespesas },
    { Indicador: 'Saldo do período', Valor: resumo.saldo },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(resumoPlanilha), 'Resumo');
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(linhasPlanilha), 'Lançamentos');

  XLSX.writeFile(workbook, `prospera-relatorio-${slug(titulo)}.xlsx`);
}

function slug(texto: string): string {
  return texto
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}
