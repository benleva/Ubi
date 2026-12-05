-- Creator: follower dichiarati sui social (facoltativi), pubblici solo se il creator lo vuole; «verificati» li spunta l'amministrazione. Rieseguibile.
alter table public.creators add column if not exists followers jsonb not null default '{}'::jsonb;
alter table public.creators add column if not exists followers_public boolean not null default false;
alter table public.creators add column if not exists followers_verified boolean not null default false;
alter table public.creators add column if not exists followers_at timestamptz;

drop policy if exists "creator: invio la mia candidatura" on public.creators;
create policy "creator: invio la mia candidatura" on public.creators for insert to authenticated
  with check (user_id = auth.uid() and status = 'nuova' and notes is null and slug is null and activated_at is null and photo_url is null
              and city_request is null and followers_verified = false);

-- Il creator aggiorna i suoi numeri (solo chiavi note, interi 0..1 miliardo); se cambiano, la verifica decade
create or replace function public.creator_followers_set(p_followers jsonb, p_public boolean) returns void
language plpgsql security definer set search_path = public as $$
declare k text; v jsonb; clean jsonb := '{}'::jsonb; old jsonb;
begin
  if auth.uid() is null then raise exception 'Accedi'; end if;
  if jsonb_typeof(p_followers) is distinct from 'object' then raise exception 'Dati non validi'; end if;
  for k, v in select * from jsonb_each(p_followers) loop
    if k not in ('instagram','tiktok','youtube','facebook') then raise exception 'Social non valido'; end if;
    if jsonb_typeof(v) <> 'number' or (v #>> '{}')::numeric < 0 or (v #>> '{}')::numeric > 1000000000 or (v #>> '{}')::numeric <> floor((v #>> '{}')::numeric)
      then raise exception 'Numero non valido'; end if;
    clean := clean || jsonb_build_object(k, v);
  end loop;
  select followers into old from public.creators where user_id = auth.uid();
  update public.creators set followers = clean, followers_public = coalesce(p_public, false), followers_at = now(),
         followers_verified = case when old = clean then followers_verified else false end
   where user_id = auth.uid();
  if not found then raise exception 'Non hai una candidatura creator'; end if;
end $$;
revoke all on function public.creator_followers_set(jsonb, boolean) from public, anon;
grant execute on function public.creator_followers_set(jsonb, boolean) to authenticated;

drop function if exists public.creator_public(text);
create or replace function public.creator_public(p_slug text)
returns table (user_id uuid, nickname text, kind text, city text, website text, socials jsonb, bio text, photo_url text, slug text,
               followers jsonb, followers_verified boolean, followers_at timestamptz)
language sql stable security definer set search_path = public as $$
  select c.user_id, c.nickname, c.kind, c.city, c.website, c.socials, c.bio, c.photo_url, c.slug,
         case when c.followers_public then c.followers else null end, c.followers_verified, c.followers_at
  from public.creators c where c.slug = lower(p_slug) and c.status = 'attivo' limit 1;
$$;
grant execute on function public.creator_public(text) to anon, authenticated;
notify pgrst, 'reload schema';
