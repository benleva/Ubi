-- Ubi Sport: i trainer sono "artisti" di tipo trainer; i percorsi sono mostre con stazioni.
-- Ogni percorso può avere un link allo shop del trainer (dalla stazione 6 compare l'avviso di acquisto). Rieseguibile.
alter table public.artists drop constraint if exists artists_kind_check;
alter table public.artists add constraint artists_kind_check check (kind in ('pittore', 'scultore', 'fotografo', 'illustratore', 'artista', 'trainer'));
alter table public.exhibitions add column if not exists shop_url text;
alter table public.exhibitions drop constraint if exists exhibitions_shop_url_check;
alter table public.exhibitions add constraint exhibitions_shop_url_check check (shop_url is null or shop_url ~ '^https://');

create or replace function public.art_info(p_slug text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare c public.contents; e public.exhibitions; a public.artists; full_ok boolean; prev boolean; n int; nx jsonb;
begin
  select * into c from public.contents where share_slug = p_slug;
  if not found or c.exhibition_id is null then return null; end if;
  select * into e from public.exhibitions where id = c.exhibition_id;
  select * into a from public.artists where id = e.artist_id;
  prev := public.is_artist_of(a.id);
  if not (public.can_access(c) or prev) then return null; end if;
  full_ok := prev or c.owner_id = auth.uid() or exists (select 1 from public.unlocks u where u.content_id = c.id and u.user_id = auth.uid());
  select count(*) into n from public.contents x where x.exhibition_id = e.id;
  select jsonb_build_object('slug', x.share_slug, 'title', x.title, 'step', x.exhibition_step, 'lat', x.lat, 'lng', x.lng) into nx
    from public.contents x where x.exhibition_id = e.id and x.exhibition_step > c.exhibition_step
     and (public.can_access(x) or prev) order by x.exhibition_step limit 1;
  return jsonb_build_object(
    'exhibition', jsonb_build_object('id', e.id, 'title', e.title, 'place_name', e.place_name, 'shop_url', e.shop_url),
    'step', c.exhibition_step, 'steps', n, 'next', nx, 'can_preview', prev, 'full', full_ok,
    'artist', jsonb_build_object('id', a.id, 'slug', a.slug, 'name', a.name, 'kind', a.kind, 'photo_url', a.photo_url,
                                 'socials', a.socials, 'shop_url', a.shop_url, 'active', a.active),
    'art', case when full_ok then coalesce(c.art, '{}'::jsonb)
                else jsonb_strip_nulls(jsonb_build_object('year', c.art->>'year', 'technique', c.art->>'technique', 'size', c.art->>'size')) end);
end $$;
grant execute on function public.art_info(text) to anon, authenticated;

-- La pagina del percorso deve sapere se l'autore è un trainer
create or replace function public.exhibition_view(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare e public.exhibitions; a public.artists; mine boolean;
begin
  select * into e from public.exhibitions where id = p_id;
  if not found then return null; end if;
  select * into a from public.artists where id = e.artist_id;
  mine := public.is_artist_of(a.id) or coalesce(e.owner_id = auth.uid(), false);
  if not ((e.published and a.active) or mine) then return null; end if;
  return jsonb_build_object('exhibition', to_jsonb(e), 'mine', mine,
    'artist', jsonb_build_object('id', a.id, 'kind', a.kind, 'slug', a.slug, 'name', a.name, 'photo_url', a.photo_url, 'socials', a.socials, 'shop_url', a.shop_url),
    'stops', coalesce((select jsonb_agg(jsonb_build_object('slug', c.share_slug, 'title', c.title, 'step', c.exhibition_step, 'lat', c.lat, 'lng', c.lng,
         'ready', c.media_path is not null, 'visibility', c.visibility,
         'unlocked', exists (select 1 from public.unlocks u where u.content_id = c.id and u.user_id = auth.uid())) order by c.exhibition_step)
       from public.contents c where c.exhibition_id = e.id and (public.can_access(c) or mine)), '[]'::jsonb));
end $$;
grant execute on function public.exhibition_view(uuid) to anon, authenticated;
