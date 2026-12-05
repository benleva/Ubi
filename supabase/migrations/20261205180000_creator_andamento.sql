-- Creator: andamento giorno per giorno (ultimi 30 giorni) per i grafici del cruscotto. Rieseguibile.
create or replace function public.creator_series() returns jsonb
language plpgsql stable security definer set search_path = public as $$
declare me uuid := auth.uid(); s text; r jsonb;
begin
  select slug into s from public.creators where user_id = me and status = 'attivo';
  if s is null then raise exception 'Il tuo spazio creator non è attivo'; end if;
  with days as (select generate_series(current_date - 29, current_date, interval '1 day')::date as d),
  mine as (select id, share_slug, title from public.contents where owner_id = me and visibility = 'public' and not is_dating)
  select jsonb_build_object(
    'days', (select jsonb_agg(jsonb_build_object(
        'd', d.d,
        'visite', (select coalesce(sum(n), 0) from public.creator_visits v where v.slug = s and v.day = d.d),
        'aperture', (select coalesce(sum(v.n), 0) from public.pin_visits v join mine m on m.share_slug = v.slug where v.day = d.d),
        'sblocchi', (select count(*) from public.unlocks u join mine m on m.id = u.content_id where u.user_id <> me and u.unlocked_at::date = d.d),
        'risposte', (select count(*) from public.pin_replies x join mine m on m.id = x.content_id where x.author_id <> me and x.created_at::date = d.d),
        'follower', (select count(*) from public.follows f where f.followee = me and f.created_at::date = d.d)
      ) order by d.d) from days d),
    'pins', coalesce((select jsonb_agg(jsonb_build_object('slug', m.share_slug, 'title', m.title,
        's', (select jsonb_agg(
               (select coalesce(sum(v.n), 0) from public.pin_visits v where v.slug = m.share_slug and v.day = d.d)
             + (select count(*) from public.unlocks u where u.content_id = m.id and u.user_id <> me and u.unlocked_at::date = d.d)
             order by d.d) from days d))) from mine m), '[]'::jsonb)
  ) into r;
  return r;
end $$;
revoke all on function public.creator_series() from public, anon;
grant execute on function public.creator_series() to authenticated;
notify pgrst, 'reload schema';
