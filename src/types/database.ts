// Tipos TypeScript que espelham o schema do Supabase (supabase/migrations/001_schema_core.sql).
// Em uma próxima fase, estes tipos podem ser gerados automaticamente a partir do projeto real.

export type MovementType = 'receita' | 'despesa';
export type AccountType = 'corrente' | 'poupanca' | 'investimento' | 'dinheiro' | 'outro';
export type PaymentMethod = 'dinheiro' | 'debito' | 'credito' | 'pix' | 'boleto' | 'transferencia' | 'outro';
export type RecurrenceType = 'nenhuma' | 'diaria' | 'semanal' | 'mensal' | 'anual';
export type TransactionStatus = 'pendente' | 'pago' | 'atrasado' | 'cancelado';

export interface Profile {
  id: string;
  nome: string | null;
  renda_mensal_liquida: number | null;
  dia_recebimento: number | null;
  moeda: string;
  modo_demonstracao: boolean;
  onboarding_completo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Account {
  id: string;
  user_id: string;
  nome: string;
  tipo: AccountType;
  instituicao: string | null;
  saldo_inicial: number;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export interface Category {
  id: string;
  user_id: string | null;
  nome: string;
  tipo: MovementType;
  fixa: boolean;
  cor: string | null;
  icone: string | null;
  categoria_pai_id: string | null;
  created_at: string;
}

export interface Transaction {
  id: string;
  user_id: string;
  conta_id: string | null;
  cartao_id: string | null;
  categoria_id: string | null;
  tipo: MovementType;
  descricao: string;
  valor: number;
  data: string;
  forma_pagamento: PaymentMethod;
  status: TransactionStatus;
  recorrencia: RecurrenceType;
  grupo_recorrencia_id: string | null;
  parcela_atual: number | null;
  parcela_total: number | null;
  grupo_parcelamento_id: string | null;
  observacoes: string | null;
  created_at: string;
  updated_at: string;
}

// Shape mínimo usado pelo supabase-js para checagem de tipos das queries.
// Pode ser expandido conforme novas tabelas entrarem em uso no front-end.
export interface Database {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile> & { id: string }; Update: Partial<Profile> };
      accounts: { Row: Account; Insert: Partial<Account>; Update: Partial<Account> };
      categories: { Row: Category; Insert: Partial<Category>; Update: Partial<Category> };
      transactions: { Row: Transaction; Insert: Partial<Transaction>; Update: Partial<Transaction> };
    };
  };
}
