-- Creator: chi crea contenuti (food blogger e altri) si presenta, l'amministrazione attiva lo spazio. Rieseguibile.
create table if not exists public.creators (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null unique references auth.users(id) on delete cascade,
  name         text not null check (char_length(name) between 2 and 80),
  nickname     text not null check (char_length(nickname) between 2 and 60),
  kind         text not null default 'food' check (kind in ('food', 'viaggi', 'musica', 'sport', 'arte', 'altro')),
  city         text check (city is null or char_length(city) <= 80),
  email        text check (email is null or char_length(email) <= 120),
  phone        text not null check (char_length(phone) between 6 and 30),
  website      text check (website is null or char_length(website) <= 200),
  socials      jsonb not null default '{}',
  bio          text not null check (char_length(bio) between 20 and 1500),
  consent      boolean not null check (consent),          -- ok a essere ricontattato
  adv_ack      boolean not null check (adv_ack),          -- segnalerà con l'icona ADV le collaborazioni pagate
  terms        text not null default 'v1',                -- versione delle condizioni accettate
  status       text not null default 'nuova' check (status in ('nuova', 'contattato', 'attivo', 'sospeso', 'rifiutata')),
  notes        text,
  slug         text unique check (slug is null or slug ~ '^[a-z0-9-]{2,40}$'),
  activated_at timestamptz,
  created_at   timestamptz not null default now()
);
create index if not exists creators_status on public.creators(status, created_at desc);
alter table public.creators enable row level security;

drop policy if exists "creator: invio la mia candidatura" on public.creators;
create policy "creator: invio la mia candidatura" on public.creators for insert to authenticated
  with check (user_id = auth.uid() and status = 'nuova' and notes is null and slug is null and activated_at is null);
drop policy if exists "creator: leggo la mia" on public.creators;
create policy "creator: leggo la mia" on public.creators for select to authenticated
  using (user_id = auth.uid() or public.is_admin());
drop policy if exists "creator: admin aggiorna" on public.creators;
create policy "creator: admin aggiorna" on public.creators for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "creator: admin elimina" on public.creators;
create policy "creator: admin elimina" on public.creators for delete to authenticated
  using (public.is_admin());

notify pgrst, 'reload schema';
