-- The site's 3-month Premium plan (December 2026, with the new prices €5.99 / €14.99 / €24.99 /
-- €34.99). Run once, after life_course.sql, in the Supabase dashboard: SQL Editor → New query →
-- paste → Run. Safe to run again. Until it is run, buying the 3-month plan fails at checkout;
-- the other plans are unaffected.
alter table public.web_premium drop constraint if exists web_premium_plan_check;
alter table public.web_premium add constraint web_premium_plan_check
  check (plan in ('month', 'quarter', 'year', 'lifetime', 'course'));
