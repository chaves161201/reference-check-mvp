# Prompt para a próxima sessão — Trust Work

Cole este prompt inteiro numa sessão nova do Claude Code, já anexado a este repositório (`chaves161201/reference-check-mvp`).

---

## Contexto (não perguntar de novo, já está decidido)

Estou construindo o **Trust Work** (antes chamado "Aval", depois "Reference Check" — o nome final é **Trust Work**, trocar em tudo). É um marketplace de indicação de candidatos: um indicador indica alguém pra uma vaga, essa indicação vira sinal de confiança, e o candidato ganha um score baseado 70% na credibilidade do indicador e 30% na qualidade do texto da indicação.

**Fontes de verdade, leia antes de qualquer coisa:**
- Claude Doc com GST, regras de negócio, design system e todas as jornadas (candidato, indicador, empresa) já documentadas em detalhe: https://claude.ai/artifact/55mRCCQVQkQWEVkckFe6ZB — abra com a ferramenta de Artifact. Esse doc é a base da verdade do produto. Ele ainda está com o título/texto antigo ("Reference Check") — faz parte do seu trabalho renomear ele pra Trust Work.
- Landing page de marketing (Claude Artifact, tipo "Design/canvas", já com o design system Brex aplicado): https://claude.ai/artifact/EGix1iXfY1usGermRge1sT — hoje o nav ainda diz "Aval", precisa virar "Trust Work" e usar a logo nova (ver abaixo).

**O que já existe e funciona em produção:**
- Repo: `chaves161201/reference-check-mvp` (este repo). Push direto na `main` já está liberado (Claude GitHub App instalado). **Não abrir PR a menos que eu peça** — seguir o workflow de commitar direto na main.
- Deploy: Vercel, projeto "trustwork", produção em `https://trustwork.vercel.app`. Variáveis de ambiente `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY` já configuradas lá (tipo "Config", não "Secret" — a anon key é pública por design).
- Banco: Supabase, projeto `https://ppcgwsgppxwxmuahdysq.supabase.co`. Schema já aplicado (`supabase/migrations/0001_init.sql`): `companies`, `profiles`, `jobs`, `job_applications`, `referral_requests`, `referrals`, `company_members`, com RLS configurado. **Não existe policy de insert pública em `companies`/`jobs`** — qualquer seed de dado precisa ser feito via SQL Editor do Supabase (acesso de service role), não pelo client da app. Novas migrations devem ser arquivos novos (`0002_*.sql` em diante), nunca editar a 0001 que já rodou em produção.
- Auth: login via LinkedIn (OIDC) configurado no Supabase, já funcionando.
- Stack: Next.js 16 (App Router) + React 19 + TypeScript + Tailwind v4 (tokens via `@theme` em `src/app/globals.css`, já com as cores da Brex: orange, night, ink, body, muted, wash, reverse, etc — reaproveitar esses tokens, não inventar paleta nova) + Supabase (`@supabase/ssr`).
- Scoring já implementado em `src/lib/scoring.ts` (70% credibilidade do indicador / 30% qualidade do texto, heurística simples documentada no código).
- Logo já criada e commitada em `public/brand/`: `icon.svg`/`icon.png` (monograma "T" laranja), `logo-light.svg`/`.png` (wordmark em ink sobre branco), `logo-dark.svg`/`.png` (wordmark reverse sobre night). Usar esses arquivos — não recriar a logo do zero.

**Único ponto em aberto não confirmado:** tinha dado um erro `bad_oauth_state` no login quando testado em `trustwork-chaves161201.vercel.app` em vez do domínio canônico `trustwork.vercel.app`. A causa provável é Site URL / Redirect URLs do Supabase configurados só pro domínio canônico. Se o login der erro de novo, checar isso primeiro (Authentication → URL Configuration no Supabase) antes de suspeitar de bug de código.

## O que fazer agora

O objetivo é deixar o site pronto pra eu **vender a visão do produto** — navegável, bonito, com todas as jornadas simuláveis, sem telas vazias. Depois a gente revisita a lógica/robustez com calma. Trabalhe nessa ordem de prioridade (créditos são limitados, então **commit e push com frequência**, a cada etapa fechada, pra não perder progresso se o crédito acabar no meio):

