-- Próspera — Migration 002: RLS, trigger de novo usuário e categorias padrão

alter table public.profiles enable row level security;
alter table public.accounts enable row level security;
alter table public.cards enable row level security;
alter table public.card_invoices enable row level security;
alter table public.categories enable row level security;
alter table public.transactions enable row level security;
alter table public.transfers enable row level security;
alter table public.debts enable row level security;
alter table public.goals enable row level security;
alter table public.investment_assets enable row level security;
alter table public.investment_movements enable row level security;
alter table public.investment_price_snapshots enable row level security;
alter table public.alert_settings enable row level security;
alter table public.ai_insights enable row level security;

create policy "profiles_select_own" on public.profiles for select using (auth.uid() = id);
create policy "profiles_insert_own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update_own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);
create policy "profiles_delete_own" on public.profiles for delete using (auth.uid() = id);

create policy "accounts_all_own" on public.accounts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "cards_all_own" on public.cards for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "card_invoices_all_own" on public.card_invoices for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "transactions_all_own" on public.transactions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "transfers_all_own" on public.transfers for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "debts_all_own" on public.debts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "goals_all_own" on public.goals for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "investment_assets_all_own" on public.investment_assets for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "investment_movements_all_own" on public.investment_movements for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "investment_price_snapshots_all_own" on public.investment_price_snapshots for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "alert_settings_all_own" on public.alert_settings for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "ai_insights_all_own" on public.ai_insights for all using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "categories_select_own_or_system" on public.categories for select using (auth.uid() = user_id or user_id is null);
create policy "categories_insert_own" on public.categories for insert with check (auth.uid() = user_id);
create policy "categories_update_own" on public.categories for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "categories_delete_own" on public.categories for delete using (auth.uid() = user_id);

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, nome) values (new.id, new.raw_user_meta_data->>'nome');
  insert into public.alert_settings (user_id) values (new.id);
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

insert into public.categories (user_id, nome, tipo, fixa) values
  (null,'Moradia','despesa', true),
  (null,'Alimentação','despesa', false),
  (null,'Transporte','despesa', false),
  (null,'Saúde','despesa', true),
  (null,'Educação','despesa', true),
  (null,'Lazer','despesa', false),
  (null,'Compras','despesa', false),
  (null,'Assinaturas','despesa', true),
  (null,'Contas','despesa', true),
  (null,'Financiamentos','despesa', true),
  (null,'Empréstimos','despesa', true),
  (null,'Cartão de Crédito','despesa', false),
  (null,'Outras Despesas','despesa', false),
  (null,'Salário','receita', true),
  (null,'Horas Extras','receita', false),
  (null,'Renda Adicional','receita', false),
  (null,'Comissões','receita', false),
  (null,'Aluguéis Recebidos','receita', false),
  (null,'Rendimentos','receita', false),
  (null,'Outras Receitas','receita', false);
