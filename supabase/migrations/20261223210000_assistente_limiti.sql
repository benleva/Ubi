-- Assistente virtuale: solo conteggi per limitare i costi (nessun testo delle conversazioni viene salvato).
create table if not exists public.assistant_usage (
  user_id uuid not null,
  day date not null default current_date,
  n integer not null default 0,
  primary key (user_id, day)
);
alter table public.assistant_usage enable row level security;
revoke all on public.assistant_usage from anon, authenticated;

-- Restituisce true se la domanda può partire: massimo 30 al giorno per persona e 300 al giorno in totale.
create or replace function public.assistant_take(p_user uuid, p_max_user integer default 30, p_max_total integer default 300)
returns boolean language plpgsql security definer set search_path = public as $$
declare mine integer; tot integer;
begin
  select coalesce(sum(n), 0) into tot from public.assistant_usage where day = current_date;
  if tot >= p_max_total then return false; end if;
  insert into public.assistant_usage (user_id, day, n) values (p_user, current_date, 1)
    on conflict (user_id, day) do update set n = public.assistant_usage.n + 1
    returning n into mine;
  if mine > p_max_user then return false; end if;
  return true;
end $$;
revoke all on function public.assistant_take(uuid, integer, integer) from public, anon, authenticated;
grant execute on function public.assistant_take(uuid, integer, integer) to service_role;
