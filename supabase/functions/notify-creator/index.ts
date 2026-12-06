// @ts-nocheck
// UBI — "notify-creator": avvisa l'amministratore via email (Brevo) per una nuova candidatura creator
// o per una richiesta di cambio città. La chiama il database (trigger su public.creators).
// Sicurezza: riceve solo l'id; controlla tutto sul database (evento recente, non già segnalato).
// Destinatari e segreti come notify-signup (ADMIN_NOTIFY_EMAIL, BREVO_*, UBI_APP_URL).
import { createClient } from 'npm:@supabase/supabase-js@2';
const json = (b, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'Content-Type': 'application/json' } });
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
Deno.serve(async (req) => {
  if (req.method !== 'POST') return json({ error: 'Metodo non permesso' }, 405);
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));
    const { id, kind } = await req.json().catch(() => ({}));
    if (!id || !/^[0-9a-f-]{36}$/i.test(id) || !['new', 'city'].includes(kind)) return json({ error: 'dati mancanti' }, 400);
    const { data: c } = await admin.from('creators').select('id, name, nickname, kind, city, city_request, city_request_at, created_at, new_notified_at, city_notified_at').eq('id', id).maybeSingle();
    if (!c) return json({ sent: 0 });
    const now = new Date().toISOString(), recent = (t) => t && Date.now() - new Date(t).getTime() < 15 * 60 * 1000;
    let upd;
    if (kind === 'new') {
      if (c.new_notified_at || !recent(c.created_at)) return json({ sent: 0 });
      ({ data: upd } = await admin.from('creators').update({ new_notified_at: now }).eq('id', id).is('new_notified_at', null).select('id'));
    } else {
      if (!c.city_request || !recent(c.city_request_at) || (c.city_notified_at && new Date(c.city_notified_at) >= new Date(c.city_request_at))) return json({ sent: 0 });
      ({ data: upd } = await admin.from('creators').update({ city_notified_at: now }).eq('id', id).eq('city_request_at', c.city_request_at).select('id'));
    }
    if (!upd || !upd.length) return json({ sent: 0 });
    let to = (Deno.env.get('ADMIN_NOTIFY_EMAIL') || '').split(',').map((s) => s.trim()).filter(Boolean);
    if (!to.length) {
      const { data: admins } = await admin.from('app_admins').select('user_id');
      for (const a of admins || []) { const { data: au } = await admin.auth.admin.getUserById(a.user_id); if (au?.user?.email) to.push(au.user.email); }
    }
    if (!to.length) return json({ sent: 0, error: 'nessun destinatario' }, 500);
    const appUrl = (Deno.env.get('UBI_APP_URL') || 'https://ubipin.it/').replace(/#.*$/, '');
    const link = `${appUrl}#/admin/creator`;
    const isNew = kind === 'new';
    const title = isNew ? '⭐ Nuova candidatura creator' : '🏙️ Richiesta cambio città creator';
    const line = isNew ? `${esc(c.name)} (${esc(c.nickname)}) · ${esc(c.kind)}${c.city ? ' · ' + esc(c.city) : ''}`
      : `${esc(c.name)} (${esc(c.nickname)}): da <b>${esc(c.city || '—')}</b> a <b>${esc(c.city_request)}</b>`;
    const html = `<!DOCTYPE html><html lang="it"><body style="margin:0;background:#f6f3ee;font-family:Arial,Helvetica,sans-serif;color:#1b2430">
  <div style="max-width:520px;margin:0 auto;padding:24px">
    <div style="background:#1f3a5f;color:#fff;padding:16px 20px;border-radius:14px 14px 0 0;font-size:22px;font-weight:bold">${title}</div>
    <div style="background:#fff;padding:22px 20px;border-radius:0 0 14px 14px;border:1px solid #e4ded4;border-top:0">
      <p style="font-size:18px;margin:0 0 18px">${line}</p>
      <a href="${esc(link)}" style="display:block;text-align:center;background:#e8743b;color:#fff;text-decoration:none;font-weight:bold;font-size:17px;padding:14px;border-radius:12px">${isNew ? 'Apri le candidature' : 'Approva o rifiuta'}</a>
    </div></div></body></html>`;
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST', headers: { 'api-key': Deno.env.get('BREVO_API_KEY'), 'content-type': 'application/json', accept: 'application/json' },
      body: JSON.stringify({ sender: { email: Deno.env.get('BREVO_SENDER_EMAIL'), name: Deno.env.get('BREVO_SENDER_NAME') || 'Ubi' },
        to: to.map((email) => ({ email })), subject: title + ': ' + c.name, htmlContent: html,
        textContent: title + ': ' + line.replace(/<[^>]+>/g, '') + '\n' + link }) });
    if (!res.ok) return json({ sent: 0, error: (await res.text()).slice(0, 200) }, 502);
    return json({ sent: to.length });
  } catch (e) { return json({ error: String(e?.message || e) }, 500); }
});