### 1. Rename completo pra "Trust Work" (prioridade alta, rápido)
- App: título/metadata (`src/app/layout.tsx`), nav, favicon (usar `public/brand/icon.svg`/`.png`).
- Landing page Artifact: trocar "Aval" por "Trust Work" em todo o texto e nav, trocar a logo pela nova.
- Claude Doc: atualizar título e qualquer menção a "Reference Check"/"Aval" no corpo pra "Trust Work".
- Repo GitHub: renomear de `reference-check-mvp` pra algo como `trust-work` (baixa prioridade — só fazer depois do resto, e confirmar que o Vercel continua linkado depois de renomear, já que o Vercel rastreia por ID do repo e normalmente sobrevive a rename).

### 2. Aplicar o design Brex em todas as telas funcionais da app (prioridade alta)
Hoje só a landing page Artifact tem o visual Brex completo. As telas funcionais (`/login`, `/vagas`, `/vagas/[id]`, `/indicar`, `/indicar/responder/[requestId]`, `/perfil/[id]`, `/empresa/dashboard`) foram feitas rápido e sem estilo. Reaproveitar os tokens já definidos em `globals.css` e os componentes em `src/components/ui/` pra dar consistência visual em tudo — tipografia (Inter + Space Mono), cores, radius, espaçamento, nos mesmos moldes da landing page.

### 3. Construir as jornadas que faltam, incluindo visão de futuro (prioridade alta)
Ler as jornadas detalhadas no Claude Doc (candidato, indicador, empresa) e garantir que todas já documentadas estão navegáveis na app. Além disso, construir as jornadas de **visão de futuro** que ainda não existem:
- **Busca proativa da empresa**: empresa pesquisa candidatos com visibilidade pública ativada (respeitando a regra de excluir o empregador atual do candidato dos resultados dessa empresa).
- **Nomeação proativa do indicador**: indicador nomeia alguém pra uma vaga sem o candidato ter pedido (fluxo inverso do "pedir indicação" que já existe — o schema já tem suporte parcial via `referral_requests`, verificar e completar).
- **Chat interno** entre empresa e candidato dentro de uma candidatura.
- **Agenda/agendamento de entrevista** dentro do fluxo de candidatura.
Pra essas quatro, criar migrations novas (`0002_*.sql` em diante) com as tabelas necessárias (ex: `messages`, `interview_schedule` ou similar) e UI mínima viável — não precisa ser robusto, precisa ser demonstrável.

### 4. Popular o banco com dado demo (prioridade alta, fazer por último pra já cobrir as tabelas novas)
Inserir via SQL Editor do Supabase dados claramente fictícios: algumas empresas, vagas abertas, indicações, candidaturas em estágios variados do kanban, e pelo menos um exemplo de cada jornada nova (mensagem de chat, agendamento, busca proativa, nomeação proativa) — o suficiente pra eu navegar o site inteiro numa demo sem telas vazias. Deixar claro no próprio dado (nomes, textos) que é fictício.

## Regras de negócio que não podem ser quebradas
(resumo rápido — ler o Claude Doc pra detalhe completo)
- Score = 70% credibilidade do indicador + 30% qualidade do texto da indicação.
- Indicação é sempre positiva (não existe fluxo de indicação negativa).
- Empresa não vê, na busca proativa, candidatos que hoje trabalham nela mesma.
- Confirmar contratação é só mover o card pra "contratado" no kanban — não existe uma etapa de confirmação separada.
- Sem dado fake em conteúdo público-facing fora do que for claramente marcado como demo (vagas reais do feed não devem ser inventadas — só os dados de seed explicitamente pedidos aqui).

## Ao terminar (ou se o crédito acabar no meio)
Me diga exatamente o que ficou pronto e o que ficou de fora, na ordem de prioridade acima, pra eu saber o que testar e o que ainda falta. Sempre com commit e push feitos — nunca deixar trabalho só local.
