-- Sciame: etichetta comune (con date) accanto ai pin dello sciame. Si può eseguire più volte.
alter table public.contents add column if not exists swarm_label text;
alter table public.contents add column if not exists swarm_from timestamptz;
alter table public.contents add column if not exists swarm_to timestamptz;
alter table public.contents drop constraint if exists swarm_label_len;
alter table public.contents add constraint swarm_label_len check (swarm_label is null or char_length(swarm_label) between 1 and 40);

-- Le etichette valide oggi per i pin pubblici indicati (la mappa le chiede solo per i pin di uno sciame).
create or replace function public.swarm_labels(p_slugs text[])
returns table (slug text, label text)
language sql stable security definer set search_path = public as $$
  select c.share_slug, c.swarm_label
  from public.contents c
  where c.share_slug = any(p_slugs)
    and c.swarm_label is not null
    and c.visibility = 'public'
    and (c.swarm_from is null or c.swarm_from <= now())
    and (c.swarm_to is null or c.swarm_to >= now())
$$;
revoke all on function public.swarm_labels(text[]) from public;
grant execute on function public.swarm_labels(text[]) to anon, authenticated;
