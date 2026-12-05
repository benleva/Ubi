-- Negozi: andamento giorno per giorno (30 giorni) e confronto tra campagne, per la Cassa. Solo conteggi. Rieseguibile.
create or replace function public.cashier_series(p_token text, p_pin text)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare b public.businesses; e text; r jsonb;
begin
  e := public.cashier_auth(p_token, p_pin);
  if e <> 'ok' then return jsonb_build_object('status', 'error', 'message', e); end if;
  select * into b from public.businesses where cashier_token = upper(p_token);
  with days as (select generate_series(current_date - 29, current_date, interval '1 day')::date as d),
  g as (select x.* from public.gifts x join public.campaigns c on c.id = x.campaign_id where c.business_id = b.id),
  pins as (select id, share_slug from public.contents where business_id = b.id)
  select jsonb_build_object('status', 'ok',
    'days', (select jsonb_agg(jsonb_build_object('d', d.d,
        'attivati', (select count(*) from g where g.claimed_at::date = d.d),
        'sbloccati', (select count(*) from g where g.unlocked_at::date = d.d),
        'ritirati', (select count(*) from g where g.redeemed_at::date = d.d),
        'pin_sblocchi', (select count(*) from public.unlocks u join pins p on p.id = u.content_id where u.unlocked_at::date = d.d),
        'aperture', (select coalesce(sum(v.n), 0) from public.pin_visits v join pins p on p.share_slug = v.slug where v.day = d.d),
        'iscritti', (select count(*) from public.profiles q join pins p on p.share_slug = q.signup_slug where q.created_at::date = d.d),
        'nfc', (select count(*) from public.nfc_taps t join public.nfc_tags n on n.code = t.code where n.business_id = b.id and t.at::date = d.d)
      ) order by d.d) from days d),
    'campaigns', coalesce((select jsonb_agg(jsonb_build_object('title', c.title, 'kind', c.kind,
        'totale', (select count(*) from public.gifts x where x.campaign_id = c.id),
        'attivati', (select count(*) from public.gifts x where x.campaign_id = c.id and x.claimed_at is not null),
        'sbloccati', (select count(*) from public.gifts x where x.campaign_id = c.id and x.unlocked_at is not null),
        'ritirati', (select count(*) from public.gifts x where x.campaign_id = c.id and x.redeemed_at is not null)) order by c.created_at)
      from public.campaigns c where c.business_id = b.id), '[]'::jsonb)) into r;
  return r;
end $$;
revoke all on function public.cashier_series(text, text) from public;
grant execute on function public.cashier_series(text, text) to anon, authenticated;
notify pgrst, 'reload schema';
