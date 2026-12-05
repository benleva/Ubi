-- Creator: pagina pubblica (solo spazi attivati dall'amministrazione) e foto scelta dall'amministrazione. Rieseguibile.
-- Prima eseguire 20261205120000_creator.sql.
alter table public.creators add column if not exists photo_url text check (photo_url is null or photo_url ~ '^https://');

-- chi si candida non può impostare la foto: la mette l'amministrazione
drop policy if exists "creator: invio la mia candidatura" on public.creators;
create policy "creator: invio la mia candidatura" on public.creators for insert to authenticated
  with check (user_id = auth.uid() and status = 'nuova' and notes is null and slug is null and activated_at is null and photo_url is null);

-- Dati pubblici di un creator attivo (niente telefono, email, note)
create or replace function public.creator_public(p_slug text)
returns table (user_id uuid, nickname text, kind text, city text, website text, socials jsonb, bio text, photo_url text, slug text)
language sql stable security definer set search_path = public as $$
  select c.user_id, c.nickname, c.kind, c.city, c.website, c.socials, c.bio, c.photo_url, c.slug
  from public.creators c where c.slug = lower(p_slug) and c.status = 'attivo' limit 1;
$$;
grant execute on function public.creator_public(text) to anon, authenticated;

notify pgrst, 'reload schema';
