-- 365 lock-in: tabla donde se guarda el progreso de cada cuenta.
-- Pégalo entero en Supabase → SQL Editor → New query → Run.
-- Cada persona solo puede leer y cambiar SU propia fila (Row Level Security).

create table if not exists public.progreso (
  user_id uuid primary key default auth.uid() references auth.users (id) on delete cascade,
  historial jsonb not null default '{}'::jsonb,
  actualizado timestamptz not null default now()
);

alter table public.progreso enable row level security;

drop policy if exists "ver mi progreso" on public.progreso;
drop policy if exists "crear mi progreso" on public.progreso;
drop policy if exists "cambiar mi progreso" on public.progreso;

create policy "ver mi progreso" on public.progreso
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "crear mi progreso" on public.progreso
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "cambiar mi progreso" on public.progreso
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);

grant select, insert, update on public.progreso to authenticated;
revoke all on public.progreso from anon;
