-- Próspera — Migration 001: schema core
-- Aplicada ao projeto Supabase "prospera" (ref: yzhawoaeumpusvikcaqn, região sa-east-1)

create extension if not exists "pgcrypto";

create type account_type as enum ('corrente','poupanca','investimento','dinheiro','outro');
create type movement_type as enum ('receita','despesa');
create type payment_method as enum ('dinheiro','debito','credito','pix','boleto','transferencia','outro');
create type recurrence_type as enum ('nenhuma','diaria','semanal','mensal','anual');
create type goal_type as enum ('reserva_emergencia','quitacao_dividas','aquisicao_bem','viagem','educacao','patrimonio','renda_complementar','independencia_financeira','outro');
create type investment_type as enum ('acao','fii','etf','tesouro_direto','cdb','lci','lca','outro');
create type investment_movement_type as enum ('compra','venda','provento','desdobramento','grupamento');
create type transaction_status as enum ('pendente','pago','atrasado','cancelado');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nome text,
  renda_mensal_liquida numeric(14,2),
  dia_recebimento smallint,
  moeda text not null default 'BRL',
  modo_demonstracao boolean not null default false,
  onboarding_completo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.accounts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  nome text not null,
  tipo account_type not null default 'corrente',
  instituicao text,
  saldo_inicial numeric(14,2) not null default 0,
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.accounts(user_id);

create table public.cards (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conta_vinculada_id uuid references public.accounts(id) on delete set null,
  nome text not null,
  limite numeric(14,2) not null default 0,
  dia_fechamento smallint not null,
  dia_vencimento smallint not null,
  ativo boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.cards(user_id);

create table public.card_invoices (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id uuid not null references public.cards(id) on delete cascade,
  mes_referencia date not null,
  valor_total numeric(14,2) not null default 0,
  status transaction_status not null default 'pendente',
  data_pagamento date,
  created_at timestamptz not null default now(),
  unique(card_id, mes_referencia)
);
create index on public.card_invoices(user_id);

create table public.categories (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete cascade,
  nome text not null,
  tipo movement_type not null,
  fixa boolean not null default false,
  cor text,
  icone text,
  categoria_pai_id uuid references public.categories(id) on delete set null,
  created_at timestamptz not null default now()
);
create index on public.categories(user_id);

create table public.transactions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conta_id uuid references public.accounts(id) on delete set null,
  cartao_id uuid references public.cards(id) on delete set null,
  categoria_id uuid references public.categories(id) on delete set null,
  tipo movement_type not null,
  descricao text not null,
  valor numeric(14,2) not null,
  data date not null,
  forma_pagamento payment_method not null default 'outro',
  status transaction_status not null default 'pago',
  recorrencia recurrence_type not null default 'nenhuma',
  grupo_recorrencia_id uuid,
  parcela_atual smallint,
  parcela_total smallint,
  grupo_parcelamento_id uuid,
  observacoes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.transactions(user_id);
create index on public.transactions(user_id, data);
create index on public.transactions(grupo_parcelamento_id);

create table public.transfers (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  conta_origem_id uuid not null references public.accounts(id) on delete cascade,
  conta_destino_id uuid not null references public.accounts(id) on delete cascade,
  valor numeric(14,2) not null,
  data date not null,
  observacoes text,
  created_at timestamptz not null default now(),
  check (conta_origem_id <> conta_destino_id)
);
create index on public.transfers(user_id);

create table public.debts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  descricao text not null,
  valor_total numeric(14,2) not null,
  valor_pago numeric(14,2) not null default 0,
  taxa_juros_mensal numeric(7,4),
  parcelas_total smallint,
  parcelas_pagas smallint not null default 0,
  data_inicio date,
  data_prevista_quitacao date,
  quitada boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.debts(user_id);

create table public.goals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tipo goal_type not null,
  nome text not null,
  valor_alvo numeric(14,2) not null,
  valor_atual numeric(14,2) not null default 0,
  prazo date,
  concluida boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.goals(user_id);

create table public.investment_assets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  tipo investment_type not null,
  ticker text,
  nome text not null,
  created_at timestamptz not null default now()
);
create index on public.investment_assets(user_id);

create table public.investment_movements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ativo_id uuid not null references public.investment_assets(id) on delete cascade,
  tipo investment_movement_type not null,
  quantidade numeric(18,8) not null,
  preco_unitario numeric(14,4),
  custos numeric(14,2) not null default 0,
  data date not null,
  observacoes text,
  created_at timestamptz not null default now()
);
create index on public.investment_movements(user_id);
create index on public.investment_movements(ativo_id);

create table public.investment_price_snapshots (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  ativo_id uuid not null references public.investment_assets(id) on delete cascade,
  preco numeric(14,4) not null,
  data date not null,
  created_at timestamptz not null default now(),
  unique(ativo_id, data)
);
create index on public.investment_price_snapshots(user_id);

create table public.alert_settings (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  contas_a_vencer boolean not null default true,
  contas_atrasadas boolean not null default true,
  gastos_excessivos boolean not null default true,
  cartao_proximo_limite boolean not null default true,
  saldo_insuficiente boolean not null default true,
  metas_atrasadas boolean not null default true,
  limite_percentual_cartao smallint not null default 80,
  updated_at timestamptz not null default now()
);

create table public.ai_insights (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mes_referencia date not null,
  tipo text not null,
  mensagem text not null,
  dados jsonb,
  created_at timestamptz not null default now()
);
create index on public.ai_insights(user_id, mes_referencia);
