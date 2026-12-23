-- Promemoria di iscrizione: SOLO per chi spunta la casella "Vuoi che ti ricordiamo di finire?".
-- Una sola email, circa 2 ore dopo, con link di disiscrizione. Righe cancellate dopo 30 giorni.
create table if not exists public.signup_reminders (
  email text primary key check (email = lower(email) and length(email) <= 200),
  consent_at timestamptz not null default now(),
  src text not null default '',
  sent_at timestamptz
);
alter table public.signup_reminders enable row level security;
revoke all on public.signup_reminders from anon, authenticated;

create or replace function public.reminder_optin(p_email text, p_src text default '') returns void
language plpgsql security definer set search_path = public as $$
declare e text := lower(trim(coalesce(p_email, ''))); s text := lower(coalesce(p_src, ''));
begin
  if length(e) > 200 or e !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' then return; end if;
  if s <> '' and s !~ '^[a-z0-9-]{3,40}$' then s := ''; end if;
  if exists (select 1 from auth.users u where lower(u.email) = e) then return; end if;
  if exists (select 1 from public.email_optout o where lower(o.email) = e) then return; end if;
  insert into public.signup_reminders (email, src) values (e, s) on conflict (email) do nothing;
end $$;
revoke all on function public.reminder_optin(text, text) from public;
grant execute on function public.reminder_optin(text, text) to anon, authenticated;

create or replace function public.reminder_cancel(p_email text) returns void
language sql security definer set search_path = public as $$
  delete from public.signup_reminders where email = lower(trim(coalesce(p_email, ''))) and sent_at is null;
$$;
revoke all on function public.reminder_cancel(text) from public;
grant execute on function public.reminder_cancel(text) to anon, authenticated;

-- Solo la funzione di invio (chiave di servizio) può leggerla.
create or replace function public.reminder_due() returns table (email text)
language plpgsql security definer set search_path = public as $$
begin
  delete from public.signup_reminders where consent_at < now() - interval '30 days';
  return query
    select r.email from public.signup_reminders r
     where r.sent_at is null
       and r.consent_at < now() - interval '2 hours'
       and r.consent_at > now() - interval '3 days'
       and not exists (select 1 from auth.users u where lower(u.email) = r.email)
       and not exists (select 1 from public.email_optout o where lower(o.email) = r.email)
     order by r.consent_at limit 30;
end $$;
revoke all on function public.reminder_due() from public, anon, authenticated;
grant execute on function public.reminder_due() to service_role;

create extension if not exists pg_cron;
select cron.unschedule('signup-reminder') where exists (select 1 from cron.job where jobname = 'signup-reminder');
select cron.schedule('signup-reminder', '*/30 * * * *',
  $$select net.http_post(url := 'https://fghbhdmcnhskrmduroes.supabase.co/functions/v1/signup-reminder', body := '{}'::jsonb)$$);
