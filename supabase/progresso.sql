-- Progresso dos cadernos (caderno-gmm, caderno-gmi e caderno-pcto) no Supabase.
-- Rode uma vez no SQL Editor do projeto. Serve para os dois cadernos.
-- Cada pessoa só lê e grava o próprio progresso (RLS), e cada caderno tem a sua linha.

create table if not exists public.progresso (
  user_id       uuid        not null default auth.uid() references auth.users (id) on delete cascade,
  caderno       text        not null check (caderno in ('gmm', 'gmi', 'pcto')),
  dados         jsonb       not null default '{}'::jsonb,
  atualizado_em timestamptz not null default now(),
  primary key (user_id, caderno)
);

-- Se a tabela já existia só com 'gmm' e 'gmi', isto troca a regra para aceitar também 'pcto':
alter table public.progresso drop constraint if exists progresso_caderno_check;
alter table public.progresso add constraint progresso_caderno_check check (caderno in ('gmm', 'gmi', 'pcto'));

alter table public.progresso enable row level security;

drop policy if exists "progresso: ler o proprio" on public.progresso;
drop policy if exists "progresso: criar o proprio" on public.progresso;
drop policy if exists "progresso: atualizar o proprio" on public.progresso;

create policy "progresso: ler o proprio" on public.progresso
  for select to authenticated using ((select auth.uid()) = user_id);

create policy "progresso: criar o proprio" on public.progresso
  for insert to authenticated with check ((select auth.uid()) = user_id);

create policy "progresso: atualizar o proprio" on public.progresso
  for update to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- Só quem está logado acessa; visitante sem login não vê nada.
revoke all on public.progresso from anon;
grant select, insert, update on public.progresso to authenticated;
