// Tipos TypeScript que espelham o schema do Supabase (supabase/migrations/001_schema_core.sql).

export type MovementType = 'receita' | 'despesa';
export type AccountType = 'corrente' | 'poupanca' | 'investimento' | 'dinheiro' | 'outro';
export type PaymentMethod = 'dinheiro' | 'debito' | 'credito' | 'pix' | 'boleto' | 'transferencia' | 'outro';
export type RecurrenceType = 'nenhuma' | 'diaria' | 'semanal' | 'mensal' | 'anual';
export type TransactionStatus = 'pendente' | 'pago' | 'atrasado' | 'cancelado';
export type GoalType =
  | 'reserva_emergencia'
  | 'quitacao_dividas'
  | 'aquisicao_bem'
  | 'viagem'
  | 'educacao'
  | 'patrimonio'
  | 'renda_complementar'
  | 'independencia_financeira'
  | 'outro';
export type InvestmentType = 'acao' | 'fii' | 'etf' | 'tesouro_direto' | 'cdb' | 'lci' | 'lca' | 'outro';
export type InvestmentMovementType = 'compra' | 'venda' | 'provento' | 'desdobramento' | 'grupamento';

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

export interface Card {
  id: string;
  user_id: string;
  conta_vinculada_id: string | null;
  nome: string;
  limite: number;
  dia_fechamento: number;
  dia_vencimento: number;
  ativo: boolean;
  created_at: string;
  updated_at: string;
}

export interface CardInvoice {
  id: string;
  user_id: string;
  card_id: string;
  mes_referencia: string;
  valor_total: number;
  status: TransactionStatus;
  data_pagamento: string | null;
  created_at: string;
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

export interface Transfer {
  id: string;
  user_id: string;
  conta_origem_id: string;
  conta_destino_id: string;
  valor: number;
  data: string;
  observacoes: string | null;
  created_at: string;
}

export interface Debt {
  id: string;
  user_id: string;
  descricao: string;
  valor_total: number;
  valor_pago: number;
  taxa_juros_mensal: number | null;
  parcelas_total: number | null;
  parcelas_pagas: number;
  data_inicio: string | null;
  data_prevista_quitacao: string | null;
  quitada: boolean;
  created_at: string;
  updated_at: string;
}

export interface Goal {
  id: string;
  user_id: string;
  tipo: GoalType;
  nome: string;
  valor_alvo: number;
  valor_atual: number;
  prazo: string | null;
  concluida: boolean;
  created_at: string;
  updated_at: string;
}

export interface InvestmentAsset {
  id: string;
  user_id: string;
  tipo: InvestmentType;
  ticker: string | null;
  nome: string;
  created_at: string;
}

export interface InvestmentMovement {
  id: string;
  user_id: string;
  ativo_id: string;
  tipo: InvestmentMovementType;
  quantidade: number;
  preco_unitario: number | null;
  custos: number;
  data: string;
  observacoes: string | null;
  created_at: string;
}

export interface InvestmentPriceSnapshot {
  id: string;
  user_id: string;
  ativo_id: string;
  preco: number;
  data: string;
  created_at: string;
}

export interface AlertSettings {
  id: string;
  user_id: string;
  contas_a_vencer: boolean;
  contas_atrasadas: boolean;
  gastos_excessivos: boolean;
  cartao_proximo_limite: boolean;
  saldo_insuficiente: boolean;
  metas_atrasadas: boolean;
  limite_percentual_cartao: number;
  updated_at: string;
}

export interface AiInsight {
  id: string;
  user_id: string;
  mes_referencia: string;
  tipo: string;
  mensagem: string;
  dados: Record<string, unknown> | null;
  created_at: string;
}

// Shape usado pelo supabase-js para checagem de tipos das queries.
export interface Database {
  public: {
    Tables: {
      profiles: { Row: Profile; Insert: Partial<Profile> & { id: string }; Update: Partial<Profile> };
      accounts: { Row: Account; Insert: Partial<Account>; Update: Partial<Account> };
      cards: { Row: Card; Insert: Partial<Card>; Update: Partial<Card> };
      card_invoices: { Row: CardInvoice; Insert: Partial<CardInvoice>; Update: Partial<CardInvoice> };
      categories: { Row: Category; Insert: Partial<Category>; Update: Partial<Category> };
      transactions: { Row: Transaction; Insert: Partial<Transaction>; Update: Partial<Transaction> };
      transfers: { Row: Transfer; Insert: Partial<Transfer>; Update: Partial<Transfer> };
      debts: { Row: Debt; Insert: Partial<Debt>; Update: Partial<Debt> };
      goals: { Row: Goal; Insert: Partial<Goal>; Update: Partial<Goal> };
      investment_assets: { Row: InvestmentAsset; Insert: Partial<InvestmentAsset>; Update: Partial<InvestmentAsset> };
      investment_movements: {
        Row: InvestmentMovement;
        Insert: Partial<InvestmentMovement>;
        Update: Partial<InvestmentMovement>;
      };
      investment_price_snapshots: {
        Row: InvestmentPriceSnapshot;
        Insert: Partial<InvestmentPriceSnapshot>;
        Update: Partial<InvestmentPriceSnapshot>;
      };
      alert_settings: { Row: AlertSettings; Insert: Partial<AlertSettings>; Update: Partial<AlertSettings> };
      ai_insights: { Row: AiInsight; Insert: Partial<AiInsight>; Update: Partial<AiInsight> };
    };
  };
}
