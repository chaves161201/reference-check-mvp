-- Reference Check — schema inicial do MVP
-- Rode este arquivo inteiro no SQL Editor do seu projeto Supabase.

create extension if not exists "pgcrypto";

-- Empresas
create table if not exists companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  cnpj text,
  domain text, -- usado para excluir candidatos que já trabalham ali
  created_at timestamptz not null default now()
);

-- Perfis (candidato e/ou indicador — a mesma pessoa pode ser as duas coisas)
create table if not exists profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null,
  linkedin_url text,
  current_company_id uuid references companies (id),
  visible_for_search boolean not null default false,
  created_at timestamptz not null default now()
);

-- Vagas
create table if not exists jobs (
  id uuid primary key default gen_random_uuid(),
  company_id uuid not null references companies (id) on delete cascade,
  title text not null,
  description text not null,
  min_score numeric,
  is_free_slot boolean not null default false, -- parte do onboarding de 5 vagas grátis
  status text not null default 'open' check (status in ('open', 'closed')),
  created_at timestamptz not null default now()
);

-- Candidaturas (o kanban da empresa vive aqui)
create table if not exists job_applications (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references jobs (id) on delete cascade,
  candidate_id uuid not null references profiles (id) on delete cascade,
  status text not null default 'aplicado'
    check (status in ('aplicado', 'entrevista', 'oferta', 'contratado')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (job_id, candidate_id)
);

-- Pedido de indicação (candidato pede, ou indicador nomeia proativamente)
create table if not exists referral_requests (
  id uuid primary key default gen_random_uuid(),
  candidate_id uuid not null references profiles (id) on delete cascade,
  job_id uuid references jobs (id),
  referrer_profile_id uuid references profiles (id), -- preenchido quando o indicador já é usuário
  referrer_name text not null,
  referrer_contact text, -- telefone/whatsapp, usado pro convite quando ele ainda não é usuário
  direction text not null default 'candidate_initiated'
    check (direction in ('candidate_initiated', 'referrer_initiated')),
  status text not null default 'pendente' check (status in ('pendente', 'respondida')),
  created_at timestamptz not null default now()
);

-- Indicação escrita (sempre positiva — não existe campo de indicação negativa)
create table if not exists referrals (
  id uuid primary key default gen_random_uuid(),
  referral_request_id uuid not null references referral_requests (id) on delete cascade,
  referrer_id uuid not null references profiles (id),
  candidate_id uuid not null references profiles (id),
  body text not null,
  relationship_confirmed_by_referrer boolean not null default false,
  relationship_confirmed_by_candidate boolean not null default false,
  created_at timestamptz not null default now()
);

-- Quem pode gerenciar o dashboard de uma empresa (não confundir com current_company_id,
-- que é o empregador atual do candidato pra regra de exclusão de busca).
create table if not exists company_members (
  company_id uuid not null references companies (id) on delete cascade,
  profile_id uuid not null references profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (company_id, profile_id)
);

create index if not exists idx_job_applications_job on job_applications (job_id);
create index if not exists idx_referrals_candidate on referrals (candidate_id);
create index if not exists idx_jobs_company on jobs (company_id);

alter table companies enable row level security;
alter table profiles enable row level security;
alter table jobs enable row level security;
alter table job_applications enable row level security;
alter table referral_requests enable row level security;
alter table referrals enable row level security;
alter table company_members enable row level security;

-- Políticas básicas do MVP: leitura pública de vagas abertas, cada um mexe no que é seu.
-- Revisar antes de qualquer uso com dado real de produção.

create policy "vagas abertas são públicas" on jobs
  for select using (status = 'open');

create policy "perfil lê e edita o próprio" on profiles
  for all using (auth.uid() = id) with check (auth.uid() = id);

create policy "candidato lê e cria a própria candidatura" on job_applications
  for select using (auth.uid() = candidate_id);

create policy "candidato cria candidatura" on job_applications
  for insert with check (auth.uid() = candidate_id);

create policy "indicação é visível pro candidato e pelo indicador" on referrals
  for select using (auth.uid() = candidate_id or auth.uid() = referrer_id);

create policy "indicador cria a própria indicação" on referrals
  for insert with check (auth.uid() = referrer_id);

create policy "membro vê suas próprias empresas" on company_members
  for select using (auth.uid() = profile_id);

create policy "membro da empresa vê as vagas (inclusive fechadas)" on jobs
  for select using (
    exists (
      select 1 from company_members
      where company_members.company_id = jobs.company_id
        and company_members.profile_id = auth.uid()
    )
  );

create policy "membro da empresa vê e move candidaturas das próprias vagas" on job_applications
  for all using (
    exists (
      select 1 from jobs
      join company_members on company_members.company_id = jobs.company_id
      where jobs.id = job_applications.job_id
        and company_members.profile_id = auth.uid()
    )
  );
