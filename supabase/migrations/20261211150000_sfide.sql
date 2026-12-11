-- Ubi Sfide: una persona lancia una sfida (a voti o a tempo), gli altri rispondono con foto/video, si vota, c'è una classifica.
-- Durata scelta da chi lancia: da 7 a 60 giorni, mai accorciata, allungabile una sola volta (+7 giorni) nelle ultime 24 ore.
-- Lo sponsor (premio, nome, link) è facoltativo e compare solo dopo l'approvazione dell'amministratore.
-- Tutto passa dalle funzioni: le tabelle non hanno policy, quindi non si legge né si scrive in altro modo.
create table if not exists public.challenges (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references auth.users(id) on delete cascade,
  kind text not null check (kind in ('voti','tempo')),
  title text not null check (char_length(title) between 3 and 120),
  body text check (body is null or char_length(body) <= 3000),
  media_url text check (media_url is null or media_url ~* '^https://'),
  media_type text check (media_type is null or media_type in ('image','video','link')),
  ends_at timestamptz not null,
  extended boolean not null default false,
  sponsor jsonb,
  sponsor_ok boolean not null default false,
  status text not null default 'aperta' check (status in ('aperta','rimossa')),
  created_at timestamptz not null default now()
);
create table if not exists public.challenge_entries (
  id uuid primary key default gen_random_uuid(),
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  media_url text not null check (media_url ~* '^https://'),
  media_type text not null check (media_type in ('image','video','link')),
  caption text check (caption is null or char_length(caption) <= 500),
  time_ms integer check (time_ms is null or (time_ms > 0 and time_ms < 360000000)),
  removed boolean not null default false,
  created_at timestamptz not null default now(),
  unique (challenge_id, user_id)
);
create table if not exists public.challenge_votes (
  challenge_id uuid not null references public.challenges(id) on delete cascade,
  entry_id uuid not null references public.challenge_entries(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (challenge_id, user_id)
);
alter table public.challenges enable row level security;
alter table public.challenge_entries enable row level security;
alter table public.challenge_votes enable row level security;
revoke all on public.challenges, public.challenge_entries, public.challenge_votes from anon, authenticated;

-- Cartella pubblica delle foto e dei video delle sfide (ognuno carica solo nella propria cartella, massimo 25 MB)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sfide', 'sfide', true, 26214400, array['image/jpeg','image/png','image/webp','video/mp4','video/quicktime','video/webm'])
on conflict (id) do nothing;
drop policy if exists "sfide: carico nella mia cartella" on storage.objects;
create policy "sfide: carico nella mia cartella" on storage.objects for insert to authenticated
  with check (bucket_id = 'sfide' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "sfide: cancello i miei file" on storage.objects;
create policy "sfide: cancello i miei file" on storage.objects for delete to authenticated
  using (bucket_id = 'sfide' and (storage.foldername(name))[1] = auth.uid()::text);

create or replace function public.challenge_create(p_kind text, p_title text, p_body text, p_media_url text, p_media_type text, p_days int, p_sponsor jsonb)
returns uuid language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); nid uuid; spons jsonb;
begin
  if uid is null then raise exception 'Accedi per lanciare una sfida'; end if;
  if exists (select 1 from public.profiles where id = uid and banned_at is not null) then raise exception 'Account bloccato'; end if;
  if p_kind not in ('voti','tempo') then raise exception 'Tipo di sfida non valido'; end if;
  if p_days is null or p_days < 7 or p_days > 60 then raise exception 'La durata va da 7 a 60 giorni'; end if;
  if (select count(*) from public.challenges where owner_id = uid and status = 'aperta' and ends_at > now()) >= 3 then raise exception 'Puoi avere al massimo 3 sfide aperte'; end if;
  spons := case when p_sponsor is not null and coalesce(btrim(p_sponsor->>'prize'), '') <> '' then jsonb_build_object(
      'prize', left(btrim(p_sponsor->>'prize'), 200), 'name', left(coalesce(btrim(p_sponsor->>'name'), ''), 100),
      'link', case when (p_sponsor->>'link') ~* '^https://' then left(p_sponsor->>'link', 300) else null end) else null end;
  insert into public.challenges (owner_id, kind, title, body, media_url, media_type, ends_at, sponsor)
  values (uid, p_kind, btrim(p_title), nullif(btrim(coalesce(p_body, '')), ''), p_media_url, case when p_media_url is null then null else p_media_type end, now() + make_interval(days => p_days), spons)
  returning id into nid;
  return nid;
end $$;

create or replace function public.challenge_list()
returns jsonb language sql stable security definer set search_path = public as $$
  select coalesce(jsonb_agg(x order by (x->>'closed')::boolean, x->>'ends_at'), '[]'::jsonb) from (
    select jsonb_build_object('id', c.id, 'kind', c.kind, 'title', c.title, 'media_url', c.media_url, 'media_type', c.media_type, 'ends_at', c.ends_at,
      'closed', c.ends_at <= now(), 'owner', coalesce(p.display_name, 'Ubi'), 'owner_id', c.owner_id,
      'entries', (select count(*) from public.challenge_entries e where e.challenge_id = c.id and not e.removed),
      'prize', case when c.sponsor_ok then c.sponsor->>'prize' else null end) as x
    from public.challenges c left join public.profiles p on p.id = c.owner_id
    where c.status = 'aperta' and c.ends_at > now() - interval '30 days' order by c.ends_at desc limit 100) t
$$;

create or replace function public.challenge_view(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare c public.challenges; adm boolean := coalesce(public.is_admin(), false); uid uuid := auth.uid(); res jsonb; closed boolean;
begin
  select * into c from public.challenges where id = p_id;
  if not found or (c.status <> 'aperta' and not adm) then return null; end if;
  closed := c.ends_at <= now();
  select jsonb_build_object(
    'id', c.id, 'kind', c.kind, 'title', c.title, 'body', c.body, 'media_url', c.media_url, 'media_type', c.media_type,
    'ends_at', c.ends_at, 'closed', closed, 'extended', c.extended, 'status', c.status,
    'owner', coalesce((select display_name from public.profiles where id = c.owner_id), 'Ubi'), 'owner_id', c.owner_id,
    'is_owner', uid is not null and c.owner_id = uid, 'is_admin', adm,
    'sponsor', case when c.sponsor_ok or adm or (uid is not null and c.owner_id = uid) then c.sponsor else null end, 'sponsor_ok', c.sponsor_ok,
    'my_vote', (select entry_id from public.challenge_votes v where v.challenge_id = c.id and v.user_id = uid),
    'entries', coalesce((select jsonb_agg(jsonb_build_object('id', e.id, 'user_id', e.user_id, 'name', coalesce(p.display_name, 'Ubi'), 'media_url', e.media_url, 'media_type', e.media_type,
        'caption', e.caption, 'time_ms', e.time_ms, 'created_at', e.created_at, 'votes', e.nv, 'mine', uid is not null and e.user_id = uid)
        order by case when c.kind = 'tempo' then e.time_ms end asc nulls last, e.nv desc, e.created_at asc)
      from (select e0.*, (select count(*) from public.challenge_votes v where v.entry_id = e0.id) as nv from public.challenge_entries e0 where e0.challenge_id = c.id and not e0.removed) e
      left join public.profiles p on p.id = e.user_id), '[]'::jsonb)
  ) into res;
  return res;
end $$;

create or replace function public.challenge_enter(p_id uuid, p_media_url text, p_media_type text, p_caption text, p_time_ms int)
returns uuid language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); c public.challenges; nid uuid;
begin
  if uid is null then raise exception 'Accedi per partecipare'; end if;
  if exists (select 1 from public.profiles where id = uid and banned_at is not null) then raise exception 'Account bloccato'; end if;
  select * into c from public.challenges where id = p_id and status = 'aperta';
  if not found then raise exception 'Sfida non trovata'; end if;
  if c.ends_at <= now() then raise exception 'La sfida è finita'; end if;
  if c.owner_id = uid then raise exception 'Chi lancia la sfida non partecipa'; end if;
  if exists (select 1 from public.challenge_entries where challenge_id = p_id and user_id = uid and not removed) then raise exception 'Hai già risposto a questa sfida'; end if;
  if c.kind = 'tempo' and (p_time_ms is null or p_time_ms <= 0) then raise exception 'Scrivi il tuo tempo'; end if;
  delete from public.challenge_entries where challenge_id = p_id and user_id = uid;
  insert into public.challenge_entries (challenge_id, user_id, media_url, media_type, caption, time_ms)
  values (p_id, uid, p_media_url, p_media_type, nullif(btrim(coalesce(p_caption, '')), ''), case when c.kind = 'tempo' then p_time_ms else null end) returning id into nid;
  return nid;
end $$;

create or replace function public.challenge_vote(p_entry uuid)
returns void language plpgsql security definer set search_path = public as $$
declare uid uuid := auth.uid(); e public.challenge_entries; c public.challenges;
begin
  if uid is null then raise exception 'Accedi per votare'; end if;
  if exists (select 1 from public.profiles where id = uid and banned_at is not null) then raise exception 'Account bloccato'; end if;
  select * into e from public.challenge_entries where id = p_entry and not removed;
  if not found then raise exception 'Risposta non trovata'; end if;
  select * into c from public.challenges where id = e.challenge_id and status = 'aperta';
  if not found or c.ends_at <= now() then raise exception 'La sfida è finita'; end if;
  if e.user_id = uid then raise exception 'Non puoi votare la tua risposta'; end if;
  insert into public.challenge_votes (challenge_id, entry_id, user_id) values (e.challenge_id, e.id, uid)
  on conflict (challenge_id, user_id) do update set entry_id = excluded.entry_id, created_at = now();
end $$;

create or replace function public.challenge_extend(p_id uuid)
returns timestamptz language plpgsql security definer set search_path = public as $$
declare c public.challenges; ne timestamptz;
begin
  select * into c from public.challenges where id = p_id and owner_id = auth.uid() and status = 'aperta';
  if not found then raise exception 'Sfida non trovata'; end if;
  if c.extended then raise exception 'Puoi allungare la sfida una sola volta'; end if;
  if c.ends_at <= now() then raise exception 'La sfida è già finita'; end if;
  if c.ends_at > now() + interval '24 hours' then raise exception 'Puoi allungarla solo nelle ultime 24 ore'; end if;
  update public.challenges set ends_at = ends_at + interval '7 days', extended = true where id = p_id returning ends_at into ne;
  return ne;
end $$;

create or replace function public.challenge_remove(p_id uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  update public.challenges set status = 'rimossa' where id = p_id and (owner_id = auth.uid() or public.is_admin());
  if not found then raise exception 'Non puoi togliere questa sfida'; end if;
end $$;

create or replace function public.challenge_entry_remove(p_entry uuid)
returns void language plpgsql security definer set search_path = public as $$
declare e public.challenge_entries; c public.challenges;
begin
  select * into e from public.challenge_entries where id = p_entry;
  if not found then raise exception 'Risposta non trovata'; end if;
  select * into c from public.challenges where id = e.challenge_id;
  if not (e.user_id = auth.uid() or c.owner_id = auth.uid() or public.is_admin()) then raise exception 'Non puoi togliere questa risposta'; end if;
  update public.challenge_entries set removed = true where id = p_entry;
  delete from public.challenge_votes where entry_id = p_entry;
end $$;

create or replace function public.challenge_sponsor_set(p_id uuid, p_ok boolean)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not coalesce(public.is_admin(), false) then raise exception 'Solo l''amministratore'; end if;
  update public.challenges set sponsor_ok = p_ok where id = p_id;
end $$;

create or replace function public.challenge_pending()
returns jsonb language plpgsql stable security definer set search_path = public as $$
begin
  if not coalesce(public.is_admin(), false) then return '[]'::jsonb; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('id', c.id, 'title', c.title, 'sponsor', c.sponsor, 'owner', coalesce(p.display_name, 'Ubi')) order by c.created_at desc)
    from public.challenges c left join public.profiles p on p.id = c.owner_id where c.sponsor is not null and not c.sponsor_ok and c.status = 'aperta' and c.ends_at > now()), '[]'::jsonb);
end $$;

revoke all on function public.challenge_create(text,text,text,text,text,int,jsonb), public.challenge_enter(uuid,text,text,text,int), public.challenge_vote(uuid), public.challenge_extend(uuid),
  public.challenge_remove(uuid), public.challenge_entry_remove(uuid), public.challenge_sponsor_set(uuid,boolean), public.challenge_pending() from public, anon;
grant execute on function public.challenge_create(text,text,text,text,text,int,jsonb), public.challenge_enter(uuid,text,text,text,int), public.challenge_vote(uuid), public.challenge_extend(uuid),
  public.challenge_remove(uuid), public.challenge_entry_remove(uuid), public.challenge_sponsor_set(uuid,boolean), public.challenge_pending() to authenticated;
grant execute on function public.challenge_list(), public.challenge_view(uuid) to anon, authenticated;
notify pgrst, 'reload schema';
