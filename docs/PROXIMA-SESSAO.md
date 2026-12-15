# Prompt para a próxima sessão — Trust Work (telas no Design Canvas)

Cole este prompt inteiro numa sessão nova do Claude Code, já anexado a este repositório (`chaves161201/reference-check-mvp`).

---

## Mudança de plano importante

**Não mexer no app real (código/Vercel/Supabase) nessa sessão.** A etapa de hoje é só desenho: construir todas as telas, de todas as jornadas, em todos os cenários (sucesso, erro, vazio, loading), usando o tipo de artifact **"Design" (canvas)**, pra eu conseguir clicar e simular a experiência inteira antes de qualquer linha de código real ser escrita ou publicada. Isso evita o ciclo lento de editar-deploy-revisar que a gente tinha com o app já no ar.

Isso **não é uma tarefa pra rodar sozinha do início ao fim**. O ponto principal é eu e você revisando tela por tela, ajustando junto. Trate esse prompt como um kickoff: monta a base, constrói a primeira rodada de telas, e para pra eu dar feedback antes de continuar.

## Contexto (não perguntar de novo, já está decidido)

Estou construindo o **Trust Work** (antes "Aval", depois "Reference Check" — nome final é **Trust Work**). É um marketplace de indicação de candidatos: um indicador indica alguém pra uma vaga, isso vira sinal de confiança, e o candidato ganha um score baseado 70% na credibilidade do indicador e 30% na qualidade do texto da indicação.

**Fontes de verdade, leia antes de qualquer coisa:**
- Claude Doc com GST, regras de negócio e todas as jornadas (candidato, indicador, empresa) documentadas em detalhe: https://claude.ai/artifact/55mRCCQVQkQWEVkckFe6ZB — abra com a ferramenta de Artifact. É a base da verdade do produto pra entender o que cada tela precisa fazer. Ainda está com título/texto antigo ("Reference Check") — pode aproveitar pra já corrigir pra "Trust Work" enquanto lê.
- Landing page de marketing, já construída como artifact tipo "Design" com o design system Brex aplicado: https://claude.ai/artifact/EGix1iXfY1usGermRge1sT — usar como referência visual de tom/estilo (ainda diz "Aval" no nav, não precisa mexer nela agora, é só referência).
- Logo já pronta em `public/brand/` neste repo: `icon.svg`/`.png`, `logo-light.svg`/`.png`, `logo-dark.svg`/`.png`. Usar esses arquivos como upload de asset no canvas — não recriar a logo.
- Schema do banco já existe em `supabase/migrations/0001_init.sql` (tabelas: `companies`, `profiles`, `jobs`, `job_applications`, `referral_requests`, `referrals`, `company_members`) — útil pra saber quais campos/estados cada tela precisa mostrar, mesmo sem conectar nada de verdade agora.

**O que existe em produção e fica intocado por enquanto:** repo `chaves161201/reference-check-mvp`, Vercel "trustwork" (`https://trustwork.vercel.app`), Supabase (`https://ppcgwsgppxwxmuahdysq.supabase.co`), app Next.js funcional sem estilo. Tudo isso só volta a ser tocado numa etapa 2, futura, depois que as telas estiverem aprovadas aqui.

## Passo 1 — Consolidar o design system antes de desenhar

Antes de criar qualquer tela, crie um artifact de tipo **"Design System"** com os tokens da Brex (cores: orange `#ff3d00`/`#ff6b18`/`#ff5900`, night `#000710`, ink `#15191e`, body `#60646c`, muted `#6f737b`, footer-link `#8b8d98`, rule `#e3e6ed`, wash `#f3f3f7`, reverse `#fcfcfd`, canvas `#ffffff`; tipografia Inter + Space Mono; radius 10px/8px/12px), extraindo da landing page (`https://claude.ai/artifact/EGix1iXfY1usGermRge1sT`) e do `src/app/globals.css` deste repo pra não reinventar nada. Esse Design System deve ser marcado/usado como padrão pra esse projeto, assim toda tela nova já nasce consistente e a gente centraliza a paleta num lugar só (inclusive útil pra quando for portar pro código depois).

## Passo 2 — Montar o canvas com as telas, em rodadas

Criar **um único artifact tipo "Design"** (não vários artifacts separados) pra que dê pra organizar tudo em páginas e linkar as telas entre si com **links de protótipo clicáveis** (ex: botão "Entrar" leva pra tela de carregando, que leva pro feed; botão errado leva pra tela de erro) — assim eu consigo viver a experiência clicando, sem nada publicado.

Organize em páginas (`pages` do canvas), uma por grupo:
- **Auth** (login, estados de erro/loading)
- **Candidato** (feed, detalhe da vaga, candidatura, pedir indicação, perfil/score)
- **Indicador** (responder pedido, nomeação proativa — visão de futuro)
- **Empresa** (dashboard kanban, criar vaga, busca proativa, chat interno, agenda — últimos três são visão de futuro)
- **Erros/edge cases transversais** (404, sem permissão, erro genérico)

Pra cada jornada, derive do Claude Doc os cenários possíveis e cubra, no mínimo, estas camadas por tela:
- **Caminho feliz** (estado padrão, com dado de exemplo claramente fictício)
- **Vazio** (sem dado ainda — ex: feed sem vaga, perfil sem indicação)
- **Erro** (algo deu errado — ex: login recusado, candidatura falhou, campo obrigatório)
- **Sucesso/confirmação** (ação concluída — ex: indicação enviada, candidatura registrada)
- **Loading**, onde fizer sentido

**Trabalhe em rodadas, não tudo de uma vez:**
1. Rodada 1: só os caminhos felizes de cada jornada, já linkados entre si num fluxo clicável. Pare aqui e me mostre.
2. Rodada 2 (só depois que eu validar a 1): os estados de erro/vazio/loading de cada tela da rodada 1.
3. Rodada 3 (só depois que eu validar a 2): os cenários mais raros (sem permissão, 404, edge cases).

Isso evita gastar crédito construindo 40+ telas antes de eu validar a direção visual.

## Regras de negócio que as telas precisam respeitar
(resumo — ler o Claude Doc pra detalhe completo)
- Score = 70% credibilidade do indicador + 30% qualidade do texto da indicação — mostrar isso no perfil do candidato de forma visível.
- Indicação é sempre positiva (não existe fluxo de indicação negativa/recusa de candidato).
- Empresa não vê, na busca proativa, candidatos que hoje trabalham nela mesma.
- Confirmar contratação é só mover o card pra "contratado" no kanban — não existe etapa de confirmação separada.
- Dado de exemplo nas telas deve ser claramente fictício (nomes, empresas, textos óbvios de serem exemplo).

## Ao terminar a rodada 1 (ou se o crédito acabar no meio)
Me dê o link do canvas e diga quais páginas/telas já estão prontas e linkadas, pra eu entrar, clicar e já começar a dar feedback tela por tela.

## Depois que as telas estiverem todas aprovadas (não é trabalho de hoje)
Só nesse momento a gente abre uma nova sessão pra portar o que foi validado pro app real (Next.js/Supabase/Vercel já existentes): aplicar o mesmo visual nas telas funcionais, construir de fato as jornadas de visão de futuro (com migrations novas), popular banco com dado demo, e fechar o rename "Trust Work" em tudo (código, repo, doc).
