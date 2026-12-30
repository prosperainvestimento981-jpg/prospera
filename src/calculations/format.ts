// Funções de formatação puras e testáveis — nenhuma lógica financeira deve viver nos componentes visuais.

export function formatCurrencyBRL(value: number): string {
  return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value);
}
