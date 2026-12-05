-- Condivisioni: quante volte si tocca un pulsante di condivisione e quante persone aprono il link da ciascun canale.
-- Solo conteggi per giorno; attribuiti al creator (o al negozio) proprietario del pin. Rieseguibile.
create table if not exists public.share_events (
  day date not null default current_date,
  kind text not null check (kind in ('tap','open')),
  channel text not null check (channel in ('wa','fb','tt','tg','ig','more')),
  ref text not null,                 -- 'c:<slug pin>', 'k:<slug creator>' oppure 'o:' (altro)
  owner_id uuid,                     -- creator/autore a cui si attribuisce
  business_id uuid,
  n integer not null default 0,
  primary key (day, kind, channel, ref)
);
alter table public.share_events enable row level security;   -- nessuna policy: si legge solo tramite funzioni
create index if not exists share_events_owner on public.share_events(owner_id, day);
create index if not exists share_events_biz on public.share_events(business_id, day);

create or replace function public.track_share(p_kind text, p_channel text, p_ref text) returns void
language plpgsql security definer set search_path = public as $$
declare o uuid; b uuid; r text := coalesce(p_ref, 'o:'); s text;
begin
  if p_kind not in ('tap','open') or p_channel not in ('wa','fb','tt','tg','ig','more') then return; end if;
  if r !~ '^(c|k|o):[A-Za-z0-9_-]{0,40}$' then r := 'o:'; end if;
  s := substr(r, 3);
  if r like 'c:%' then
    select owner_id, business_id into o, b from public.contents where share_slug = s;
    if o is null then r := 'o:'; end if;
  elsif r like 'k:%' then
    select user_id into o from public.creators where slug = s and status = 'attivo';
    if o is null then r := 'o:'; end if;
  else r := 'o:'; end if;
  insert into public.share_events(day, kind, channel, ref, owner_id, business_id, n) values (current_date, p_kind, p_channel, r, o, b, 1)
  on conflict (day, kind, channel, ref) do update set n = public.share_events.n + 1;
end $$;
revoke all on function public.track_share(text, text, text) from public;
grant execute on function public.track_share(text, text, text) to anon, authenticated;

-- Per il creator: i suoi pin e la sua pagina, per canale (30 giorni e totale)
create or replace function public.creator_shares() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare me uuid := auth.uid();
begin
  if not exists (select 1 from public.creators where user_id = me and status = 'attivo') then raise exception 'Il tuo spazio creator non è attivo'; end if;
  return coalesce((select jsonb_agg(to_jsonb(q)) from (
    select channel,
      coalesce(sum(n) filter (where kind = 'tap' and day > current_date - 30), 0) as tap30,
      coalesce(sum(n) filter (where kind = 'open' and day > current_date - 30), 0) as open30,
      coalesce(sum(n) filter (where kind = 'tap'), 0) as tap, coalesce(sum(n) filter (where kind = 'open'), 0) as open
    from public.share_events where owner_id = me group by channel) q), '[]'::jsonb);
end $$;
revoke all on function public.creator_shares() from public, anon;
grant execute on function public.creator_shares() to authenticated;

-- Per il negozio (Cassa)
create or replace function public.cashier_shares(p_token text, p_pin text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare b public.businesses; e text;
begin
  e := public.cashier_auth(p_token, p_pin);
  if e <> 'ok' then return jsonb_build_object('status', 'error', 'message', e); end if;
  select * into b from public.businesses where cashier_token = upper(p_token);
  return jsonb_build_object('status', 'ok', 'channels', coalesce((select jsonb_agg(to_jsonb(q)) from (
    select channel,
      coalesce(sum(n) filter (where kind = 'tap' and day > current_date - 30), 0) as tap30,
      coalesce(sum(n) filter (where kind = 'open' and day > current_date - 30), 0) as open30,
      coalesce(sum(n) filter (where kind = 'tap'), 0) as tap, coalesce(sum(n) filter (where kind = 'open'), 0) as open
    from public.share_events where business_id = b.id group by channel) q), '[]'::jsonb));
end $$;
revoke all on function public.cashier_shares(text, text) from public;
grant execute on function public.cashier_shares(text, text) to anon, authenticated;

-- Per l'amministrazione: macro (canali, giorni) e dettaglio per creator/autore
create or replace function public.admin_share_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Non autorizzato'; end if;
  return jsonb_build_object(
    'channels', coalesce((select jsonb_agg(to_jsonb(q)) from (
      select channel,
        coalesce(sum(n) filter (where kind = 'tap' and day > current_date - 30), 0) as tap30,
        coalesce(sum(n) filter (where kind = 'open' and day > current_date - 30), 0) as open30,
        coalesce(sum(n) filter (where kind = 'tap'), 0) as tap, coalesce(sum(n) filter (where kind = 'open'), 0) as open
      from public.share_events group by channel) q), '[]'::jsonb),
    'days', (select jsonb_agg(jsonb_build_object('d', d.d,
        'tap', (select coalesce(sum(n), 0) from public.share_events x where x.day = d.d and x.kind = 'tap'),
        'open', (select coalesce(sum(n), 0) from public.share_events x where x.day = d.d and x.kind = 'open')) order by d.d)
      from (select generate_series(current_date - 29, current_date, interval '1 day')::date as d) d),
    'authors', coalesce((select jsonb_agg(to_jsonb(q) order by q.open desc, q.tap desc) from (
        select coalesce(cr.nickname, nullif(trim(p.display_name), ''), 'Utente') as name, (cr.id is not null) as creator,
          coalesce(sum(x.n) filter (where x.kind = 'tap'), 0) as tap, coalesce(sum(x.n) filter (where x.kind = 'open'), 0) as open,
          (select y.channel from public.share_events y where y.owner_id = x.owner_id and y.kind = 'open' group by y.channel order by sum(y.n) desc limit 1) as best
        from public.share_events x left join public.creators cr on cr.user_id = x.owner_id left join public.profiles p on p.id = x.owner_id
        where x.owner_id is not null group by x.owner_id, cr.id, cr.nickname, p.display_name limit 100) q), '[]'::jsonb));
end $$;
revoke all on function public.admin_share_stats() from public, anon;
grant execute on function public.admin_share_stats() to authenticated;
notify pgrst, 'reload schema';
