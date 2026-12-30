# Próspera — Inteligência Financeira

Sistema de gestão financeira pessoal e construção de patrimônio. React + TypeScript + Supabase, sem dependência de serviços pagos.

## Status

**Fase 1 concluída**: arquitetura, autenticação (Supabase Auth), banco de dados completo com RLS, e a casca do dashboard.
As fases seguintes (receitas/despesas, contas/cartões, inteligência financeira, investimentos, simuladores, Open Finance) estão descritas em `docs/ARQUITETURA.md`.

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Supabase (Auth + Postgres + RLS) — plano Free
- Vitest para testes dos módulos de cálculo
- React Router

## Como rodar

```bash
npm install
cp .env.example .env.local   # já populado com o projeto Supabase "prospera"
npm run dev
```

Abra `http://localhost:5173`. Crie uma conta pela tela de cadastro (o Supabase envia um e-mail de confirmação, a menos que isso esteja desligado no projeto).

## Testes

```bash
npm test
```

## Banco de dados

As migrations estão em `supabase/migrations/`. Já foram aplicadas ao projeto Supabase real conectado (ver `docs/ARQUITETURA.md` para detalhes de schema, RLS e custos). Para reaplicar em outro projeto, use o SQL Editor do Supabase ou a Supabase CLI (`supabase db push`).

## Estrutura de pastas

```
src/
  components/ui/      componentes visuais genéricos (Button, Input, Card)
  modules/auth/        autenticação (contexto, páginas de login/cadastro, guarda de rota)
  modules/dashboard/    páginas do dashboard
  calculations/         funções financeiras puras e testáveis (sem UI, sem banco)
  services/db/          camada de acesso a dados (a crescer nas próximas fases)
  types/                tipos TypeScript espelhando o schema do banco
  lib/                  clientes de infraestrutura (Supabase)
supabase/migrations/     SQL versionado do banco
docs/                    documentação de arquitetura e decisões
```

## Próxima fase (Fase 2)

Receitas, despesas, categorias e recorrências — ver seção 6/7 do briefing original e `docs/ARQUITETURA.md`.
