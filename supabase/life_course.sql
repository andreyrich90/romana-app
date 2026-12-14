-- The premium course («Премиум-курс румынского», src/content/life), sold on the site for €20.
-- Run after web_premium.sql, web_premium_mono.sql and partner_money.sql, once, in the Supabase
-- dashboard: SQL Editor → New query → paste → Run. Safe to run again.

-- A course purchase is a web_premium row with plan 'course': same checkout, same webhook.
-- It never opens Premium: has_premium_grant() counts only 'lifetime' or a running paid_until,
-- and a course row has neither.
alter table public.web_premium drop constraint if exists web_premium_plan_check;
alter table public.web_premium add constraint web_premium_plan_check
  check (plan in ('month', 'year', 'lifetime', 'course'));

-- The course given by hand (the owner, partners): by e-mail, like premium_grants.
create table if not exists public.course_grants (
  email      text primary key,
  note       text,
  created_at timestamptz not null default now()
);
alter table public.course_grants enable row level security;

-- The course for the signed-in account: a grant by e-mail, or a paid purchase that was not refunded.
create or replace function public.has_life_course()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
      select 1 from public.course_grants g
      where lower(g.email) = lower(coalesce(auth.jwt() ->> 'email', ''))
    )
    or exists (
      select 1 from public.web_premium w
      where w.user_id = auth.uid() and w.plan = 'course' and w.status = 'paid'
    );
$$;
revoke all on function public.has_life_course() from public, anon;
grant execute on function public.has_life_course() to authenticated;

-- The partner's share of a course sale, at the list price.
create or replace function public.ref_list_price(p_product text, out amount numeric, out currency text, out source text)
language sql
immutable
set search_path = ''
as $$
  select v.amount, v.currency, v.source
  from (values
    ('premium_monthly',  2.99::numeric, 'EUR', 'play'),
    ('premium_yearly',  19.99::numeric, 'EUR', 'play'),
    ('premium_lifetime', 29.99::numeric, 'EUR', 'play'),
    ('web_month',        2.99::numeric, 'USD', 'web'),
    ('web_year',        19.99::numeric, 'USD', 'web'),
    ('web_lifetime',    29.99::numeric, 'USD', 'web'),
    ('web_course',      20.00::numeric, 'EUR', 'web')
  ) as v (product, amount, currency, source)
  where v.product = p_product;
$$;

-- To open the course for someone by hand (run separately, with their e-mail):
--   insert into public.course_grants (email, note) values ('name@example.com', 'owner')
--   on conflict (email) do nothing;
