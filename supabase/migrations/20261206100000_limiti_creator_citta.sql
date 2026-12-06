-- UBI — Limite di creator attivi per città (consiglio per l'amministrazione, non blocca nulla). Rieseguibile.
create table if not exists public.creator_city_limits (
  city_key text primary key check (city_key = lower(btrim(city_key)) and char_length(city_key) between 2 and 60),
  label    text not null check (char_length(label) between 2 and 60),
  max_n    int  not null check (max_n between 0 and 1000)
);
alter table public.creator_city_limits enable row level security;
drop policy if exists "limiti città: solo admin" on public.creator_city_limits;
create policy "limiti città: solo admin" on public.creator_city_limits for all to authenticated
  using (public.is_admin()) with check (public.is_admin());
insert into public.creator_city_limits (city_key, label, max_n) values ('milano','Milano',30),('roma','Roma',60),('bergamo','Bergamo',20)
  on conflict (city_key) do nothing;
notify pgrst, 'reload schema';
