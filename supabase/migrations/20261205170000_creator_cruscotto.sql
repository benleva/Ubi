-- Creator: cruscotto (follower, visite alla pagina, iscritti arrivati, numeri per pin) e conteggio visite. Rieseguibile.
create table if not exists public.creator_visits (
  slug text not null, day date not null default current_date, n integer not null default 0, primary key (slug, day)
);
alter table public.creator_visits enable row level security;   -- nessuna policy: si legge solo tramite funzioni

create or replace function public.track_creator_visit(p_slug text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if p_slug is null or p_slug !~ '^[a-z0-9-]{2,40}$' then return; end if;
  if not exists (select 1 from public.creators c where c.slug = p_slug and c.status = 'attivo') then return; end if;
  insert into public.creator_visits (slug, day, n) values (p_slug, current_date, 1)
  on conflict (slug, day) do update set n = public.creator_visits.n + 1;
end $$;
revoke all on function public.track_creator_visit(text) from public;
grant execute on function public.track_creator_visit(text) to anon, authenticated;

-- L'origine di un nuovo iscritto può essere anche la pagina di un artista o di un creator
create or replace function public.set_signup_source(p_slug text) returns void
language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null or p_slug is null or p_slug !~ '^(artista:|creator:)?[A-Za-z0-9_-]{2,40}$' then return; end if;
  update public.profiles p set signup_slug = p_slug
   where p.id = auth.uid() and p.signup_slug is null
     and exists (select 1 from auth.users u where u.id = auth.uid() and u.created_at > now() - interval '2 days')
     and ( exists (select 1 from public.contents c where c.share_slug = p_slug)
        or (p_slug like 'artista:%' and exists (select 1 from public.artists a where a.slug = substr(p_slug, 9)))
        or (p_slug like 'creator:%' and exists (select 1 from public.creators c where c.slug = substr(p_slug, 9) and c.status = 'attivo')) );
end $$;

-- Numeri del creator che li chiede (solo i suoi)
create or replace function public.creator_stats() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare me uuid := auth.uid(); s text; r jsonb;
begin
  select slug into s from public.creators where user_id = me and status = 'attivo';
  if s is null then raise exception 'Il tuo spazio creator non è attivo'; end if;
  select jsonb_build_object(
    'followers', (select count(*) from public.follows f where f.followee = me),
    'visits_total', (select coalesce(sum(n), 0) from public.creator_visits where slug = s),
    'visits_30', (select coalesce(sum(n), 0) from public.creator_visits where slug = s and day > current_date - 30),
    'page_signups', (select count(*) from public.profiles where signup_slug = 'creator:' || s),
    'pins', coalesce((select jsonb_agg(x order by (x->>'aperture')::int desc, x->>'title') from (
        select jsonb_build_object('slug', c.share_slug, 'title', c.title,
          'aperture', (select coalesce(sum(v.n), 0) from public.pin_visits v where v.slug = c.share_slug),
          'sblocchi', (select count(*) from public.unlocks u where u.content_id = c.id and u.user_id <> c.owner_id),
          'iscritti', (select count(*) from public.profiles q where q.signup_slug = c.share_slug)) as x
        from public.contents c where c.owner_id = me and c.visibility = 'public' and not c.is_dating) t), '[]'::jsonb)
  ) into r;
  return r;
end $$;
revoke all on function public.creator_stats() from public, anon;
grant execute on function public.creator_stats() to authenticated;
notify pgrst, 'reload schema';
