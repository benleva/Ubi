-- Percorsi gastronomici dei creator: una serie ordinata di pin pubblici del creator (es. «5 posti dove mangiare a Trieste»). Rieseguibile.
create table if not exists public.routes (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  slug text not null unique check (slug ~ '^[a-z0-9-]{3,50}$'),
  title text not null check (char_length(title) between 3 and 80),
  intro text check (intro is null or char_length(intro) <= 500),
  city text check (city is null or char_length(city) <= 60),
  published boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists public.route_stops (
  route_id uuid not null references public.routes(id) on delete cascade,
  content_id uuid not null references public.contents(id) on delete cascade,
  position int not null check (position between 1 and 30),
  note text check (note is null or char_length(note) <= 200),
  primary key (route_id, content_id)
);
create index if not exists routes_owner on public.routes(owner_id);
alter table public.routes enable row level security;
alter table public.route_stops enable row level security;

drop policy if exists "percorsi: i miei" on public.routes;
create policy "percorsi: i miei" on public.routes for all to authenticated
  using (owner_id = auth.uid())
  with check (owner_id = auth.uid() and exists (select 1 from public.creators c where c.user_id = auth.uid() and c.status = 'attivo'));
drop policy if exists "tappe: le mie" on public.route_stops;
create policy "tappe: le mie" on public.route_stops for all to authenticated
  using (exists (select 1 from public.routes r where r.id = route_id and r.owner_id = auth.uid()))
  with check (exists (select 1 from public.routes r where r.id = route_id and r.owner_id = auth.uid())
              and exists (select 1 from public.contents c where c.id = content_id and c.owner_id = auth.uid() and c.visibility = 'public' and not c.is_dating));

-- Pagina pubblica del percorso: solo se pubblicato e se lo spazio del creator è attivo (il proprietario vede anche la bozza)
create or replace function public.route_get(p_slug text) returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare r public.routes; cr public.creators;
begin
  select * into r from public.routes where slug = lower(p_slug);
  if not found then return null; end if;
  select * into cr from public.creators where user_id = r.owner_id and status = 'attivo';
  if cr.id is null then return null; end if;
  if not r.published and r.owner_id is distinct from auth.uid() then return null; end if;
  return jsonb_build_object('id', r.id, 'slug', r.slug, 'title', r.title, 'intro', r.intro, 'city', r.city, 'published', r.published,
    'is_owner', r.owner_id = auth.uid(),
    'creator', jsonb_build_object('nickname', cr.nickname, 'slug', cr.slug, 'photo_url', cr.photo_url),
    'stops', coalesce((select jsonb_agg(jsonb_build_object('slug', c.share_slug, 'title', c.title, 'media_type', c.media_type,
          'lat', c.lat, 'lng', c.lng, 'note', s.note, 'pos', s.position) order by s.position)
        from public.route_stops s join public.contents c on c.id = s.content_id
        where s.route_id = r.id and c.visibility = 'public' and not c.is_dating), '[]'::jsonb));
end $$;
revoke all on function public.route_get(text) from public;
grant execute on function public.route_get(text) to anon, authenticated;

-- Percorsi pubblicati di un creator (per la sua pagina)
create or replace function public.creator_routes_public(p_slug text)
returns table (slug text, title text, city text, stops bigint)
language sql stable security definer set search_path = public as $$
  select r.slug, r.title, r.city, (select count(*) from public.route_stops s where s.route_id = r.id)
  from public.routes r join public.creators c on c.user_id = r.owner_id and c.status = 'attivo'
  where c.slug = lower(p_slug) and r.published order by r.created_at desc limit 30
$$;
revoke all on function public.creator_routes_public(text) from public;
grant execute on function public.creator_routes_public(text) to anon, authenticated;

-- Le condivisioni di un percorso si attribuiscono al creator
create or replace function public.track_share(p_kind text, p_channel text, p_ref text) returns void
language plpgsql security definer set search_path = public as $$
declare o uuid; b uuid; r text := coalesce(p_ref, 'o:'); s text;
begin
  if p_kind not in ('tap','open') or p_channel not in ('wa','fb','tt','tg','ig','more') then return; end if;
  if r !~ '^(c|k|r|o):[A-Za-z0-9_-]{0,50}$' then r := 'o:'; end if;
  s := substr(r, 3);
  if r like 'c:%' then
    select owner_id, business_id into o, b from public.contents where share_slug = s;
    if o is null then r := 'o:'; end if;
  elsif r like 'k:%' then
    select user_id into o from public.creators where slug = s and status = 'attivo';
    if o is null then r := 'o:'; end if;
  elsif r like 'r:%' then
    select owner_id into o from public.routes where slug = s and published;
    if o is null then r := 'o:'; end if;
  else r := 'o:'; end if;
  insert into public.share_events(day, kind, channel, ref, owner_id, business_id, n) values (current_date, p_kind, p_channel, r, o, b, 1)
  on conflict (day, kind, channel, ref) do update set n = public.share_events.n + 1;
end $$;
notify pgrst, 'reload schema';
