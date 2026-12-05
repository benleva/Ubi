-- Numeri pubblici dei pin: visualizzazioni (aperture della scheda) e sblocchi; elenco dei pin «caldi». Solo conteggi, pin pubblici. Rieseguibile.
create or replace function public.pin_counts(p_slugs text[])
returns table (slug text, views bigint, unlocks bigint)
language sql stable security definer set search_path = public as $$
  select c.share_slug,
         (select coalesce(sum(v.n), 0)::bigint from public.pin_visits v where v.slug = c.share_slug),
         (select count(*) from public.unlocks u where u.content_id = c.id and u.user_id <> c.owner_id)
  from public.contents c
  where c.share_slug = any (p_slugs[1:300]) and c.visibility = 'public' and not c.is_dating
$$;
revoke all on function public.pin_counts(text[]) from public;
grant execute on function public.pin_counts(text[]) to anon, authenticated;

-- Pin «caldi»: almeno 5 sblocchi o 40 visualizzazioni (soglie qui, si cambiano rilanciando il file)
create or replace function public.hot_pins()
returns table (slug text)
language sql stable security definer set search_path = public as $$
  select c.share_slug from public.contents c
  where c.visibility = 'public' and not c.is_dating
    and ( (select count(*) from public.unlocks u where u.content_id = c.id and u.user_id <> c.owner_id) >= 5
       or (select coalesce(sum(v.n), 0) from public.pin_visits v where v.slug = c.share_slug) >= 40 )
  limit 500
$$;
revoke all on function public.hot_pins() from public;
grant execute on function public.hot_pins() to anon, authenticated;
notify pgrst, 'reload schema';
