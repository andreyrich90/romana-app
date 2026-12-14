-- monobank checkout on the website. Run after web_premium.sql, once, in the Supabase
-- dashboard: SQL Editor → New query → paste → Run. Safe to run again.

-- Who took the money for a checkout, and monobank's invoice id. api/mono-checkout.ts opens
-- the row before the payment page; api/mono-webhook.ts finds it by the invoice's reference
-- (this row's id) and checks the invoice id matches.
alter table public.web_premium add column if not exists provider text not null default 'bmc'
  check (provider in ('bmc', 'mono'));
alter table public.web_premium add column if not exists invoice_id text;
create unique index if not exists web_premium_invoice on public.web_premium (invoice_id) where invoice_id is not null;
