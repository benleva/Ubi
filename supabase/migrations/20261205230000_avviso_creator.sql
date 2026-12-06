-- UBI — Avviso email all'amministratore: nuova candidatura creator e richiesta di cambio città.
-- Il database chiama la funzione notify-creator (asincrona, mai bloccante). Rieseguibile.
create extension if not exists pg_net with schema extensions;
alter table public.creators add column if not exists new_notified_at timestamptz;
alter table public.creators add column if not exists city_notified_at timestamptz;
-- quello che c'è già non va segnalato
update public.creators set new_notified_at = coalesce(new_notified_at, created_at) where new_notified_at is null;
update public.creators set city_notified_at = coalesce(city_notified_at, city_request_at) where city_notified_at is null and city_request_at is not null;

create or replace function public.notify_creator_event()
returns trigger language plpgsql security definer set search_path = public, extensions as $$
declare k text;
begin
  begin
    if tg_op = 'INSERT' then k := 'new';
    elsif new.city_request is not null and new.city_request_at is distinct from old.city_request_at then k := 'city';
    end if;
    if k is not null then
      perform net.http_post(
        url     := 'https://fghbhdmcnhskrmduroes.supabase.co/functions/v1/notify-creator',
        body    := jsonb_build_object('id', new.id, 'kind', k),
        headers := jsonb_build_object('Content-Type', 'application/json'));
    end if;
  exception when others then null;
  end;
  return new;
end $$;
revoke all on function public.notify_creator_event() from public, anon, authenticated;
drop trigger if exists creator_notify_ins on public.creators;
create trigger creator_notify_ins after insert on public.creators for each row execute function public.notify_creator_event();
drop trigger if exists creator_notify_upd on public.creators;
create trigger creator_notify_upd after update of city_request_at on public.creators for each row execute function public.notify_creator_event();
