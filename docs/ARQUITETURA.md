# Próspera — Arquitetura (Primeira Tarefa, seção 21 do briefing)

## 1. Arquitetura geral

- **Front-end**: React + TypeScript + Vite, estilizado com Tailwind. PWA pode ser adicionado depois (manifest + service worker) sem mudar a estrutura.
- **Back-end**: Supabase (Postgres gerenciado + Auth + API REST/Realtime automática via PostgREST). Sem servidor próprio na Fase 1-6; Edge Functions entram só se for necessário algo server-side (ex.: webhook de Open Finance na Fase 7).
- **Separação de camadas** (conforme pedido no briefing):
  - `components/ui` — componentes visuais puros, sem regra de negócio.
  - `modules/<dominio>` — cada módulo (auth, dashboard, lançamentos, contas, cartões, metas, dívidas, investimentos, simuladores, relatórios) com sua `<Dominio>Page.tsx` (só orquestra: carrega dados, chama serviços) e uma subpasta `components/` com os pedaços de UI (formulário, lista, painel). **Regra**: se uma página passar de ~120-150 linhas, quebre-a — um arquivo não deve crescer "em vertical" a ponto de dificultar achar um trecho com erro. Exemplos já seguindo o padrão: `modules/transactions/components/{TransactionForm,TransactionList}.tsx`, `modules/investments/components/{AssetForm,MovementForm,AssetList}.tsx`, `modules/dashboard/components/{IndicadoresGrid,AlertasPanel,InsightsPanel}.tsx`.
  - `components/ui/HelpTooltip.tsx` — botão "?" reutilizável que abre um balão com instruções simples; cada página usa com seu próprio texto de ajuda.
  - `calculations/` — funções financeiras puras (juros compostos, renda passiva, indicadores), sem dependência de UI ou banco, 100% testáveis. **Nenhum cálculo financeiro relevante vive dentro de componente visual.**
  - `services/db/` — camada de acesso ao Supabase (queries), isolada da UI. Os componentes chamam serviços, nunca o cliente Supabase diretamente (exceção feita por ora ao dashboard da Fase 1, que será migrado para um serviço na Fase 2 junto com o módulo de lançamentos).
  - `types/` — tipos que espelham o schema do banco.
  - `lib/` — infraestrutura (cliente Supabase).

## 2. Banco de dados — modelo e relacionamentos

Tabelas (schema completo já aplicado — `supabase/migrations/001_schema_core.sql`):

- `profiles` (1:1 com `auth.users`) — perfil financeiro (renda, dia de recebimento, moeda, modo demonstração).
- `accounts` — contas bancárias do usuário.
- `cards` — cartões de crédito, opcionalmente vinculados a uma conta (`conta_vinculada_id`).
- `card_invoices` — faturas por cartão/mês (evita contar compra + fatura em duplicidade).
- `categories` — categorias de receita/despesa; `user_id null` = categoria padrão do sistema (visível a todos, só o usuário edita as próprias). Suporta hierarquia via `categoria_pai_id`.
- `transactions` — tabela única para receitas e despesas (`tipo`), com suporte a recorrência (`grupo_recorrencia_id`) e parcelamento (`grupo_parcelamento_id`, `parcela_atual`/`parcela_total`). Ao criar um lançamento recorrente (diário/semanal/mensal/anual), `services/db/transactions.ts` pré-gera um horizonte fixo de ocorrências futuras (12 meses para mensal, 5 anos para anual, etc. — não há agendador em segundo plano gratuito, então o usuário cadastra de novo quando estiver acabando). Recorrência mensal aceita um modo "N-ésimo dia útil do mês" (ex.: salário que cai sempre no 5º dia útil) via `calculations/diasUteis.ts`, em vez de um dia fixo do calendário. Parcelamento e recorrência são mutuamente exclusivos por lançamento.
- `transfers` — transferências entre contas do próprio usuário; **não** contam como receita/despesa (separado de `transactions` de propósito, conforme item 6 do briefing).
- `debts` — dívidas (quitação, juros, parcelas).
- `goals` — metas financeiras (reserva de emergência, aquisição de bens, independência financeira etc.).
- `investment_assets`, `investment_movements`, `investment_price_snapshots` — ativos, movimentações (compra/venda/provento) e cotações informadas manualmente (nunca inventadas).
- `alert_settings` — preferências de alerta por usuário (1:1).
- `ai_insights` — cache dos diagnósticos gerados pela inteligência financeira (histórico mensal).

Relacionamentos: tudo pendura em `auth.users` via `user_id` (ou `id` no caso de `profiles`), com `on delete cascade` — ao excluir o usuário (LGPD), todos os dados dele somem automaticamente.

Um trigger (`handle_new_user`) cria `profiles` e `alert_settings` automaticamente no cadastro, e popula 20 categorias padrão na instalação do schema.

## 3. Segurança — RLS

RLS **habilitado em todas as tabelas** (`supabase/migrations/002_rls_policies.sql`). Regra geral: `auth.uid() = user_id` para select/insert/update/delete — cada usuário só vê e altera os próprios dados. Exceção: `categories`, onde o select também libera linhas com `user_id is null` (categorias padrão do sistema), mas insert/update/delete continuam restritos ao dono.

Isso significa que, mesmo com a chave anon exposta no front-end (comportamento esperado e seguro), nenhum usuário consegue ler ou escrever dados de outro — a proteção está no banco, não no cliente.

## 4. Custos potenciais e limites do plano gratuito

| Serviço | Limite free | Risco / quando vira custo |
|---|---|---|
| Supabase Free | 500 MB de banco, 5 GB de egress/mês, 50.000 usuários autenticados ativos/mês, projeto pausado após 1 semana sem uso | Para um app pessoal, dificilmente estoura. Monitorar egress se a base de usuários crescer muito. Projeto pausado = basta reativar no painel, sem perda de dados. |
| Vercel Free (futuro deploy) | 100 GB de banda/mês, builds limitados | Suficiente para uso pessoal/pequeno grupo. |
| GitHub Free | Repositórios privados ilimitados, Actions com minutos limitados/mês | Sem custo para este projeto. |

**Nenhum serviço pago é dependência obrigatória.** Cotações de ativos (ação/FII) podem ser informadas manualmente (`investment_price_snapshots`) ou atualizadas por um botão que consulta a API pública gratuita `brapi.dev` — se essa API falhar ou estiver fora do ar, a entrada manual continua funcionando normalmente, então nunca é uma dependência obrigatória. A "inteligência financeira" (seção 9) roda por regras locais (sem custo); uma IA externa só entraria como complemento opcional, nunca como requisito. Exportação de relatórios (PDF/Excel) é gerada no navegador com bibliotecas open source (`jspdf`, `xlsx`), sem enviar dados a servidores externos. Notificações ficam restritas a alertas dentro do próprio app, por decisão do usuário (push/e-mail exigiriam contas em serviços externos com limites gratuitos).

## 5. Plano de fases (do briefing original)

1. ✅ Arquitetura, autenticação, Supabase e dashboard — **feito**.
2. Receitas, despesas, categorias e recorrências.
3. Contas, cartões, faturas e planejamento.
4. Inteligência financeira e alertas.
5. Investimentos e carteira.
6. Simuladores patrimoniais (o módulo `calculations/jurosCompostos.ts` já está pronto e testado para isso).
7. Integrações externas e Open Finance.
8. Auditoria geral, testes e otimização.

Cada fase só avança após validação, conforme pedido no briefing.
