-- Link tracciati (fonti): ogni creator, scuola, locale o campagna ha un codice (es. ubipin.it/?s=anna-viaggi).
-- Si contano: aperture del link (solo conteggi anonimi, nessun cookie, nessun IP) e iscrizioni per fonte.
-- Le tabelle non hanno accesso diretto: si passa solo dalle funzioni qui sotto; le liste le vede solo l'amministratore.

alter table public.profiles add column if not exists signup_source text;
alter table public.profiles add column if not exists signup_source_at timestamptz;

create table if not exists public.ref_sources (
  code text primary key check (code ~ '^[a-z0-9-]{3,40}$'),
  label text not null,
  kind text not null default 'altro' check (kind in ('creator','scuola','locale','campagna','consulente','altro')),
  note text,
  cost_eur numeric(10,2) not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);
create table if not exists public.ref_clicks (
  code text not null references public.ref_sources(code) on delete cascade,
  day date not null default current_date,
  n integer not null default 0,
  primary key (code, day)
);
alter table public.ref_sources enable row level security;
alter table public.ref_clicks enable row level security;
revoke all on public.ref_sources from anon, authenticated;
revoke all on public.ref_clicks from anon, authenticated;

-- Conta un'apertura del link (anonima: solo codice e giorno).
create or replace function public.ref_click(p_code text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_code is null or p_code !~ '^[a-z0-9-]{3,40}$' then return; end if;
  if not exists (select 1 from public.ref_sources where code = p_code and active) then return; end if;
  insert into public.ref_clicks (code, day, n) values (p_code, current_date, 1)
    on conflict (code, day) do update set n = public.ref_clicks.n + 1;
end $$;
revoke all on function public.ref_click(text) from public;
grant execute on function public.ref_click(text) to anon, authenticated;

-- Collega l'iscritto alla fonte, una sola volta e solo entro 7 giorni dall'iscrizione.
create or replace function public.ref_claim(p_code text) returns boolean
language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); done boolean := false;
begin
  if uid is null or p_code is null or p_code !~ '^[a-z0-9-]{3,40}$' then return false; end if;
  update public.profiles p set signup_source = p_code, signup_source_at = now()
   where p.id = uid and p.signup_source is null
     and exists (select 1 from public.ref_sources s where s.code = p_code and s.active)
     and exists (select 1 from auth.users u where u.id = uid and u.created_at > now() - interval '7 days');
  done := found;
  return done;
end $$;
revoke all on function public.ref_claim(text) from public, anon;
grant execute on function public.ref_claim(text) to authenticated;

-- Elenco per l'amministratore: aperture, iscritti, email verificata, attivi entro 14 giorni.
create or replace function public.admin_ref_list()
returns table (code text, label text, kind text, note text, cost_eur numeric, active boolean, created_at timestamptz,
               clicks bigint, iscritti bigint, verificati bigint, attivi14 bigint)
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Non autorizzato'; end if;
  return query
    select s.code, s.label, s.kind, s.note, s.cost_eur, s.active, s.created_at,
           coalesce((select sum(k.n) from public.ref_clicks k where k.code = s.code), 0)::bigint,
           (select count(*) from public.profiles p where p.signup_source = s.code),
           (select count(*) from public.profiles p join auth.users u on u.id = p.id
             where p.signup_source = s.code and u.email_confirmed_at is not null),
           (select count(*) from public.profiles p
             where p.signup_source = s.code and (
               exists (select 1 from public.contents c where c.owner_id = p.id and c.created_at < p.created_at + interval '14 days')
               or exists (select 1 from public.unlocks x where x.user_id = p.id and x.unlocked_at < p.created_at + interval '14 days')))
      from public.ref_sources s order by s.created_at desc;
end $$;
revoke all on function public.admin_ref_list() from public, anon;
grant execute on function public.admin_ref_list() to authenticated;

create or replace function public.admin_ref_save(p_code text, p_label text, p_kind text, p_note text, p_cost numeric, p_active boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Non autorizzato'; end if;
  insert into public.ref_sources (code, label, kind, note, cost_eur, active)
    values (lower(trim(p_code)), trim(p_label), p_kind, nullif(trim(p_note), ''), coalesce(p_cost, 0), coalesce(p_active, true))
    on conflict (code) do update set label = excluded.label, kind = excluded.kind, note = excluded.note,
      cost_eur = excluded.cost_eur, active = excluded.active;
end $$;
revoke all on function public.admin_ref_save(text, text, text, text, numeric, boolean) from public, anon;
grant execute on function public.admin_ref_save(text, text, text, text, numeric, boolean) to authenticated;
