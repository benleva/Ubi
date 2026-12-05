-- Creator: richiesta di cambio città (il creator chiede, l'amministrazione approva). Rieseguibile.
alter table public.creators add column if not exists city_request text check (city_request is null or char_length(city_request) between 2 and 60);
alter table public.creators add column if not exists city_request_at timestamptz;

create or replace function public.creator_city_request(p_city text) returns void
language plpgsql security definer set search_path = public as $$
declare c text := nullif(trim(p_city), '');
begin
  if auth.uid() is null then raise exception 'Accedi'; end if;
  if c is null or char_length(c) < 2 or char_length(c) > 60 then raise exception 'Scrivi la città (da 2 a 60 lettere)'; end if;
  update public.creators set city_request = c, city_request_at = now() where user_id = auth.uid() and status = 'attivo';
  if not found then raise exception 'Il tuo spazio creator non è attivo'; end if;
end $$;
revoke all on function public.creator_city_request(text) from public, anon;
grant execute on function public.creator_city_request(text) to authenticated;
notify pgrst, 'reload schema';
