-- As roles anon/authenticated precisam de GRANT explícito nas tabelas além das
-- políticas de RLS (RLS só filtra linhas dentro do que o GRANT já permite).
-- Sem isso, o PostgREST retorna 403 em qualquer operação, mesmo com RLS correta.

grant usage on schema public to anon, authenticated;

grant select, insert, update, delete on all tables in schema public to authenticated;
grant select on public.categories to anon;

-- Garante que tabelas criadas em migrações futuras já nasçam com o grant certo.
alter default privileges in schema public
  grant select, insert, update, delete on tables to authenticated;
