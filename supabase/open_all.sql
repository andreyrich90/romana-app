-- Every lesson of both courses open at once, with no locks, for the accounts listed here — the
-- owner only. Partners and everyone else keep the usual order: a lesson opens after the one before,
-- a module after the previous one. Run once in the Supabase dashboard: SQL Editor → New query →
-- paste → Run. Safe to run again.
create table if not exists public.open_all (
  email      text primary key,
  note       text,
  created_at timestamptz not null default now()
);
alter table public.open_all enable row level security;

create or replace function public.has_open_all()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.open_all o
    where lower(o.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
  );
$$;
revoke all on function public.has_open_all() from public, anon;
grant execute on function public.has_open_all() to authenticated;

-- To add the account (run separately, with its e-mail); Premium and the course come from
-- premium_grants and course_grants as before:
--   insert into public.open_all (email, note) values ('name@example.com', 'owner') on conflict (email) do nothing;
