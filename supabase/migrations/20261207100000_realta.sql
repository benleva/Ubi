-- UBI — "Realtà": tipo (negozio, museo, fiera, evento, comune, altro) e due livelli (organizzatore → stand/sale).
-- Il Cruscotto dell'organizzatore somma le sue sotto-realtà. Solo conteggi. Rieseguibile.
alter table public.businesses add column if not exists kind text not null default 'negozio';
alter table public.businesses add column if not exists parent_id uuid references public.businesses(id) on delete set null;
do $$ begin
  alter table public.businesses add constraint businesses_kind_check check (kind in ('negozio','museo','fiera','evento','comune','altro'));
exception when duplicate_object then null; end $$;

create or replace function public.admin_business_meta(p_id uuid, p_kind text, p_parent uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Solo amministratore.'; end if;
  if p_parent = p_id then raise exception 'Una realtà non può essere sotto se stessa.'; end if;
  if p_parent is not null and exists (select 1 from public.businesses where id = p_parent and parent_id is not null) then
    raise exception 'Il livello superiore deve essere un organizzatore (non può essere a sua volta dentro un altro).'; end if;
  update public.businesses set kind = p_kind, parent_id = p_parent where id = p_id;
end $$;
revoke all on function public.admin_business_meta(uuid, text, uuid) from public, anon;
grant execute on function public.admin_business_meta(uuid, text, uuid) to authenticated;

create or replace function public.admin_business_kinds()
returns setof jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Solo amministratore.'; end if;
  return query select jsonb_build_object('id', id, 'kind', kind, 'parent_id', parent_id) from public.businesses;
end $$;
revoke all on function public.admin_business_kinds() from public, anon;
grant execute on function public.admin_business_kinds() to authenticated;

-- Tipo e sotto-realtà, per il Cruscotto (serve il token e il PIN della Cassa)
create or replace function public.cashier_kind(p_token text, p_pin text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare b public.businesses; e text;
begin
  e := public.cashier_auth(p_token, p_pin);
  if e <> 'ok' then return jsonb_build_object('status', 'error', 'message', e); end if;
  select * into b from public.businesses where cashier_token = upper(p_token);
  return jsonb_build_object('status', 'ok', 'kind', b.kind, 'is_org', exists (select 1 from public.businesses x where x.parent_id = b.id),
    'subs', coalesce((select jsonb_agg(jsonb_build_object('name', x.name, 'kind', x.kind,
        'sblocchi', (select count(*) from public.unlocks u join public.contents c on c.id = u.content_id where c.business_id = x.id and u.unlocked_at >= current_date - 29),
        'aperture', (select coalesce(sum(v.n), 0) from public.pin_visits v join public.contents c on c.share_slug = v.slug where c.business_id = x.id and v.day >= current_date - 29),
        'ritirati', (select count(*) from public.gifts g join public.campaigns k on k.id = g.campaign_id where k.business_id = x.id and g.redeemed_at is not null))
      order by x.name) from public.businesses x where x.parent_id = b.id), '[]'::jsonb));
end $$;
revoke all on function public.cashier_kind(text, text) from public;
grant execute on function public.cashier_kind(text, text) to anon, authenticated;

-- Andamento 30 giorni: ora somma anche le sotto-realtà
create or replace function public.cashier_series(p_token text, p_pin text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare b public.businesses; e text; r jsonb;
begin
  e := public.cashier_auth(p_token, p_pin);
  if e <> 'ok' then return jsonb_build_object('status', 'error', 'message', e); end if;
  select * into b from public.businesses where cashier_token = upper(p_token);
  with tree as (select id from public.businesses where id = b.id or parent_id = b.id),
  days as (select generate_series(current_date - 29, current_date, interval '1 day')::date as d),
  g as (select x.* from public.gifts x join public.campaigns c on c.id = x.campaign_id where c.business_id in (select id from tree)),
  pins as (select id, share_slug from public.contents where business_id in (select id from tree))
  select jsonb_build_object('status', 'ok',
    'days', (select jsonb_agg(jsonb_build_object('d', d.d,
        'attivati', (select count(*) from g where g.claimed_at::date = d.d),
        'sbloccati', (select count(*) from g where g.unlocked_at::date = d.d),
        'ritirati', (select count(*) from g where g.redeemed_at::date = d.d),
        'pin_sblocchi', (select count(*) from public.unlocks u join pins p on p.id = u.content_id where u.unlocked_at::date = d.d),
        'aperture', (select coalesce(sum(v.n), 0) from public.pin_visits v join pins p on p.share_slug = v.slug where v.day = d.d),
        'iscritti', (select count(*) from public.profiles q join pins p on p.share_slug = q.signup_slug where q.created_at::date = d.d),
        'nfc', (select count(*) from public.nfc_taps t join public.nfc_tags n on n.code = t.code where n.business_id in (select id from tree) and t.at::date = d.d)
      ) order by d.d) from days d),
    'campaigns', coalesce((select jsonb_agg(jsonb_build_object('title', c.title, 'kind', c.kind,
        'totale', (select count(*) from public.gifts x where x.campaign_id = c.id),
        'attivati', (select count(*) from public.gifts x where x.campaign_id = c.id and x.claimed_at is not null),
        'sbloccati', (select count(*) from public.gifts x where x.campaign_id = c.id and x.unlocked_at is not null),
        'ritirati', (select count(*) from public.gifts x where x.campaign_id = c.id and x.redeemed_at is not null)) order by c.created_at)
      from public.campaigns c where c.business_id in (select id from tree)), '[]'::jsonb)) into r;
  return r;
end $$;
revoke all on function public.cashier_series(text, text) from public;
grant execute on function public.cashier_series(text, text) to anon, authenticated;

-- Cruscotto generale per l'amministrazione: una riga per realtà, ultimi 30 giorni
create or replace function public.admin_realta_overview()
returns setof jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Solo amministratore.'; end if;
  return query select jsonb_build_object('id', b.id, 'name', b.name, 'kind', b.kind, 'parent_id', b.parent_id, 'enabled', b.enabled,
    'pins', (select count(*) from public.contents c where c.business_id = b.id),
    'sblocchi', (select count(*) from public.unlocks u join public.contents c on c.id = u.content_id where c.business_id = b.id and u.unlocked_at >= current_date - 29),
    'aperture', (select coalesce(sum(v.n), 0) from public.pin_visits v join public.contents c on c.share_slug = v.slug where c.business_id = b.id and v.day >= current_date - 29),
    'iscritti', (select count(*) from public.profiles q join public.contents c on c.share_slug = q.signup_slug where c.business_id = b.id and q.created_at >= current_date - 29),
    'ritirati', (select count(*) from public.gifts g join public.campaigns k on k.id = g.campaign_id where k.business_id = b.id and g.redeemed_at >= current_date - 29))
  from public.businesses b order by b.created_at;
end $$;
revoke all on function public.admin_realta_overview() from public, anon;
grant execute on function public.admin_realta_overview() to authenticated;
notify pgrst, 'reload schema';
