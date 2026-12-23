// @ts-nocheck
// UBI — Funzione "signup-reminder": manda UNA email di promemoria a chi ha spuntato la casella
// "Vuoi che ti ricordiamo di finire?" nella pagina di registrazione e non si è iscritto.
// La chiama il database ogni 30 minuti (pg_cron). Va pubblicata con "Verify JWT" DISATTIVATO.
// Sicurezza: non accetta indirizzi dall'esterno. Spedisce solo alle righe di public.signup_reminders
// che hanno dato il consenso, non si sono iscritte, non si sono disiscritte e non hanno già ricevuto l'email.
// Usa gli stessi segreti delle altre funzioni: BREVO_API_KEY, BREVO_SENDER_EMAIL, BREVO_SENDER_NAME, UBI_APP_URL, UNSUB_SECRET
import { createClient } from 'npm:@supabase/supabase-js@2';

const json = (body, status = 200) => new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });
async function sign(text) {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(Deno.env.get('UNSUB_SECRET')),
    { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, new TextEncoder().encode(text.toLowerCase()));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, '0')).join('').slice(0, 32);
}

Deno.serve(async () => {
  try {
    const admin = createClient(Deno.env.get('SUPABASE_URL'), Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));
    const { data: due, error } = await admin.rpc('reminder_due');
    if (error) return json({ error: error.message }, 500);
    const appUrl = (Deno.env.get('UBI_APP_URL') || 'https://ubipin.it/').replace(/#.*$/, '');
    let sent = 0;
    for (const r of due || []) {
      // segna subito come inviata: così non parte mai due volte
      const { data: upd } = await admin.from('signup_reminders').update({ sent_at: new Date().toISOString() })
        .eq('email', r.email).is('sent_at', null).select('email');
      if (!upd || !upd.length) continue;
      const unsub = `${Deno.env.get('SUPABASE_URL')}/functions/v1/unsubscribe?e=${encodeURIComponent(r.email)}&t=${await sign(r.email)}`;
      const link = `${appUrl}#/login`;
      const html = `<!DOCTYPE html><html lang="it"><body style="margin:0;background:#f6f3ee;font-family:Arial,Helvetica,sans-serif;color:#1b2430">
  <div style="max-width:520px;margin:0 auto;padding:24px">
    <div style="background:#1f3a5f;color:#fff;padding:16px 20px;border-radius:14px 14px 0 0;font-size:22px;font-weight:bold">Ti manca un passo per entrare in Ubi</div>
    <div style="background:#fff;padding:22px 20px;border-radius:0 0 14px 14px;border:1px solid #e4ded4;border-top:0">
      <p style="font-size:17px;margin:0 0 14px">Ciao! Ci avevi chiesto di ricordarti di finire l'iscrizione a Ubi.</p>
      <p style="margin:0 0 18px;color:#3a4656">Ubi è gratis: lasci un messaggio, una foto o un video in un luogo, e si apre solo a chi arriva lì. L'iscrizione richiede un minuto.</p>
      <a href="${link}" style="display:block;text-align:center;background:#e8743b;color:#fff;text-decoration:none;font-weight:bold;font-size:17px;padding:14px;border-radius:12px">Finisci l'iscrizione</a>
      <p style="margin:18px 0 0;color:#687385;font-size:13px">Ricevi questa email una sola volta perché hai spuntato la casella «Vuoi che ti ricordiamo di finire?» su ubipin.it. Non ne manderemo altre. <a href="${unsub}" style="color:#687385">Non voglio ricevere avvisi da Ubi</a></p>
    </div>
  </div></body></html>`;
      const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: { 'api-key': Deno.env.get('BREVO_API_KEY'), 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({
          sender: { email: Deno.env.get('BREVO_SENDER_EMAIL'), name: Deno.env.get('BREVO_SENDER_NAME') || 'Ubi' },
          to: [{ email: r.email }],
          subject: 'Ti manca un passo per entrare in Ubi',
          htmlContent: html,
          textContent: `Ciao! Ci avevi chiesto di ricordarti di finire l'iscrizione a Ubi. Finisci qui: ${link}\n\nRicevi questa email una sola volta. Per non ricevere più avvisi: ${unsub}`,
        }),
      });
      if (res.ok) sent++;
    }
    return json({ sent });
  } catch (e) {
    return json({ error: String(e?.message || e) }, 500);
  }
});
