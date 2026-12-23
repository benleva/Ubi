-- Percorso di iscrizione passo per passo: solo contatori giornalieri, senza email, IP o altri dati personali.
create table if not exists public.funnel_events (
  day date not null default current_date,
  src text not null default '',
  step text not null check (step in ('apre','email','password','invio')),
  n integer not null default 0,
  primary key (day, src, step)
);
alter table public.funnel_events enable row level security;
revoke all on public.funnel_events from anon, authenticated;

create or replace function public.funnel_step(p_step text, p_src text default '') returns void
language plpgsql security definer set search_path = public as $$
declare s text := lower(coalesce(p_src, ''));
begin
  if p_step not in ('apre','email','password','invio') then return; end if;
  if s <> '' and s !~ '^[a-z0-9-]{3,40}$' then s := ''; end if;
  insert into public.funnel_events (day, src, step, n) values (current_date, s, p_step, 1)
    on conflict (day, src, step) do update set n = public.funnel_events.n + 1;
end $$;
revoke all on function public.funnel_step(text, text) from public;
grant execute on function public.funnel_step(text, text) to anon, authenticated;

create or replace function public.admin_funnel(p_days integer default 30)
returns table (step text, n bigint)
language plpgsql stable security definer set search_path = public as $$
declare d0 date := current_date - greatest(1, least(coalesce(p_days, 30), 365));
begin
  if not public.is_admin() then raise exception 'Non autorizzato'; end if;
  return query
    select s.step, coalesce((select sum(f.n) from public.funnel_events f where f.step = s.step and f.day >= d0), 0)::bigint
      from (values ('apre'),('email'),('password'),('invio')) as s(step)
    union all select 'iscritti', (select count(*) from public.profiles p where p.created_at >= d0)
    union all select 'verificati', (select count(*) from public.profiles p join auth.users u on u.id = p.id
                                     where p.created_at >= d0 and u.email_confirmed_at is not null)
    union all select 'primo_pin', (select count(*) from public.profiles p where p.created_at >= d0
                                    and exists (select 1 from public.contents c where c.owner_id = p.id))
    union all select 'primo_sblocco', (select count(*) from public.profiles p where p.created_at >= d0
                                        and exists (select 1 from public.unlocks x where x.user_id = p.id));
end $$;
revoke all on function public.admin_funnel(integer) from public, anon;
grant execute on function public.admin_funnel(integer) to authenticated;
