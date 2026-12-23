// @ts-nocheck
// UBI — Funzione "ubi-voice": trasforma in voce (HeyGen) la risposta dell'assistente.
// Pubblicata con "Verify JWT" ATTIVO. Per ora solo amministratori. Senza HEYGEN_API_KEY risponde {mode:'off'}
// e l'app usa la voce del telefono.
// Segreti: HEYGEN_API_KEY (obbligatorio), HEYGEN_VOICE_ID (facoltativo: altrimenti la voce scelta da Andrea).
// Limiti: 60 letture al giorno per persona, 600 in totale. Testo massimo 600 caratteri. Non salva nulla.
import { createClient } from 'npm:@supabase/supabase-js@2';

const VOICE = '4f653609f7ae41d7a5d6dc35e4cc5dd9';
const cors = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type', 'Content-Type': 'application/json' };
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: cors });

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: cors });
  try {
    const key = Deno.env.get('HEYGEN_API_KEY');
    if (!key) return json({ mode: 'off' });
    const url = Deno.env.get('SUPABASE_URL');
    const userClient = createClient(url, Deno.env.get('SUPABASE_ANON_KEY'), { global: { headers: { Authorization: req.headers.get('Authorization') || '' } } });
    const { data: ud } = await userClient.auth.getUser();
    const uid = ud?.user?.id; if (!uid) return json({ error: 'accesso richiesto' }, 401);
    const { data: isAdm } = await userClient.rpc('is_admin');
    if (!isAdm) return json({ mode: 'off' });
    const b = await req.json().catch(() => ({}));
    let text = String(b.text || '').replace(/\s+/g, ' ').trim();
    if (!text) return json({ error: 'testo vuoto' }, 400);
    if (text.length > 600) text = text.slice(0, 600).replace(/\s+\S*$/, '') + '.';
    const lang = ['it', 'en', 'es', 'de', 'fr'].includes(b.lang) ? b.lang : 'it';
    const admin = createClient(url, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));
    const voiceUser = uid.replace(/^./, (c) => (c === 'f' ? '0' : 'f')); // contatore separato da quello delle domande
    const { data: ok } = await admin.rpc('assistant_take', { p_user: voiceUser, p_max_user: 60, p_max_total: 600 });
    if (!ok) return json({ ok: false, error: 'limite' });
    const r = await fetch('https://api.heygen.com/v3/voices/speech', {
      method: 'POST',
      headers: { 'x-api-key': key, 'content-type': 'application/json' },
      body: JSON.stringify({ text, voice_id: Deno.env.get('HEYGEN_VOICE_ID') || VOICE, language: lang, speed: 1.0 }),
    });
    if (!r.ok) { const d = (await r.text()).slice(0, 220); console.log('heygen', r.status, d); return json({ ok: false, error: 'voce', status: r.status, detail: d }); }
    const out = await r.json();
    const audio = out?.data?.audio_url;
    return json(audio ? { ok: true, audio_url: audio } : { ok: false, error: 'vuota' });
  } catch (e) {
    return json({ ok: false, error: String(e?.message || e) }, 500);
  }
});
