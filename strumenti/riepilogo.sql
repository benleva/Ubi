-- Riepilogo di Ubi in una sola interrogazione (da lanciare con lo strumento SQL di Supabase).
-- Una riga per voce: niente da leggere a pezzi.
select 'iscritti' voce, count(*)::text valore from auth.users
union all select 'iscritti ultimi 7 giorni', count(*)::text from auth.users where created_at > now() - interval '7 days'
union all select 'pin totali', count(*)::text from public.contents
union all select 'pin pubblici', count(*)::text from public.contents where visibility = 'public'
union all select 'pin creati ultimi 7 giorni', count(*)::text from public.contents where created_at > now() - interval '7 days'
union all select 'pin con link', count(*)::text from public.contents where external_url is not null
union all select 'aperture ultimi 7 giorni', count(*)::text from public.unlocks where unlocked_at > now() - interval '7 days'
union all select 'segnalazioni da vedere', count(*)::text from public.reports where coalesce(status, 'open') = 'open'
union all select 'artisti', count(*)::text from public.artists
union all select 'mostre', count(*)::text from public.exhibitions
union all select 'ultimo iscritto', coalesce(max(created_at)::date::text, '-') from auth.users
union all select 'ultimo pin', coalesce(max(created_at)::date::text, '-') from public.contents;
