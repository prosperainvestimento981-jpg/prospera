# Próspera — Inteligência Financeira

Sistema de gestão financeira pessoal e construção de patrimônio. React + TypeScript + Supabase, sem dependência de serviços pagos.

## Status

**Fases 1 a 6 concluídas, prontas para uso real:**

- Arquitetura, autenticação (Supabase Auth) e banco de dados completo com RLS.
- Lançamentos de receitas e despesas, com categorias, parcelamento e importação de extrato via CSV.
- Contas, cartões, metas financeiras e dívidas.
- Dashboard com patrimônio líquido, saldo disponível, capacidade de investimento, alertas e diagnósticos (Próspera AI) — tudo calculado localmente a partir dos seus dados reais, sem IA paga.
- Investimentos: cadastro de ativos, movimentações de compra/venda e cotações informadas manualmente, com carteira consolidada.
- Simuladores de juros compostos, aporte necessário e renda passiva.
- Fase 7 (Open Finance): preparado apenas como importação manual de CSV — sem integração bancária real, conforme a restrição de não depender de serviços pagos ou credenciais bancárias.
- Fase 8: suíte de testes automatizados dos módulos de cálculo (24 testes) e build de produção validados.
- **Relatórios**: exportação de PDF e Excel (mensal/trimestral/anual), gerados inteiramente no navegador — sem nenhum serviço pago.
- **Cotação automática (opcional)**: botão "Atualizar cotação" busca o preço via API pública gratuita ([brapi.dev](https://brapi.dev)); se falhar, continua disponível a entrada manual (nunca é uma dependência obrigatória).
- **Notificações**: por decisão do usuário, ficam apenas dentro do app (sem push/e-mail, que exigiriam contas em serviços externos).

Ver `docs/ARQUITETURA.md` para o detalhamento de cada fase.

## Stack

- React 18 + TypeScript + Vite
- Tailwind CSS
- Supabase (Auth + Postgres + RLS) — plano Free
- Vitest para testes dos módulos de cálculo
- React Router

## Link público e instalação no celular (PWA)

O app publica automaticamente no **GitHub Pages** a cada push na branch `main`, via GitHub Actions (`.github/workflows/deploy.yml`), 100% gratuito.

**Passo único e manual** (só na primeira vez): no repositório do GitHub, vá em **Settings → Pages → Build and deployment → Source**, selecione **"GitHub Actions"** e salve. Depois disso, todo push já publica sozinho.

URL do app, depois de publicado: **https://prosperainvestimento981-jpg.github.io/prospera/**

Para instalar no celular como um app (PWA):
- **Android/Chrome**: abra o link, toque no menu (⋮) → "Adicionar à tela inicial" / "Instalar app".
- **iPhone/Safari**: abra o link, toque no ícone de compartilhar → "Adicionar à Tela de Início".

O app funciona como instalável (ícone próprio, tela cheia, sem barra do navegador) graças ao manifest PWA (`vite-plugin-pwa`), gerado sem nenhum serviço pago.

## Como rodar localmente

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
