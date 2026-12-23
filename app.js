// Ubi — web app (Fase 1). Nessun build: file statici, librerie da CDN.
import { CONFIG } from './config.js?v=202612232247';
import { qrMatrix } from './qr.js?v=1';
import { LANG, LOC, LANG_LABEL, T2, L5, openLangMenu, startI18n } from './i18n.js?v=202612232247';
startI18n();

// Versione mostrata accanto al logo: aumentarla a ogni pubblicazione.
const APP_VERSION = 'v.241';
const $ = (s, el = document) => el.querySelector(s);
const app = $('#app');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const EMAIL_RE = /^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/;
const TYPES = {
  photo: { l: 'I', c: '#2f6fd6', n: 'Immagine' },
  video: { l: 'V', c: '#d64545', n: 'Video' },
  text:  { l: 'T', c: '#7b4fc9', n: 'Testo' },
  link:  { l: 'L', c: '#2e9b6b', n: 'Link' },
  audio: { l: 'A', c: '#e0901f', n: 'Audio' },
};
const badge = (t, extra = '') => { const x = TYPES[t] || TYPES.photo; return `<span class="tico ${extra}" style="background:${x.c}" title="${x.n}">${x.l}</span>`; };
// Dating: pallino rosa (lei) o azzurro (lui)
const GENDER = { f: { c: '#ff5fa2', n: 'lei' }, m: { c: '#4fb3ff', n: 'lui' } };
const datingBadge = (g, extra = '') => { const x = GENDER[g] || { c: '#b06ad9', n: '' }; return `<span class="tico ${extra}" style="background:${x.c}" title="Dating${x.n ? ` · ${x.n}` : ''}">♥</span>`; };
const iconBadge = (ch, color, title, extra = '') => `<span class="tico ${extra}" style="background:${color}" title="${title}">${ch}</span>`;
// Monumenti e curiosità (tag #curiosità): pallino «M»
const MONU = { l: 'M', c: '#9a6b2f', n: 'Monumenti' };
const isMonu = (c) => (c.tags || []).includes('curiosità');
const monuBadge = (extra = '') => `<span class="tico ${extra}" style="background:${MONU.c}" title="Monumento o curiosità">M</span>`;
// Luoghi degli scrittori (tag #letteratura): pallino con il libro
const isLit = (c) => (c.tags || []).includes('letteratura');
// Caccia al tesoro: forziere dorato con il numero della tappa (si distingue dai pallini rossi)
const CHEST_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 10.5C3 6.9 5.9 4 9.5 4h5C18.1 4 21 6.9 21 10.5V11H3z" fill="#8a4b12"/><path d="M3 11h18v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z" fill="#a85d1a"/><path d="M3 11h18v2.2H3z" fill="#5e3209"/><path d="M7 4.6v15.4M17 4.6v15.4" stroke="#ffd96a" stroke-width="1.6"/><rect x="10" y="10" width="4" height="5" rx="1" fill="#ffd96a" stroke="#5e3209" stroke-width=".8"/></svg>';
const chestBadge = (step, extra = '') => `<span class="tico chest ${extra}" title="Caccia al tesoro${step ? ` · tappa ${step}` : ''}">${CHEST_SVG}${step ? `<b class="cnum">${step}</b>` : ''}</span>`;
const litBadge = (extra = '') => `<span class="tico ${extra}" style="background:#1f6f5c;font-size:.8em" title="Luogo di uno scrittore">📖</span>`;
// Vetrina di un negozio (tag #vetrina): pallino con la bottega
const isVetrina = (c) => (c.tags || []).includes('vetrina');
// Icona scelta per il pin: si salva come tag nascosto «ico-…» (nessuna modifica al database)
const STELLA_SVG = '<svg viewBox="-12 -12 24 24" width="78%" height="78%" aria-hidden="true">' + [0, 60, 120, 180, 240, 300].map((a) => `<path transform="rotate(${a})" d="M0 0C4-3 3-8 0-11C-3-8-4-3 0 0Z" fill="#fff"/>`).join('') + [30, 90, 150, 210, 270, 330].map((a) => `<path transform="rotate(${a})" d="M0 0C3-2 2-6 0-8C-2-6-3-2 0 0Z" fill="#ffd1d1"/>`).join('') + '<circle r="2.2" fill="#ffd54a"/></svg>';
const PIN_ICONS = [
  ['stella-natale', STELLA_SVG, '#c62828', 'Stella di Natale'], ['albero', '🎄', '#1e7d45', 'Albero di Natale'], ['regalo', '🎁', '#c0392b', 'Regalo'],
  ['fiore', '🌸', '#d6517d', 'Fiore'], ['pianta', '🪴', '#2e7d32', 'Pianta'], ['negozio', '🏪', '#e8743b', 'Negozio'],
  ['birra', '🍺', '#b7791f', 'Birra'], ['vino', '🍷', '#7b1f3a', 'Calice di vino'], ['caffe', '☕', '#6d4c41', 'Tazzina di caffè'], ['torta', '🍰', '#c2185b', 'Fetta di torta'],
  ['patatine', '🍟', '#e0a800', 'Patatine fritte'], ['hamburger', '🍔', '#a0522d', 'Hamburger'], ['pizza', '🍕', '#d35400', 'Pizza'],
  ['libro', '📖', '#5b4b8a', 'Libro'], ['cuore', '❤️', '#e91e63', 'Amore'], ['stella', '⭐', '#f1a90f', 'Stella'],
  ['logo', '🏪', '#ffffff', 'Logo del negozio'], ['musica', '🎵', '#7b1fa2', 'Musica'], ['chef', '👨‍🍳', '#8d6e63', 'Chef / Ristorante stellato'], ['conchiglia', '🐚', '#1565c0', 'Cammino di Santiago'], ['francigena', '🥾', '#6d4c41', 'Via Francigena'], ['adv', '<span class="advt">ADV</span>', '#1f3a5f', 'Adv: contenuto sponsorizzato'], ['sport', '⚽', '#37474f', 'Sport'], ['montagna', '⛰️', '#546e7a', 'Montagna'], ['info', 'ℹ️', '#1f3a5f', 'Informazioni'],
  ['pericolo', '⚠️', '#e65100', 'Pericolo / Attenzione'], ['sos', '🆘', '#b71c1c', 'SOS / Emergenza'], ['pronto-soccorso', '🏥', '#c62828', 'Pronto soccorso'], ['vietato', '🚫', '#c62828', 'Vietato / Chiuso'],
  ['radio', '📻', '#37474f', 'Radio'], ['antenna', '📡', '#455a64', 'Antenna / Ripetitore'], ['telefono', '📞', '#1565c0', 'Telefono / Contatto'],
  ['animale', '🐾', '#5d4037', 'Animali / Fauna'], ['fuoco', '🔥', '#bf360c', 'Fuoco / Incendio'], ['acqua', '💧', '#0277bd', 'Acqua / Sorgente']];
const pinIcon = (c) => { const t = (c.tags || []).find((x) => x.startsWith('ico-')); return t ? PIN_ICONS.find((i) => i[0] === t.slice(4)) || null : null; };
const SWL_CACHE = new Map();   // slug del pin di uno sciame -> etichetta valida oggi (o null)
const LOGO_CACHE = new Map();   // slug del pin -> logo del negozio collegato
const shownTags = (tags) => (tags || []).filter((t) => !t.startsWith('ico-') && !t.startsWith('sciame-') && !/^art-\d+$/.test(t) && !/^tappa-\d+$/.test(t));
const routeStepOf = (c) => { const t = (c.tags || []).find((x) => /^tappa-\d+$/.test(x)); return t ? +t.slice(6) : null; };   // numero di tappa nei percorsi (Cammino, Francigena)
const routeBadge = (n, extra = '') => `<span class="tico routeb ${extra}" title="Tappa ${n}">${n}</span>`;
const isArtPin = (c) => !c.is_dating && (c.tags || []).includes('arte');
const isTr = (a) => !!a && a.kind === 'trainer';
const SP_FREE = 5;   // stazioni gratuite: dalla sesta compare l'avviso verso lo shop del trainer
const SP_WA = 'https://wa.me/393516661495?text=' + encodeURIComponent('Ciao, sono un trainer e vorrei i miei percorsi su Ubi Sport.');
const spShopOf = (e, a) => (e && e.shop_url) || (a && a.shop_url) || '';
const logoBadge = (c, extra = '') => `<span class="tico tlogo ${extra}" style="background:#fff" title="Logo del negozio">${c.logo_url ? `<img src="${esc(c.logo_url)}" alt="">` : '🏪'}</span>`;
const pinBadge = (c, extra = '') => (isArtPin(c) ? artBadge(artStepOf(c), extra) : routeStepOf(c) && !c.is_dating ? routeBadge(routeStepOf(c), extra) : c.hunt_step && !c.is_dating ? chestBadge(c.hunt_step, extra) : GROUP_CACHE.get(c.share_slug) && !c.is_dating ? groupBadge(GROUP_CACHE.get(c.share_slug), extra) : pinIcon(c) && !c.is_dating ? (pinIcon(c)[0] === 'logo' ? logoBadge(c, extra) : iconBadge(pinIcon(c)[1], pinIcon(c)[2], pinIcon(c)[3], extra)) : isVetrina(c) && !c.is_dating ? iconBadge('🏪', '#e8743b', 'Vetrina di un negozio', extra) : isLit(c) && !c.is_dating ? litBadge(extra) : isMonu(c) && !c.is_dating ? monuBadge(extra) : c.is_dating ? datingBadge(c.gender, extra)
  : c.unlock_at && Date.parse(c.unlock_at) > Date.now() ? iconBadge('⏳', '#8a6d3b', 'Capsula del tempo', extra)
  : badge(c.media_type, extra));
const isDating = (p) => !!(p && p.dating_consent_version && p.dating_consent_version === CONFIG.DATING_CONSENT_VERSION);
const setDatingTheme = (on) => document.body.classList.toggle('dating', !!on);
// Colori dei pin dei negozi, per categoria (come il dating ha i suoi):
// bar, pub e ristoranti giallo e nero · garden e fioristi verde · negozi arancione
const BIZ_THEMES = { bar: 'pubt', pub: 'pubt', ristorante: 'pubt', garden: 'greent', fiorista: 'greent', negozio: 'oranget' };
const setPubTheme = (b) => { const t = b && BIZ_THEMES[b.category]; ['pubt', 'greent', 'oranget'].forEach((c) => document.body.classList.toggle(c, c === t)); };
const TAGS_SUGGESTED = ['famiglia', 'amore', 'anniversario', 'amici', 'ricordo', 'sport', 'panorama', 'tramonto',
  'monumento', 'storia', 'arte', 'natura', 'mare', 'montagna', 'trekking', 'sentiero', 'passeggiata', 'mappa interattiva', 'città', 'cibo', 'fotografia', 'musica', 'guida', 'caccia al tesoro'];
const MAX_TAGS = 8;
const MAX_TAGS_DATING = 12;
// Tag del dating, a gruppi. Li vedono solo gli iscritti a Ubi Dating (maggiorenni).
const DATING_TAGS = [
  ['Chi sono', ['etero', 'gay', 'lesbica', 'bisessuale', 'pansessuale', 'trans', 'non binario', 'queer', 'asessuale']],
  ['Cosa cerco', ['amicizia', 'compagni di avventura', 'relazione stabile', 'relazione aperta', 'incontri occasionali', 'vediamo cosa nasce']],
  ['Come vivo le relazioni', ['monogamia', 'poliamore', 'voglio figli', 'ho figli', 'niente figli', 'no fumo', 'vegetariano/a', 'animali in casa']],
  ['Passioni', ['montagna', 'trekking', 'mare', 'viaggi', 'sport', 'bici', 'natura', 'cucina', 'vino', 'musica', 'concerti', 'ballo', 'arte', 'lettura', 'cinema', 'fotografia', 'animali', 'volontariato']],
];
const DATING_FLAT = new Set(DATING_TAGS.flatMap(([, l]) => l));
const normTag = (t) => String(t).toLowerCase().replace(/[,;#<>"]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 24);
const tagChips = (tags0, cls = 'static') => { const tags = shownTags(tags0); return tags.length ? `<div class="chips">${tags.map((t) => `<span class="chip ${cls}">#${esc(t)}</span>`).join('')}</div>` : ''; };
const VIS = { public: 'Pubblico', hidden: 'Solo io', restricted: 'Destinatari scelti' };

function distanceM(lat1, lng1, lat2, lng2) {
  const r = (x) => (x * Math.PI) / 180;
  const a = Math.sin(r(lat2 - lat1) / 2) ** 2 + Math.cos(r(lat1)) * Math.cos(r(lat2)) * Math.sin(r(lng2 - lng1) / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(a));
}
const fmtDist = (m) => (m >= 1000 ? `${(m / 1000).toFixed(m >= 10000 ? 0 : 1)} km` : `${Math.round(m)} m`);
// PostgREST: una funzione «setof jsonb» può arrivare come [{nome_funzione: {...}}] oppure [{...}]
const unwrapRow = (fn) => (r) => (r && typeof r === 'object' && r[fn] && Object.keys(r).length === 1 ? r[fn] : r);
const shareUrl = (slug) => `${location.origin}${location.pathname}#/c/${slug}`;
const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); } catch { /* storage non disponibile */ } },
};
// Risposte delle cacce: maiuscole, accenti, apostrofi e spazi non contano («la Chiesa» = «LA CHIESA» = «chiesa»? no: le parole devono esserci tutte)
const normAnswer = (v) => String(v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// ---------- Caccia al tesoro: schermate «Esatto!/Sbagliato» e modalità caccia sulla mappa ----------
const buzz = (p) => { try { navigator.vibrate && navigator.vibrate(p); } catch { /* niente vibrazione */ } };
// Tappe fatte da me, per caccia (solo su questo telefono): servono a colorarle di verde sulla mappa
const huntTrail = (id) => { try { return JSON.parse(store.get(`ubi_hunt_${id}`)) || { done: {} }; } catch { return { done: {} }; } };
function huntRecord(t, slug) {
  const h = huntTrail(t.hunt_id);
  h.title = t.hunt_title || h.title || ''; h.steps = t.hunt_steps || h.steps || 0;
  h.done[t.hunt_step] = { slug, lat: t.lat, lng: t.lng };
  store.set(`ubi_hunt_${t.hunt_id}`, JSON.stringify(h));
}
const huntFocus = () => { try { return JSON.parse(store.get('ubi_hunt_focus')); } catch { return null; } };
// done = la tappa «step» è già sbloccata (verde con ✓)
const stepBar = (step, steps, done = false) => { const lbl = done ? T2(`Tappa ${step} di ${steps} ✓`, `Stage ${step} of ${steps} ✓`) : T2(`Tappa ${step} di ${steps}`, `Stage ${step} of ${steps}`);
  return `<div class="hsteps" aria-label="${lbl}">${Array.from({ length: steps }, (_, i) => { const ok = i + 1 < step || (done && i + 1 === step);
    return `<span class="${ok ? 'ok' : i + 1 === step ? 'now' : ''}">${ok ? '✓' : i + 1}</span>`; }).join('<i></i>')}</div><p class="hsteplbl">${lbl}</p>`; };
// Schermata intera: kind = 'ok' (verde) o 'bad' (rosso). Si chiude col pulsante; onClose dopo.
function huntOverlay({ kind, icon, title, sub = '', step, steps, button, onClose }) {
  document.querySelectorAll('.hov').forEach((e) => e.remove());
  const o = document.createElement('div');
  o.className = `hov ${kind}`; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true');
  o.innerHTML = `<div class="hovin">${kind === 'ok' ? '<div class="confetti" aria-hidden="true">' + '<i></i>'.repeat(18) + '</div>' : ''}
    <div class="hovico">${icon}</div><h1>${title}</h1>${sub ? `<p class="hovsub">${sub}</p>` : ''}
    ${step && steps > 1 ? stepBar(step, steps, kind === 'ok') : ''}
    <button class="full hovbtn" type="button">${button}</button></div>`;
  document.body.appendChild(o);
  buzz(kind === 'ok' ? [60, 40, 60, 40, 160] : [220]);
  const b = o.querySelector('.hovbtn'); setTimeout(() => b.focus(), 50);
  b.onclick = () => { o.classList.add('out'); setTimeout(() => o.remove(), 220); onClose && onClose(); };
}
function huntToast(text) {
  const d = document.createElement('div'); d.className = 'htoast'; d.textContent = text;
  document.body.appendChild(d); buzz([40, 30, 40]);
  setTimeout(() => d.classList.add('out'), 3200); setTimeout(() => d.remove(), 3700);
}
const setPending = (h) => store.set('ubi_after_login', h);
const popPending = () => { const h = store.get('ubi_after_login'); store.set('ubi_after_login', null); return h; };

function getPos() {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) return reject(new Error('Questo browser non supporta la geolocalizzazione.'));
    navigator.geolocation.getCurrentPosition(
      (p) => resolve({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
      (e) => reject(Object.assign(new Error(e.code === 1 ? 'Il telefono non permette a Ubi di usare la posizione.' : 'Posizione non disponibile: riprova all\'aperto, con il Wi-Fi acceso.'), { geoHelp: true })),
      { enableHighAccuracy: true, timeout: 20000, maximumAge: 0 });
  });
}
function makeMap(el, lat, lng, zoom = 16) {
  if (!window.L) { el.innerHTML = '<p class="muted small">Mappa non disponibile (connessione assente).</p>'; return null; }
  const m = L.map(el, { zoomControl: true }).setView([lat, lng], zoom);
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, attribution: '© OpenStreetMap' }).addTo(m);
  return m;
}
const waitLeaflet = () => new Promise((res) => {
  if (window.L) return res();
  let n = 0; const t = setInterval(() => { if (window.L || ++n > 40) { clearInterval(t); res(); } }, 100);
});
// Rende cliccabili gli indirizzi web dentro un testo (il resto viene "ripulito" da HTML).
const URL_RE = /\bhttps?:\/\/[^\s<>"']+/gi;
function linkify(raw) {
  const str = String(raw ?? ''); let out = ''; let last = 0;
  for (const m of str.matchAll(URL_RE)) {
    let url = m[0]; let trail = '';
    while (/[.,;:!?)\]]$/.test(url)) { trail = url.slice(-1) + trail; url = url.slice(0, -1); }
    out += esc(str.slice(last, m.index)) + `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(url)}</a>` + esc(trail);
    last = m.index + m[0].length;
  }
  return (out + esc(str.slice(last))).replace(/\n/g, '<br>');
}
// Dal testo incollato (anche un messaggio di condivisione) ricava un link valido, sempre https.
function extractUrl(input) {
  const txt = String(input || '').trim();
  let u = (txt.match(URL_RE) || [])[0];
  if (!u && /^[\w-]+(\.[\w-]+)+(\/\S*)?$/.test(txt)) u = 'https://' + txt;   // es. "loc.wiki/t/123"
  if (!u) return null;
  u = u.replace(/[.,;:!?)\]]+$/, '').replace(/^http:\/\//i, 'https://');
  try { const x = new URL(u); return x.protocol === 'https:' ? x.href : null; } catch { return null; }
}
const hostOf = (u) => { try { return new URL(u).hostname.replace(/^www\./, ''); } catch { return u; } };
const vimeoId = (u) => { const m = String(u).match(/vimeo\.com\/(?:video\/)?(\d{6,})/); return m ? m[1] : null; };
function youTubeId(url) { const m = String(url).match(/(?:youtu\.be\/|[?&]v=|shorts\/|embed\/)([\w-]{11})/); return m ? m[1] : null; }

// ======================= BACKEND: SUPABASE =======================
async function supabaseBackend() {
  const { createClient } = await import('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm');
  let B = null;
  const sb = createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {
    auth: { flowType: 'pkce', detectSessionInUrl: true, persistSession: true, autoRefreshToken: true },
  });
  // Link temporanei (1 ora) per file privati del bucket media
  const signAll = async (rows) => {
    for (const r of rows) { const x = await sb.storage.from('media').createSignedUrl(r.path, 3600); r.url = x.data?.signedUrl || null; }
    return rows;
  };
  // Arrivo dal link "password dimenticata": mostriamo la schermata per sceglierne una nuova
  sb.auth.onAuthStateChange((ev) => { if (ev === 'PASSWORD_RECOVERY' && B) { B.recovery = true; if (appReady) route(); } });
  const must = ({ data, error }) => { if (error) throw error; return data; };
  const base = location.origin + location.pathname;
  B = {
    demo: false,
    recovery: false,
    async init() {
      await sb.auth.getSession();
      if (location.search.includes('code=')) history.replaceState(null, '', location.pathname + location.hash);
    },
    async user() { const { data } = await sb.auth.getSession(); const u = data.session?.user; return u ? { id: u.id, email: u.email } : null; },
    async signUp(email, password) {
      const data = must(await sb.auth.signUp({ email, password, options: { emailRedirectTo: base } }));
      // Email già registrata: Supabase risponde con un utente senza identità (per non rivelare chi è iscritto)
      if (data.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) throw new Error('already_registered');
      return { needsConfirm: !data.session };
    },
    async signInPassword(email, password) { must(await sb.auth.signInWithPassword({ email, password })); },
    async signInLink(email) { must(await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: base, shouldCreateUser: false } })); },
    async signInOAuth(provider) { must(await sb.auth.signInWithOAuth({ provider, options: { redirectTo: base, queryParams: { access_type: 'offline', prompt: 'consent' } } })); },
    async resetPassword(email) { must(await sb.auth.resetPasswordForEmail(email, { redirectTo: base })); },
    async updatePassword(password) { must(await sb.auth.updateUser({ password })); B.recovery = false; },
    async signOut() { await sb.auth.signOut(); },
    async profile() { const u = await B.user(); return must(await sb.from('profiles').select('*').eq('id', u.id).maybeSingle()); },
    async saveProfile(name) {
      const u = await B.user();
      must(await sb.from('profiles').upsert({ id: u.id, display_name: name, privacy_version: CONFIG.PRIVACY_VERSION, privacy_accepted_at: new Date().toISOString() }));
    },
    async listMine() {
      const u = await B.user();
      // a pagine da 1000: oltre quella soglia Supabase taglia la risposta senza avvisare
      const all = [];
      for (let from = 0; ; from += 1000) {
        const page = must(await sb.from('contents').select('id,share_slug,title,hint,media_type,media_path,visibility,created_at,password_hash,tags,is_dating,replies_enabled,unlock_at,open_anywhere,hunt_id,hunt_step,expires_at,swarm_label,swarm_from,swarm_to')
          .eq('owner_id', u.id).order('created_at', { ascending: false }).order('id').range(from, from + 999));
        all.push(...page); if (page.length < 1000) return all;
      }
    },
    async create(d) {
      const u = await B.user();
      const id = crypto.randomUUID();
      let media_path = null;
      if (d.file) {
        const ext = (d.file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'bin';
        media_path = `${u.id}/${id}/media.${ext}`;
        must(await sb.storage.from('media').upload(media_path, d.file, { contentType: d.file.type, upsert: false }));
      }
      const row = {
        id, owner_id: u.id, title: d.title, hint: d.hint || null, media_type: d.media_type, media_path,
        external_url: d.external_url || null, duration_seconds: d.duration ?? null, lat: d.lat, lng: d.lng,
        unlock_radius_m: d.radius, location_source: d.source, visibility: d.visibility, friends_only: !!d.friends_only, password_hash: d.password || null,
        unlock_at: d.unlock_at || null, open_anywhere: d.group_id ? !!d.open_anywhere : !!(d.unlock_at && d.open_anywhere), group_id: d.group_id || null, group_only: !!(d.group_id && d.group_only), hunt_id: d.hunt_id || null, hunt_step: d.hunt_id ? d.hunt_step : null,
        text_body: d.text_body || null, tags: d.tags || [], is_dating: !!d.is_dating, replies_enabled: d.replies_enabled !== false,
        expires_at: d.expires_at || null,
      };
      const res = await sb.from('contents').insert(row).select('share_slug').single();
      if (res.error) { if (media_path) await sb.storage.from('media').remove([media_path]); throw res.error; }
      if (d.recipients.length) must(await sb.from('content_recipients').insert(d.recipients.map((email) => ({ content_id: id, email }))));
      return res.data.share_slug;
    },
    // aggiunge una foto a un pin di solo testo (curiosità già create)
    async textOf(id) { return must(await sb.from('contents').select('text_body').eq('id', id).single()).text_body || ''; },
    async addPhoto(c, file, text_body) {
      const u = await B.user();
      const media_path = `${u.id}/${c.id}/media-${Date.now()}.jpg`;
      must(await sb.storage.from('media').upload(media_path, file, { contentType: file.type, upsert: false }));
      const res = await sb.from('contents').update({ media_type: 'photo', media_path, text_body }).eq('id', c.id).eq('owner_id', u.id).select('id').single();
      if (res.error) { await sb.storage.from('media').remove([media_path]); throw res.error; }
    },
    async notifyFriends(slug) { return B.notifyRecipients(slug, true); },
    async friendMailGet() { return !!must(await sb.rpc('friend_mail_get')); },
    async friendMailSet(on) { must(await sb.rpc('friend_mail_set', { p_on: !!on })); },
    async notifyRecipients(slug, friends) {
      const { data, error } = await sb.functions.invoke(CONFIG.NOTIFY_FUNCTION || 'notify-recipients', { body: { slug, lang: LANG === 'it' ? 'it' : 'en', friends: !!friends } });
      if (error) {   // leggo il motivo vero restituito dalla funzione
        let detail = error.message;
        try { const b = await error.context.json(); detail = b.error || JSON.stringify(b); } catch { try { detail = await error.context.text() || detail; } catch { /* resta il messaggio */ } }
        const st = error.context?.status;
        throw new Error(`${st ? `[${st}] ` : ''}${detail}`);
      }
      return data;   // { sent, skipped, failed, errors }
    },
    // --- rubrica
    async listContacts() { return must(await sb.from('address_book').select('id,name,email,groups').order('name')) || []; },
    async saveContact(c) {
      const u = await B.user();
      const row = { name: c.name, email: c.email, ...(c.groups ? { groups: c.groups } : {}) };
      if (c.id) must(await sb.from('address_book').update(row).eq('id', c.id));
      else must(await sb.from('address_book').insert({ owner_id: u.id, ...row }));
    },
    // --- caccia al tesoro
    async listHunts() { return must(await sb.from('hunts').select('*').order('created_at', { ascending: false })) || []; },
    async getHunt(id) { return must(await sb.from('hunts').select('*').eq('id', id).maybeSingle()); },
    async createHunt(h) { return must(await sb.from('hunts').insert({ title: h.title, prize: h.prize, max_winners: h.max_winners }).select('*').single()); },
    async deleteHunt(id) { must(await sb.from('hunts').delete().eq('id', id)); },
    async huntSteps(id) { return must(await sb.from('contents').select('share_slug,title,hunt_step,lat,lng').eq('hunt_id', id).order('hunt_step')) || []; },
    // ---- Doni e negozi ----
    async myGifts() { return (must(await sb.rpc('my_gifts')) || []).map(unwrapRow('my_gifts')); },
    async giftClaim(t) { return must(await sb.rpc('gift_claim', { p_token: t })); },
    async giftGet(id) { return must(await sb.rpc('gift_get', { p_id: id })); },
    async giftUnlock(id, pos) { return must(await sb.rpc('gift_unlock', { p_id: id, p_lat: pos ? pos.lat : null, p_lng: pos ? pos.lng : null })); },
    async giftSend(id, message, from) { return must(await sb.rpc('gift_send', { p_id: id, p_message: message, p_from: from })); },
    async giftSendCancel(id) { must(await sb.rpc('gift_send_cancel', { p_id: id })); },
    async giftPeek(t) { return must(await sb.rpc('gift_peek', { p_token: t })); },
    async giftAccept(t) { return must(await sb.rpc('gift_accept', { p_token: t })); },
    async giftTrees(b) { return must(await sb.rpc('map_gift_trees', { s: b.s, w: b.w, n: b.n, e: b.e })) || []; },
    async cashierInfo(t, pin) { return must(await sb.rpc('cashier_info', { p_token: t, p_pin: pin })); },
    async cashierSeries(t, pin) { try { return must(await sb.rpc('cashier_series', { p_token: t, p_pin: pin })); } catch { return null; } },
    async cashierKind(t, pin) { try { return must(await sb.rpc('cashier_kind', { p_token: t, p_pin: pin })); } catch { return null; } },
    async adminBusinessKinds() { try { return (must(await sb.rpc('admin_business_kinds')) || []).map(unwrapRow('admin_business_kinds')); } catch { return []; } },
    async adminBusinessMeta(id, kind, parent) { must(await sb.rpc('admin_business_meta', { p_id: id, p_kind: kind, p_parent: parent || null })); },
    async adminRealtaOverview() { try { return (must(await sb.rpc('admin_realta_overview')) || []).map(unwrapRow('admin_realta_overview')); } catch { return []; } },
    async cashierStats(t, pin) { try { return must(await sb.rpc('cashier_stats', { p_token: t, p_pin: pin })); } catch { return null; } },   // null se il database non è aggiornato
    async cashierCheck(t, pin, code, redeem = false) { return must(await sb.rpc('cashier_check', { p_token: t, p_pin: pin, p_code: code, p_redeem: redeem })); },
    async cashierExtend(t, pin, code, days) { return must(await sb.rpc('cashier_extend', { p_token: t, p_pin: pin, p_code: code, p_days: days })); },
    async cashierIssue(t, pin, item, days = 180) { return must(await sb.rpc('cashier_issue', { p_token: t, p_pin: pin, p_item: item, p_days: days })); },
    // Cassa collegata all'account (entra senza PIN)
    async cashierLink(t, pin) { return must(await sb.rpc('cashier_link', { p_token: t, p_pin: pin })); },
    async cashierUnlink(t) { must(await sb.rpc('cashier_unlink', { p_token: t })); },
    async myCashiers() { try { return must(await sb.rpc('my_cashiers')) || []; } catch { return []; } },   // [] anche se l'SQL non è ancora lanciato
    async adminCashierMembers() { try { return must(await sb.rpc('admin_cashier_members')) || []; } catch { return []; } },
    async adminCashierUnlink(b, u) { must(await sb.rpc('admin_cashier_unlink', { p_business: b, p_user: u })); },
    // NFC: il codice sull'adesivo resta uguale, la destinazione si cambia qui
    async nfcResolve(code) { return must(await sb.rpc('nfc_resolve', { p_code: code })); },
    async adminNfcList() { return must(await sb.rpc('admin_nfc_list')) || []; },
    async adminNfcSave(t) { must(await sb.rpc('admin_nfc_save', { p: t })); },
    async adminNfcDelete(code) { must(await sb.rpc('admin_nfc_delete', { p_code: code })); },
    async adminBusinesses() { return (must(await sb.rpc('admin_businesses')) || []).map(unwrapRow('admin_businesses')); },
    async adminBusinessSave(p) { return must(await sb.rpc('admin_business_save', { p })); },
    async adminBusinessToggle(id, enabled, hide) { must(await sb.rpc('admin_business_toggle', { p_id: id, p_enabled: enabled, p_hide: hide })); },
    async adminItemSave(p) { return must(await sb.rpc('admin_item_save', { p })); },
    async adminCampaignCreate(o) {
      return must(await sb.rpc('admin_campaign_create', { p_business: o.business_id, p_title: o.title, p_theme: o.theme, p_opens: o.opens_at, p_expires: o.expires_at,
        p_lat: o.lat, p_lng: o.lng, p_radius: o.radius_m, p_spread: o.spread_m, p_intro: o.intro || '', p_prizes: o.prizes }));
    },
    async adminCampaignCards(id) { return must(await sb.rpc('admin_campaign_cards', { p_campaign: id })) || []; },
    async adminCampaignDates(id, opens, expires) { must(await sb.rpc('admin_campaign_dates', { p_campaign: id, p_opens: opens, p_expires: expires })); },
    async publicPartners() { return must(await sb.rpc('public_partners')) || []; },
    async adminPartnerData() { return must(await sb.rpc('admin_partner_data')) || []; },
    async adminPartnerSave(id, p) { must(await sb.rpc('admin_partner_save', { p_id: id, p })); },
    // ---------- Ubi Arte
    async artInfo(slug) { try { return must(await sb.rpc('art_info', { p_slug: slug })); } catch { return null; } },
    async artPreview(slug) {
      const r = (must(await sb.rpc('art_preview', { p_slug: slug })) || [])[0] || { status: 'not_found' };
      if (r.status === 'ok' && r.media_path) r.url = must(await sb.storage.from('media').createSignedUrl(r.media_path, 3600)).signedUrl;
      return r;
    },
    async artistPage(slug) { try { return must(await sb.rpc('artist_page', { p_slug: slug })); } catch { return null; } },
    async artistsList() { try { return must(await sb.rpc('artists_list')) || []; } catch { return []; } },
    async exhibitionView(id) { try { return must(await sb.rpc('exhibition_view', { p_id: id })); } catch { return null; } },
    artClick(artist, kind, slug) { sb.rpc('art_click', { p_artist: artist, p_kind: kind, p_slug: slug || null }).then(() => {}, () => {}); },
    async replySetPublic(id, on) { must(await sb.rpc('reply_set_public', { p_id: id, p_public: on })); },
    async artistReviews(slug) { return must(await sb.rpc('artist_reviews', { p_slug: slug })) || []; },
    async artStats(id) { return must(await sb.rpc('art_stats', { p_artist: id })) || []; },
    async artClickStats(id) { try { return must(await sb.rpc('art_click_stats', { p_artist: id })) || []; } catch { return []; } },
    async artPageSignups(id) { try { return must(await sb.rpc('art_page_signups', { p_artist: id })) || 0; } catch { return 0; } },
    async myArtists() { try { return must(await sb.rpc('my_artists')) || []; } catch { return []; } },
    // --- gruppi
    async groupsList(q, cat) { return must(await sb.rpc('groups_list', { p_q: q || null, p_cat: cat || null })) || []; },
    async myGroups() { try { return must(await sb.rpc('my_groups')) || []; } catch { return []; } },   // [] anche se l'SQL non è ancora lanciato
    async groupPage(tag) { try { return must(await sb.rpc('group_page', { p_tag: tag })); } catch { return null; } },
    async groupCreate(p) { return must(await sb.rpc('group_create', { p })); },
    async groupUpdate(id, p) { must(await sb.rpc('group_update', { p_id: id, p })); },
    async groupDelete(id) { must(await sb.rpc('group_delete', { p_id: id })); },
    async groupRegenInvite(id) { return must(await sb.rpc('group_regen_invite', { p_id: id })); },
    async groupJoin(tag, code) { return must(await sb.rpc('group_join', { p_tag: tag, p_code: code || null })); },
    async groupLeave(id) { must(await sb.rpc('group_leave', { p_id: id })); },
    async groupMembers(id) { return must(await sb.rpc('group_members', { p_id: id })) || []; },
    async groupMemberSet(id, user, action) { must(await sb.rpc('group_member_set', { p_id: id, p_user: user, p_action: action })); },
    async groupPins(id) { return must(await sb.rpc('group_pins', { p_id: id })) || []; },
    async groupReport(id, reason) { must(await sb.rpc('group_report', { p_id: id, p_reason: reason })); },
    async adminGroupSet(id, verified, suspended) { must(await sb.rpc('admin_group_set', { p_id: id, p_verified: verified, p_suspended: suspended })); },
    async pinGroups(slugs) { try { return must(await sb.rpc('pin_groups', { p_slugs: slugs })) || []; } catch { return []; } },
    async uploadGroupLogo(blob) {
      const u = await B.user(); const path = `${u.id}/${crypto.randomUUID()}.jpg`;
      must(await sb.storage.from('group-logos').upload(path, blob, { contentType: 'image/jpeg', upsert: false }));
      return sb.storage.from('group-logos').getPublicUrl(path).data.publicUrl;
    },
    async artPlaces(id) { return must(await sb.from('artist_places').select('*').eq('artist_id', id).order('from_date')) || []; },
    async artPlaceSave(p) { must(await sb.from('artist_places').insert(p)); },
    async artPlaceDelete(id) { must(await sb.from('artist_places').delete().eq('id', id)); },
    async adminArtists() { return must(await sb.from('artists').select('*').order('name')) || []; },
    async adminArtistSave(a) {
      const { id, ...rest } = a;
      if (id) { must(await sb.from('artists').update(rest).eq('id', id)); return id; }
      return must(await sb.from('artists').insert(rest).select('id').single()).id;
    },
    async adminArtistSetUser(id, email) { return must(await sb.rpc('admin_artist_set_user', { p_artist: id, p_email: email })); },
    async pinsByTag(tag) { return must(await sb.from('contents').select('share_slug,title,hint,lat,lng,tags').contains('tags', [tag]).eq('visibility', 'public')) || []; },
    async exhibitionStops(id) {
      return must(await sb.from('contents').select('id,share_slug,title,exhibition_step,lat,lng,media_type,media_path,visibility,art,text_body,unlock_radius_m,tags')
        .eq('exhibition_id', id).order('exhibition_step')) || [];
    },
    // crea la mostra e le sue postazioni (pin nascosti «Opera N», da completare)
    async exhibitionCreate({ artist, title, subtitle, place_name, intro, points, source_id = null }) {
      const u = await B.user();
      const e = must(await sb.from('exhibitions').insert({ artist_id: artist.id, owner_id: u.id, title, subtitle: subtitle || null, place_name: place_name || null, intro: intro || null, source_id })
        .select('*').single());
      const rows = points.map((p, i) => artRow(u.id, e.id, i + 1, p, artist));
      const res = await sb.from('contents').insert(rows);
      if (res.error) { await sb.from('exhibitions').delete().eq('id', e.id); throw res.error; }
      return e;
    },
    async exhibitionAddStop(e, p, artist) {
      const u = await B.user();
      const n = (await B.exhibitionStops(e.id)).length + 1;
      must(await sb.from('contents').insert(artRow(u.id, e.id, n, p, artist)));
    },
    async exhibitionPreviewGet(id) { return must(await sb.rpc('exhibition_preview_get', { p_id: id })); },
    async exhibitionPreviewSet(id, on) { return must(await sb.rpc('exhibition_preview_set', { p_id: id, p_on: on })); },
    async exhibitionByToken(token) {
      const { data, error } = await sb.functions.invoke('art-preview', { body: { token } });
      if (error || !data || data.error) return null;
      return data;
    },
    async exhibitionShop(id, url) { must(await sb.from('exhibitions').update({ shop_url: url || null }).eq('id', id)); },
    async exhibitionPublish(id, on) {
      must(await sb.from('exhibitions').update({ published: on }).eq('id', id));
      must(await sb.from('contents').update({ visibility: on ? 'public' : 'hidden' }).eq('exhibition_id', id));
    },
    async artStopSave(c, d, file) {
      const u = await B.user();
      const patch = { title: d.title, text_body: d.text_body, art: d.art, lat: d.lat, lng: d.lng, unlock_radius_m: d.radius };
      let path = null;
      if (file) {
        path = `${u.id}/${c.id}/opera-${Date.now()}.jpg`;
        must(await sb.storage.from('media').upload(path, file, { contentType: file.type || 'image/jpeg', upsert: false }));
        Object.assign(patch, { media_type: 'photo', media_path: path });
      }
      const res = await sb.from('contents').update(patch).eq('id', c.id).eq('owner_id', u.id);
      if (res.error) { if (path) await sb.storage.from('media').remove([path]); throw res.error; }
      if (path && c.media_path) await sb.storage.from('media').remove([c.media_path]).catch(() => {});
    },
    // copia di una mostra in un altro luogo: stesse opere (foto copiate), nuove posizioni
    async exhibitionClone(e, stops, { title, place_name, points }) {
      const u = await B.user();
      const ne = must(await sb.from('exhibitions').insert({ artist_id: e.artist_id, owner_id: u.id, title, subtitle: e.subtitle, intro: e.intro, place_name: place_name || null, source_id: e.id })
        .select('*').single());
      const full = must(await sb.from('contents').select('*').eq('exhibition_id', e.id).order('exhibition_step')) || [];
      const made = [], files = [];
      try {
        for (let i = 0; i < full.length; i++) {
          const r = full[i]; const nid = crypto.randomUUID(); let media_path = null;
          if (r.media_path) { media_path = `${u.id}/${nid}/${r.media_path.split('/').pop()}`; must(await sb.storage.from('media').copy(r.media_path, media_path)); files.push(media_path); }
          const { id: _i, share_slug: _s, created_at: _c, ...rest } = r;
          must(await sb.from('contents').insert({ ...rest, id: nid, owner_id: u.id, media_path, exhibition_id: ne.id, parent_id: null, visibility: 'hidden', lat: points[i].lat, lng: points[i].lng }));
          made.push(nid);
        }
      } catch (err) {
        if (made.length) await sb.from('contents').delete().in('id', made);
        if (files.length) await sb.storage.from('media').remove(files);
        await sb.from('exhibitions').delete().eq('id', ne.id);
        throw err;
      }
      return ne;
    },
    // candidature degli artisti
    async artRequestMine(sport = false) { try { const rows = must(await sb.from('artist_requests').select('id,status,created_at,name,kind').eq('user_id', (await B.user()).id).order('created_at', { ascending: false }).limit(10)) || []; return rows.find((x) => (x.kind === 'trainer') === !!sport) || null; } catch { return null; } },
    async artRequestSend(d) {
      const u = await B.user(); const stamp = Date.now(); const up = [];
      const put = async (blob, n) => { const path = `${u.id}/candidatura/${stamp}-${n}.jpg`; must(await sb.storage.from('media').upload(path, blob, { contentType: 'image/jpeg', upsert: false })); up.push(path); return path; };
      try {
        const portrait_path = d.portrait ? await put(d.portrait, 'ritratto') : null;
        const works = []; for (let i = 0; i < d.works.length; i++) works.push({ path: await put(d.works[i].blob, 'opera-' + (i + 1)), title: d.works[i].title || '' });
        const { portrait: _p, works: _w, ...rest } = d;
        must(await sb.from('artist_requests').insert({ ...rest, user_id: u.id, portrait_path, works }));
      } catch (err) { if (up.length) await sb.storage.from('media').remove(up); throw err; }
    },
    async adminArtRequests() {
      const rows = must(await sb.from('artist_requests').select('*').order('created_at', { ascending: false })) || [];
      const paths = rows.flatMap((r) => [r.portrait_path, ...(r.works || []).map((w) => w.path)]).filter(Boolean);
      const urls = {}; if (paths.length) { const res = await sb.storage.from('media').createSignedUrls(paths, 3600); (res.data || []).forEach((x) => { if (x.signedUrl) urls[x.path] = x.signedUrl; }); }
      return rows.map((r) => ({ ...r, portrait_url: urls[r.portrait_path] || null, works: (r.works || []).map((w) => ({ ...w, url: urls[w.path] || null })) }));
    },
    async adminArtRequestSet(id, patch) { must(await sb.from('artist_requests').update(patch).eq('id', id)); },
    // Creator: candidatura e attivazione dello spazio (tabella creators)
    async creatorMine() { try { return (must(await sb.from('creators').select('id,status,created_at,nickname,slug,city,city_request,followers,followers_public,followers_verified').eq('user_id', (await B.user()).id).limit(1)) || [])[0] || null; } catch { return null; } },
    async creatorSend(d) { const u = await B.user(); must(await sb.from('creators').insert({ ...d, user_id: u.id })); },
    async creatorStats() { return must(await sb.rpc('creator_stats')); },
    async creatorSeries() { return must(await sb.rpc('creator_series')); },
    async trackCreatorVisit(sl) { try { await sb.rpc('track_creator_visit', { p_slug: sl }); } catch { /* database non aggiornato */ } },
    async creatorFollowersSet(f, pub) { must(await sb.rpc('creator_followers_set', { p_followers: f, p_public: !!pub })); },
    async creatorCityRequest(c) { must(await sb.rpc('creator_city_request', { p_city: c })); },
    async creatorPublic(slug) { return (must(await sb.rpc('creator_public', { p_slug: slug })) || [])[0] || null; },
    async adminCreators() { return must(await sb.from('creators').select('*').order('created_at', { ascending: false })) || []; },
    async adminCreatorSet(id, patch) { must(await sb.from('creators').update(patch).eq('id', id)); },
    async cityLimits() { return must(await sb.from('creator_city_limits').select('*').order('label')) || []; },
    async cityLimitSet(label, n) { must(await sb.from('creator_city_limits').upsert({ city_key: label.trim().toLowerCase(), label: label.trim(), max_n: n })); },
    async cityLimitDel(key) { must(await sb.from('creator_city_limits').delete().eq('city_key', key)); },
    // Copia la caccia con tutte le tappe (stesse foto, testi, indizi e risposte), spostata di dlat/dlng.
    // Le foto vengono copiate nella cartella del nuovo pin, così chi gioca la copia le può vedere.
    async duplicateHunt(id, { title, dlat, dlng }) {
      const u = await B.user();
      const h = await B.getHunt(id); if (!h) throw new Error('Caccia non trovata.');
      const rows = must(await sb.from('contents').select('*').eq('hunt_id', id).order('hunt_step')) || [];
      const nh = await B.createHunt({ title, prize: h.prize, max_winners: h.max_winners });
      const made = [], files = [];
      try {
        for (const r of rows) {
          const nid = crypto.randomUUID();
          let media_path = null;
          if (r.media_path) {
            media_path = `${u.id}/${nid}/${r.media_path.split('/').pop()}`;
            must(await sb.storage.from('media').copy(r.media_path, media_path)); files.push(media_path);
          }
          const { id: _i, share_slug: _s, created_at: _c, ...rest } = r;
          must(await sb.from('contents').insert({ ...rest, id: nid, owner_id: u.id, media_path, hunt_id: nh.id, parent_id: null,
            lat: Math.max(-89.9, Math.min(89.9, r.lat + dlat)), lng: ((r.lng + dlng + 540) % 360) - 180 }));
          made.push(nid);
          if (r.visibility === 'restricted') {
            const rc = must(await sb.from('content_recipients').select('email').eq('content_id', r.id)) || [];
            if (rc.length) must(await sb.from('content_recipients').insert(rc.filter((x) => x.email).map((x) => ({ content_id: nid, email: x.email }))));
          }
        }
      } catch (err) {   // qualcosa è andato storto: tolgo la copia a metà
        if (made.length) await sb.from('contents').delete().in('id', made);
        if (files.length) await sb.storage.from('media').remove(files);
        await sb.from('hunts').delete().eq('id', nh.id);
        throw err;
      }
      return nh;
    },
    async clonePin(slug, { title, lat, lng, tags, extra }) {   // copia di un pin (anche più volte): stessi contenuto, indizio, raggio e visibilità, in un altro punto
      const u = await B.user();
      const r = must(await sb.from('contents').select('*').eq('share_slug', slug).single());
      const nid = crypto.randomUUID(); let media_path = null;
      if (r.media_path) {
        media_path = `${u.id}/${nid}/${r.media_path.split('/').pop()}`;
        must(await sb.storage.from('media').copy(r.media_path, media_path));
      }
      const { id: _i, share_slug: _s, created_at: _c, ...rest } = r;
      try {
        const ins = must(await sb.from('contents').insert({ ...rest, id: nid, owner_id: u.id, media_path, hunt_id: null, hunt_step: null, parent_id: null,
          ...(extra || {}), title: title || r.title, tags: tags || r.tags, lat: Math.max(-89.9, Math.min(89.9, lat)), lng: ((lng + 540) % 360) - 180 }).select('share_slug').single());
        if (r.visibility === 'restricted') {
          const rc = must(await sb.from('content_recipients').select('email').eq('content_id', r.id)) || [];
          if (rc.length) must(await sb.from('content_recipients').insert(rc.filter((x) => x.email).map((x) => ({ content_id: nid, email: x.email }))));
        }
        return { slug: ins.share_slug, id: nid };
      } catch (err) { if (media_path) await sb.storage.from('media').remove([media_path]); throw err; }
    },
    // --- Amici: amicizia reciproca nata da un link di invito (solo nome, mai email o posizione)
    async friendMyCode() { return must(await sb.rpc('friend_my_code')); },
    async friendInviteInfo(code) { try { return must(await sb.rpc('friend_invite_info', { p_code: code })) || null; } catch { return null; } },
    async friendAccept(code) { return (must(await sb.rpc('friend_accept', { p_code: code })) || [])[0] || { status: 'error' }; },
    async friendList() { return must(await sb.rpc('friend_list')) || []; },
    async friendRemove(id) { must(await sb.rpc('friend_remove', { p_user: id })); },
    async friendRequestFromPin(slug) { return must(await sb.rpc('friend_request_from_pin', { p_slug: slug })); },
    async friendRequestsIn() { return must(await sb.rpc('friend_requests_in')) || []; },
    async followInfo(id) { return (must(await sb.rpc('follow_info', { p_user: id })) || [])[0] || { followers: 0, following: false }; },
    async followSet(id, on) { must(await sb.rpc('follow_set', { p_user: id, p_on: !!on })); },
    async followList() { return must(await sb.rpc('follow_list')) || []; },
    async followFeed() { return must(await sb.rpc('follow_feed')) || []; },
    async reportCreate(kind, slug, user, reason, link) { must(await sb.rpc('report_create', { p_kind: kind, p_slug: slug || null, p_user: user || null, p_reason: reason, p_link: link || null })); },
    async adminReports(st) { return must(await sb.rpc('admin_reports', { p_status: st || 'open' })) || []; },
    async adminReportDone(id) { must(await sb.rpc('admin_report_done', { p_id: id })); },
    async friendRequestAnswer(id, ok) { must(await sb.rpc('friend_request_answer', { p_user: id, p_ok: !!ok })); },
    async huntWinners(id) { return must(await sb.rpc('hunt_winners_list', { p_hunt: id })) || []; },
    async huntRedeem(id, code) { return (must(await sb.rpc('hunt_redeem', { p_hunt: id, p_code: code })) || [])[0]; },
    async myHuntPrize(slug) { return (must(await sb.rpc('my_hunt_prize', { p_slug: slug })) || [])[0] || null; },
    // --- amministratore: banner e iscritti
    async isAdmin() { try { return !!must(await sb.rpc('is_admin')); } catch { return false; } },
    async listAds() { return must(await sb.from('ads').select('*').order('sort').order('created_at')) || []; },
    async saveAd(a) {
      const row = { title: a.title, body: a.body || null, link_url: a.link_url || null, image_url: a.image_url || null, color: a.color, active: a.active, sort: a.sort || 0,
        plan: a.plan || 'base', copies: a.copies || 1, seconds: a.seconds || 9, media_url: a.media_url || null, vetrina_slug: a.vetrina_slug || null, ends_on: a.ends_on || null };
      if (a.id) must(await sb.from('ads').update(row).eq('id', a.id)); else must(await sb.from('ads').insert(row));
    },
    async deleteAd(id) { must(await sb.from('ads').delete().eq('id', id)); },
    async uploadAdImage(blob) {
      const u = await B.user();
      const path = `${u.id}/ads/${crypto.randomUUID()}.jpg`;
      must(await sb.storage.from('avatars').upload(path, blob, { contentType: 'image/jpeg', upsert: false }));
      return sb.storage.from('avatars').getPublicUrl(path).data.publicUrl;
    },
    // loghi, foto e video dei banner: archivio pubblico "ads" (solo l'amministratore carica)
    async uploadAdMedia(blob) {
      const type = blob.type || 'image/jpeg'; const ext = { 'video/mp4': 'mp4', 'video/webm': 'webm', 'image/png': 'png', 'image/webp': 'webp' }[type] || 'jpg';
      const path = `${crypto.randomUUID()}.${ext}`;
      must(await sb.storage.from('ads').upload(path, blob, { contentType: type, upsert: false }));
      return sb.storage.from('ads').getPublicUrl(path).data.publicUrl;
    },
    async adminUsers() { return must(await sb.rpc('admin_users')) || []; },
    async refClick(code) { try { await sb.rpc('ref_click', { p_code: code }); } catch { /* conteggio facoltativo */ } },
    async refClaim(code) { try { const { data } = await sb.rpc('ref_claim', { p_code: code }); return !!data; } catch { return false; } },
    async assistantVoice(p) { try { const { data, error } = await sb.functions.invoke('ubi-voice', { body: p }); if (error) return { ok: false, error: 'rete: ' + (error.message || error) }; return data || null; } catch (e) { return { ok: false, error: 'rete: ' + (e && e.message || e) }; } },
    async assistantAsk(p) { try { const { data, error } = await sb.functions.invoke('ubi-assistant', { body: p }); if (error || !data || data.mode === 'off') return null; return data; } catch { return null; } },
    async reminderOptin(email) { try { let c = ''; try { c = (JSON.parse(store.get('ubi_src') || 'null') || {}).c || ''; } catch { /* */ } await sb.rpc('reminder_optin', { p_email: email, p_src: c }); } catch { /* facoltativo */ } },
    async reminderCancel(email) { try { await sb.rpc('reminder_cancel', { p_email: email }); } catch { /* */ } },
    async funnel(step) { try { let c = ''; try { c = (JSON.parse(store.get('ubi_src') || 'null') || {}).c || ''; } catch { /* */ } await sb.rpc('funnel_step', { p_step: step, p_src: c }); } catch { /* conteggio facoltativo */ } },
    async adminFunnel() { return must(await sb.rpc('admin_funnel', { p_days: 30 })) || []; },
    async adminRefList() { return must(await sb.rpc('admin_ref_list')) || []; },
    async adminRefSave(r) { must(await sb.rpc('admin_ref_save', { p_code: r.code, p_label: r.label, p_kind: r.kind, p_note: r.note || '', p_cost: +r.cost_eur || 0, p_active: r.active !== false })); },
    async adminBanUser(id) { must(await sb.rpc('admin_ban_user', { p_user: id })); },
    async adminUnbanUser(id) { must(await sb.rpc('admin_unban_user', { p_user: id })); },
    async adminDeleteUserContent(id) { return must(await sb.rpc('admin_delete_user_content', { p_user: id })); },
    async adminPinStats() { return must(await sb.rpc('admin_pin_stats')) || []; },
    async trackVisit(slug) { try { await sb.rpc('track_pin_visit', { p_slug: slug }); } catch { /* database non aggiornato */ } },
    async huntStats(id) { try { return must(await sb.rpc('hunt_stats', { p_hunt: id })) || []; } catch { return null; } },   // null se il database non è aggiornato
    async setSignupSource(slug) { try { must(await sb.rpc('set_signup_source', { p_slug: slug })); } catch { /* database non aggiornato */ } },
    // --- clienti dei negozi: pin collegati e domanda «Sei già nostro cliente?»
    async pinBusiness(slug) { try { return (must(await sb.rpc('pin_business', { p_slug: slug })) || [])[0] || null; } catch { return null; } },
    async pinLogos(slugs) { return must(await sb.rpc('pin_logos', { p_slugs: slugs })) || []; },
    async myCustomerAnswer(bid) { try { return must(await sb.rpc('my_customer_answer', { p_business: bid })); } catch { return 'nd'; } },
    async setCustomerAnswer(bid, a) { must(await sb.rpc('set_customer_answer', { p_business: bid, p_answer: a })); },
    async adminSetPinBusiness(slug, bid) { must(await sb.rpc('admin_set_pin_business', { p_slug: slug, p_business: bid || null })); },
    async adminBusinessPins(bid) { return must(await sb.rpc('admin_business_pins', { p_business: bid })) || []; },
    async adminCustomerStats() { try { return must(await sb.rpc('admin_customer_stats')) || []; } catch { return []; } },
    async adminSetPlan(id, plan) { must(await sb.rpc('admin_set_plan', { p_user: id, p_plan: plan })); },
    async myQuota() { try { return (must(await sb.rpc('my_quota')) || [])[0] || null; } catch { return null; } },   // null se il database non è ancora aggiornato
    async adminId() { try { return must(await sb.rpc('ubi_admin_id')); } catch { return null; } },
    async deleteContact(id) { must(await sb.from('address_book').delete().eq('id', id)); },
    // --- profilo, autore, messaggi
    avatarUrl(path) { return path ? sb.storage.from('avatars').getPublicUrl(path).data.publicUrl : null; },
    async saveMyProfile(d) {
      const u = await B.user();
      const old = await B.profile();
      let avatar_path = old?.avatar_path || null;
      if (d.avatarBlob) {
        const path = `${u.id}/avatar-${Date.now()}.jpg`;
        must(await sb.storage.from('avatars').upload(path, d.avatarBlob, { contentType: 'image/jpeg', upsert: false }));
        avatar_path = path;
      } else if (d.removeAvatar) avatar_path = null;
      must(await sb.from('profiles').update({
        display_name: d.display_name, bio: d.bio || null, contact_website: d.website || null, contact_instagram: d.instagram || null,
        contact_whatsapp: d.whatsapp || null, contact_email: d.email || null, avatar_path,
      }).eq('id', u.id));
      if (old?.avatar_path && old.avatar_path !== avatar_path) await sb.storage.from('avatars').remove([old.avatar_path]);
    },
    async getAuthor(id) { return (must(await sb.rpc('get_author', { p_user: id })) || [])[0] || null; },
    async authorPins(id) { return must(await sb.rpc('author_pins', { p_user: id })) || []; },
    async unreadCount() { return must(await sb.rpc('unread_count')) || 0; },
    async conversations() { return must(await sb.rpc('my_conversations')) || []; },
    async thread(other) {
      const me = (await B.user()).id;
      return must(await sb.from('messages').select('id,sender_id,recipient_id,body,created_at,read_at,content_id')
        .or(`and(sender_id.eq.${me},recipient_id.eq.${other}),and(sender_id.eq.${other},recipient_id.eq.${me})`)
        .order('created_at', { ascending: true }).limit(300)) || [];
    },
    async markRead(other) { must(await sb.rpc('mark_read', { p_other: other })); },
    async sendMessage(other, body, contentId) {
      must(await sb.from('messages').insert({ recipient_id: other, body, content_id: contentId || null }));
    },
    async getForEdit(slug) {
      const u = await B.user();
      const c = must(await sb.from('contents').select('*, content_recipients(email)').eq('share_slug', slug).eq('owner_id', u.id).maybeSingle());
      if (!c) return null;
      c.recipients = (c.content_recipients || []).map((r) => r.email).filter(Boolean);
      c.has_password = !!c.password_hash; delete c.password_hash; delete c.content_recipients;
      return c;
    },
    async update(old, d) {
      const u = await B.user();
      let media_path = old.media_path;
      const kindIsFile = ['photo', 'video', 'audio'].includes(d.media_type);
      if (d.file) {   // nuovo file: lo carico e poi cancello il vecchio
        const ext = (d.file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'bin';
        media_path = `${u.id}/${old.id}/media-${Date.now()}.${ext}`;
        must(await sb.storage.from('media').upload(media_path, d.file, { contentType: d.file.type, upsert: false }));
      } else if (!kindIsFile) media_path = null;
      const patch = {
        title: d.title, hint: d.hint || null, media_type: d.media_type, media_path,
        external_url: d.external_url || null,
        ...(d.media_type === 'text' ? { text_body: d.text_body } : kindIsFile ? {} : { text_body: null }),   // il testo sotto una foto resta
        duration_seconds: kindIsFile ? (d.file ? d.duration : old.duration_seconds) : null,
        lat: d.lat, lng: d.lng, unlock_radius_m: d.radius, location_source: d.source,
        visibility: d.visibility, friends_only: !!d.friends_only, tags: d.tags || [], replies_enabled: d.replies_enabled !== false,
        unlock_at: d.unlock_at || null, open_anywhere: d.group_id ? !!d.open_anywhere : !!(d.unlock_at && d.open_anywhere),
        group_id: d.group_id || null, group_only: !!(d.group_id && d.group_only),
        expires_at: d.expires_at || null,
      };
      if (d.passwordAction === 'set') patch.password_hash = d.password;
      if (d.passwordAction === 'remove') patch.password_hash = null;
      const res = await sb.from('contents').update(patch).eq('id', old.id).select('share_slug').single();
      if (res.error) { if (d.file) await sb.storage.from('media').remove([media_path]); throw res.error; }
      if (old.media_path && old.media_path !== media_path) await sb.storage.from('media').remove([old.media_path]);
      // destinatari: sostituisco l'elenco
      must(await sb.from('content_recipients').delete().eq('content_id', old.id));
      if (d.visibility === 'restricted' && d.recipients.length) {
        must(await sb.from('content_recipients').insert(d.recipients.map((email) => ({ content_id: old.id, email }))));
      }
      return res.data.share_slug;
    },
    async remove(c) {
      if (c.media_path) await sb.storage.from('media').remove([c.media_path]);
      must(await sb.from('contents').delete().eq('id', c.id));
    },
    async mapStats() { try { return must(await sb.rpc('map_stats')); } catch { return null; } },
    async routeGet(slug) { return must(await sb.rpc('route_get', { p_slug: slug })) || null; },
    async creatorRoutesPublic(slug) { try { return must(await sb.rpc('creator_routes_public', { p_slug: slug })) || []; } catch { return []; } },
    async routeMine() { const u = await B.user(); const rs = must(await sb.from('routes').select('id,slug,title,city,published,created_at').eq('owner_id', u.id).order('created_at', { ascending: false })) || [];
      const st = rs.length ? (must(await sb.from('route_stops').select('route_id').in('route_id', rs.map((r) => r.id))) || []) : [];
      return rs.map((r) => ({ ...r, stops: st.filter((x) => x.route_id === r.id).length })); },
    async routeLoad(id) { const r = (must(await sb.from('routes').select('*').eq('id', id).limit(1)) || [])[0]; if (!r) return null;
      const st = must(await sb.from('route_stops').select('content_id,position,note').eq('route_id', id).order('position')) || []; return { ...r, stops: st }; },
    async routeSave(d) { const u = await B.user(); let id = d.id;
      const row = { title: d.title, intro: d.intro || null, city: d.city || null, published: !!d.published };
      if (id) must(await sb.from('routes').update(row).eq('id', id));
      else { const slug = d.slug; id = (must(await sb.from('routes').insert({ ...row, slug, owner_id: u.id }).select('id')) || [])[0].id; }
      must(await sb.from('route_stops').delete().eq('route_id', id));
      if (d.stops.length) must(await sb.from('route_stops').insert(d.stops.map((x, i) => ({ route_id: id, content_id: x.content_id, position: i + 1, note: x.note || null }))));
      return id; },
    async routeDelete(id) { must(await sb.from('routes').delete().eq('id', id)); },
    async trackShare(kind, ch, ref) { try { await sb.rpc('track_share', { p_kind: kind, p_channel: ch, p_ref: ref }); } catch { /* database non aggiornato */ } },
    async creatorShares() { return must(await sb.rpc('creator_shares')) || []; },
    async cashierShares(t, pin) { try { return must(await sb.rpc('cashier_shares', { p_token: t, p_pin: pin })); } catch { return null; } },
    async adminShareStats() { return must(await sb.rpc('admin_share_stats')); },
    async pinCounts(slugs) { try { return must(await sb.rpc('pin_counts', { p_slugs: slugs.slice(0, 300) })) || []; } catch { return []; } },
    async swarmLabels(slugs) { try { return must(await sb.rpc('swarm_labels', { p_slugs: slugs.slice(0, 300) })) || []; } catch { return []; } },
    async swarmSet(ids, patch) { for (const id of ids) must(await sb.from('contents').update(patch).eq('id', id)); },
    async swarmReplace(targetId, srcSlug) {   // sostituisce il contenuto di un pin (stessa posizione e stesso link/QR) con quello di un altro tuo pin
      const u = await B.user();
      const src = must(await sb.from('contents').select('*').eq('share_slug', srcSlug).single());
      const old = must(await sb.from('contents').select('id,media_path').eq('id', targetId).single());
      let media_path = null;
      if (src.media_path) { media_path = `${u.id}/${old.id}/${Date.now()}-${src.media_path.split('/').pop()}`; must(await sb.storage.from('media').copy(src.media_path, media_path)); }
      try { must(await sb.from('contents').update({ title: src.title, hint: src.hint, media_type: src.media_type, media_path, text_body: src.text_body, external_url: src.external_url, duration_seconds: src.duration_seconds, unlock_radius_m: src.unlock_radius_m }).eq('id', old.id)); }
      catch (err) { if (media_path) await sb.storage.from('media').remove([media_path]); throw err; }
      if (old.media_path) await sb.storage.from('media').remove([old.media_path]);
    },
    async hotPins() { try { return must(await sb.rpc('hot_pins')) || []; } catch { return []; } },
    async teaser(slug) { return (must(await sb.rpc('get_teaser', { p_slug: slug })) || [])[0] || null; },
    // --- dating
    async joinDating(d) {
      const u = await B.user();
      must(await sb.from('profiles').update({ dating_gender: d.gender, dating_birth_date: d.birth, dating_consent_version: CONFIG.DATING_CONSENT_VERSION }).eq('id', u.id));
    },
    async leaveDating() { const u = await B.user(); must(await sb.from('profiles').update({ dating_consent_version: null }).eq('id', u.id)); },
    // --- risposte ai pin
    async addReply(slug, d) {
      const u = await B.user();
      const id = crypto.randomUUID();
      let path = null;
      if (d.file) {
        const ext = (d.file.name.split('.').pop() || 'bin').toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 5) || 'bin';
        path = `${u.id}/r-${id}/risposta.${ext}`;
        must(await sb.storage.from('media').upload(path, d.file, { contentType: d.file.type, upsert: false }));
      }
      const res = await sb.rpc('add_reply', { p_id: id, p_slug: slug, p_media_type: d.media_type, p_media_path: path, p_text: d.text || null, p_duration: d.duration ?? null });
      if (res.error) { if (path) await sb.storage.from('media').remove([path]); throw res.error; }
      let mailed = false;
      try { const r = await sb.functions.invoke(CONFIG.REPLY_FUNCTION || 'notify-reply', { body: { reply_id: id, lang: LANG === 'it' ? 'it' : 'en' } }); mailed = !r.error && r.data?.sent === 1; } catch { /* l'email è un extra */ }
      return { id, mailed };
    },
    async repliesFor(slug) {
      const rows = must(await sb.rpc('pin_replies_for', { p_slug: slug })) || [];
      for (const r of rows) {
        if (r.media_path) { const x = await sb.storage.from('media').createSignedUrl(r.media_path, 3600); r.url = x.data?.signedUrl || null; }
      }
      return rows;
    },
    async myReplies() { return must(await sb.rpc('my_replies')) || []; },
    // --- foto del profilo dating (max 6, visibili solo dopo il doppio sì)
    async myDatingPhotos() {
      const u = await B.user();
      const rows = must(await sb.from('dating_photos').select('id,path,created_at').eq('user_id', u.id).order('created_at')) || [];
      return signAll(rows);
    },
    async addDatingPhoto(blob) {
      const u = await B.user();
      const path = `${u.id}/dating/${crypto.randomUUID()}.jpg`;
      must(await sb.storage.from('media').upload(path, blob, { contentType: 'image/jpeg', upsert: false }));
      const res = await sb.from('dating_photos').insert({ user_id: u.id, path });
      if (res.error) { await sb.storage.from('media').remove([path]); throw res.error; }
    },
    async removeDatingPhoto(p) {
      must(await sb.from('dating_photos').delete().eq('id', p.id));
      await sb.storage.from('media').remove([p.path]);
    },
    async datingPhotosOf(userId) { return signAll(must(await sb.rpc('dating_photos_of', { p_user: userId })) || []); },
    async replyWant(id) { return must(await sb.rpc('reply_want', { p_id: id })); },
    async replyRemove(id) {
      const path = must(await sb.rpc('reply_remove', { p_id: id }));
      if (path) await sb.storage.from('media').remove([path]);
    },
    async exhibitionsInBox(b) { return must(await sb.rpc('exhibitions_in_box', { p_min_lat: b.s, p_min_lng: b.w, p_max_lat: b.n, p_max_lng: b.e })) || []; },
    async mapContents(b) {
      const rows = must(await sb.rpc('map_contents', { p_min_lat: b.s, p_min_lng: b.w, p_max_lat: b.n, p_max_lng: b.e })) || [];
      // i miei pin li prendo sempre anche direttamente: la funzione del database ne restituisce al massimo 500 per zona
      try {
        const u = await B.user();
        const mine = must(await sb.from('contents').select('share_slug,title,media_type,lat,lng,tags,is_dating,unlock_at,hunt_step,expires_at')
          .eq('owner_id', u.id).gte('lat', b.s).lte('lat', b.n).gte('lng', b.w).lte('lng', b.e).limit(2000)) || [];
        const have = new Set(rows.map((r) => r.share_slug));
        mine.forEach((m) => { if (!have.has(m.share_slug)) rows.push({ ...m, is_owner: true, unlocked: true }); });
      } catch { /* restano quelli della funzione */ }
      // nascondo i pin scaduti (tranne i miei, che appaiono con avviso nella vista pin)
      const now = Date.now();
      return rows.filter((r) => !r.expires_at || Date.parse(r.expires_at) > now || r.is_owner);
    },
    async unlock(slug, pos, password) {
      const r = (must(await sb.rpc('unlock', {
        p_slug: slug, p_lat: pos?.lat ?? null, p_lng: pos?.lng ?? null, p_accuracy_m: pos?.acc ?? null, p_password: password || null,
      })) || [])[0] || { status: 'not_found' };
      if (r.status === 'ok' && r.media_path) {
        const s = must(await sb.storage.from('media').createSignedUrl(r.media_path, 3600));
        r.url = s.signedUrl;
      }
      return r;
    },
  };
  return B;
}

// ingresso di una mostra: 20 m prima dell'opera 1, dalla parte opposta all'opera 2 (come in exhibitions_in_box)
const artEntrance = (p1, p2) => {
  const k = 111320 * Math.cos((p1.lat * Math.PI) / 180);
  const d = p2 ? Math.hypot((p1.lat - p2.lat) * 111320, (p1.lng - p2.lng) * k) : 0;
  const g = d > 0.5 ? { lat: p1.lat + ((p1.lat - p2.lat) * 20) / d, lng: p1.lng + ((p1.lng - p2.lng) * 20) / d } : { lat: p1.lat + 20 / 111320, lng: p1.lng };
  return { ...g, s_lat: p1.lat, s_lng: p1.lng };
};
// il cartello sta dalla parte opposta all'opera 1, così non la copre
const artEntranceIcon = (x, big = true) => { const w = big ? 150 : 120, h = big ? 58 : 46, left = x.s_lng != null && x.lng < x.s_lng;
  return L.divIcon({ className: '', iconSize: [w, h], iconAnchor: [left ? w - 12 : 12, h],
  html: `<a class="artgate${big ? '' : ' sm'} ${left ? 'gl' : 'gr'}${x.kind === 'trainer' ? ' sp' : ''}" href="#/mostra/${esc(x.id)}"><span class="ag1">${x.kind === 'trainer' ? '🏋️ ' + T2('PERCORSO SPORTIVO', 'SPORT ROUTE') : '🖼️ ' + T2('INGRESSO MOSTRA', 'EXHIBITION ENTRANCE')}${x.published === false ? ' 🔒' : ''}</span><span class="ag2">${esc(x.title)}</span><span class="ag3">${esc(x.artist || '')}${x.steps ? ` · ${x.steps} ${x.kind === 'trainer' ? T2('stazioni', 'stations') : T2('opere', 'artworks')}` : ''}</span></a>` }); };

// postazione nuova di una mostra: pin nascosto «Opera N», da completare
const artTag = (a) => String(a.name || '').toLowerCase().replace(/[,;#<>"]/g, '').slice(0, 24).trim() || 'arte';
const artRow = (uid, exId, n, p, artist) => ({ id: crypto.randomUUID(), owner_id: uid, title: isTr(artist) ? `Stazione ${n}` : `Opera ${n}`, hint: null, media_type: 'text', text_body: isTr(artist) ? 'Stazione in preparazione' : 'Opera in preparazione',
  lat: p.lat, lng: p.lng, unlock_radius_m: 15, location_source: 'map', visibility: 'hidden', tags: ['arte', `art-${n}`, artTag(artist), ...(isTr(artist) ? ['sport'] : [])], exhibition_id: exId, exhibition_step: n, art: {}, replies_enabled: true });

// ======================= BACKEND: DEMO (solo su questo dispositivo) =======================
// Replica le stesse regole del server per provare il flusso senza database.
function demoBackend() {
  const K = 'ubi_demo';
  const empty = () => ({ user: null, profiles: {}, contents: [], unlocks: [] });
  let db; try { db = JSON.parse(store.get(K)) || empty(); } catch { db = empty(); }
  const save = () => store.set(K, JSON.stringify(db));
  const mem = new Map();
  const idb = () => new Promise((res, rej) => {
    const r = indexedDB.open('ubi_demo_files', 1);
    r.onupgradeneeded = () => r.result.createObjectStore('f');
    r.onsuccess = () => res(r.result); r.onerror = () => rej(r.error);
  });
  async function putBlob(id, blob) {
    mem.set(id, blob);
    try { const d = await idb(); await new Promise((res, rej) => { const t = d.transaction('f', 'readwrite'); t.objectStore('f').put(blob, id); t.oncomplete = res; t.onerror = rej; }); } catch { /* resta in memoria */ }
  }
  async function getBlob(id) {
    if (mem.has(id)) return mem.get(id);
    try { const d = await idb(); return await new Promise((res) => { const q = d.transaction('f').objectStore('f').get(id); q.onsuccess = () => res(q.result || null); q.onerror = () => res(null); }); } catch { return null; }
  }
  const sha = async (s) => [...new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const hex = (n) => [...crypto.getRandomValues(new Uint8Array(n))].map((b) => b.toString(16).padStart(2, '0')).join('');
  const canAccess = (c, u) => (u && c.owner_id === u.id) || (c.group_id ? B._groupOk(c, u) : (c.visibility === 'public' || (c.friends_only && (db.friends || []).length > 0) || (c.visibility === 'restricted' && !!u && c.recipients.includes(u.email))));
  const demoArtistOf = (a) => !!a && (!!db.admin || (!!db.user && a.user_id === db.user.id));
  // nella demo i file possono essere anche indirizzi (immagini di prova per video e presentazioni)
  const demoMediaUrl = async (c) => (!c.media_path ? null : /^(https?:|img\/|arte\/|data:)/.test(c.media_path) ? c.media_path : URL.createObjectURL(await getBlob(c.media_path) || new Blob()));
  const B = {
    demo: true,
    async init() {},
    async user() { return db.user; },
    async signUp(email, password) {
      db.accounts = db.accounts || {};
      if (db.accounts[email]) throw new Error('already_registered');
      db.accounts[email] = await sha('ubi:' + password);
      db.user = { id: 'u_' + (await sha(email)).slice(0, 16), email }; save();
      return { needsConfirm: false };
    },
    async signInPassword(email, password) {
      if (!db.accounts?.[email] || db.accounts[email] !== await sha('ubi:' + password)) throw new Error('Invalid login credentials');
      db.user = { id: 'u_' + (await sha(email)).slice(0, 16), email }; save();
    },
    async signInLink() { throw new Error('Nella demo usa email e password.'); },
    async resetPassword() { throw new Error('Nella demo il recupero password non è disponibile.'); },
    async updatePassword() {},
    async signOut() { db.user = null; save(); },
    async profile() { const p = db.profiles[db.user.id]; return p ? { ...p, id: db.user.id } : null; },
    async saveProfile(name) { db.profiles[db.user.id] = { display_name: name, privacy_version: CONFIG.PRIVACY_VERSION }; save(); },
    async listMine() { return db.contents.filter((c) => c.owner_id === db.user.id).sort((a, b) => b.created_at.localeCompare(a.created_at)); },
    async create(d) {
      const id = crypto.randomUUID(); const slug = hex(6);
      if (d.group_id && !B._groupActive(d.group_id, db.user.id)) throw new Error('Non fai parte di questo gruppo');
      if (d.file) await putBlob(id, d.file);
      db.contents.push({
        id, share_slug: slug, owner_id: db.user.id, title: d.title, hint: d.hint || null, media_type: d.media_type,
        media_path: d.file ? id : null, external_url: d.external_url || null, lat: d.lat, lng: d.lng, unlock_radius_m: d.radius,
        visibility: d.group_id ? (d.group_only ? 'hidden' : 'public') : d.visibility, friends_only: !d.group_id && !!d.friends_only, group_id: d.group_id || null, group_only: !!(d.group_id && d.group_only),
        recipients: d.group_id ? [] : d.recipients, password_hash: d.password ? await sha(d.password) : null,
        text_body: d.text_body || null, tags: d.tags || [], created_at: new Date().toISOString(),
        unlock_at: d.unlock_at || null, open_anywhere: d.group_id ? !!d.open_anywhere : !!(d.unlock_at && d.open_anywhere),
        hunt_id: d.hunt_id || null, hunt_step: d.hunt_id ? d.hunt_step : null, replies_enabled: d.replies_enabled !== false, is_dating: !!d.is_dating,
        expires_at: d.expires_at || null,
      });
      save(); return slug;
    },
    async textOf(id) { return db.contents.find((c) => c.id === id)?.text_body || ''; },
    async addPhoto(c, file, text_body) {
      const x = db.contents.find((y) => y.id === c.id); if (!x) throw new Error('Pin non trovato');
      await putBlob(x.id, file); Object.assign(x, { media_type: 'photo', media_path: x.id, text_body }); save();
    },
    async remove(c) { db.contents = db.contents.filter((x) => x.id !== c.id); save(); },
    _book() { db.book = db.book || {}; db.book[db.user.id] = db.book[db.user.id] || []; return db.book[db.user.id]; },
    async notifyFriends() { return { sent: (db.friends || []).length, skipped: 0, demo: true }; },
    async friendMailGet() { return db.friendMail !== false; },
    async friendMailSet(on) { db.friendMail = !!on; save(); },
    async notifyRecipients(slug) { const c = db.contents.find((x) => x.share_slug === slug); return { sent: (c?.recipients || []).length, skipped: 0, demo: true }; },   // simula l'invio riuscito
    async joinDating(d) { Object.assign(db.profiles[db.user.id], { dating_gender: d.gender, dating_birth_date: d.birth, dating_consent_version: CONFIG.DATING_CONSENT_VERSION }); save(); },
    async leaveDating() { db.profiles[db.user.id].dating_consent_version = null; save(); },
    // risposte nella demo: solo testo, salvate sul telefono
    async addReply(slug, d) {
      const c = db.contents.find((x) => x.share_slug === slug); if (!c || !db.user) throw new Error('Pin non trovato.');
      if (d.file) throw new Error('Nella demo si può rispondere solo con un messaggio scritto.');
      (db.replies = db.replies || []).push({ id: crypto.randomUUID(), content_id: c.id, author_id: db.user.id, author_name: db.profiles[db.user.id]?.display_name || 'Utente',
        author_gender: db.profiles[db.user.id]?.dating_gender || null, media_type: 'text', text_body: d.text, created_at: new Date().toISOString(), revealed: !c.is_dating }); save(); return { id: db.replies[db.replies.length - 1].id, mailed: false };
    },
    // nel dating: anonimi finché non scelgono entrambi «Voglio conoscerti»
    async repliesFor(slug) { const c = db.contents.find((x) => x.share_slug === slug); return c ? (db.replies || []).filter((r) => r.content_id === c.id).reverse()
      .map((r) => (r.revealed ? r : { ...r, author_name: null, author_id: null })) : []; },
    async myReplies() { return (db.replies || []).filter((r) => r.author_id === db.user?.id).map((r) => { const c = db.contents.find((x) => x.id === r.content_id) || {};
      return { ...r, share_slug: c.share_slug, title: c.title, is_dating: !!c.is_dating, owner_id: r.revealed ? c.owner_id : null, owner_name: r.revealed ? db.profiles[c.owner_id]?.display_name : null }; }); },
    async myDatingPhotos() { return []; },
    // ---------- Ubi Arte (demo)
    async artInfo(slug) {
      const c = db.contents.find((x) => x.share_slug === slug); if (!c || !c.exhibition_id) return null;
      const e = (db.exhibitions || []).find((x) => x.id === c.exhibition_id); const a = e && (db.artists || []).find((x) => x.id === e.artist_id); if (!a) return null;
      const prev = demoArtistOf(a); const u = db.user;
      if (!(canAccess(c, u) || prev)) return null;
      const full = prev || (u && (c.owner_id === u.id || db.unlocks.some((x) => x.c === c.id && x.u === u.id)));
      const all = db.contents.filter((x) => x.exhibition_id === e.id).sort((x, y) => x.exhibition_step - y.exhibition_step);
      const nx = all.find((x) => x.exhibition_step > c.exhibition_step && (canAccess(x, u) || prev));
      const art = c.art || {};
      return { exhibition: { id: e.id, title: e.title, place_name: e.place_name, shop_url: e.shop_url }, step: c.exhibition_step, steps: all.length, can_preview: prev, full: !!full,
        next: nx ? { slug: nx.share_slug, title: nx.title, step: nx.exhibition_step, lat: nx.lat, lng: nx.lng } : null,
        artist: { id: a.id, slug: a.slug, name: a.name, kind: a.kind, photo_url: a.photo_url, socials: a.socials || {}, shop_url: a.shop_url, active: a.active },
        art: full ? art : Object.fromEntries(['year', 'technique', 'size'].filter((k) => art[k]).map((k) => [k, art[k]])) };
    },
    async artPreview(slug) {
      const c = db.contents.find((x) => x.share_slug === slug); const e = c && (db.exhibitions || []).find((x) => x.id === c.exhibition_id);
      const a = e && (db.artists || []).find((x) => x.id === e.artist_id);
      if (!a || !demoArtistOf(a)) return { status: 'not_allowed' };
      return { status: 'ok', external_url: c.external_url, text_body: c.text_body, url: await demoMediaUrl(c) };
    },
    async artistPage(slug) {
      const a = (db.artists || []).find((x) => x.slug === slug); if (!a || !(a.active || demoArtistOf(a))) return null;
      const me = demoArtistOf(a);
      const exs = (db.exhibitions || []).filter((e) => e.artist_id === a.id && (e.published || me)).map((e) => {
        const st = db.contents.filter((x) => x.exhibition_id === e.id).sort((x, y) => x.exhibition_step - y.exhibition_step);
        return { id: e.id, title: e.title, subtitle: e.subtitle, place_name: e.place_name, published: !!e.published, steps: st.length, lat: st[0]?.lat ?? null, lng: st[0]?.lng ?? null };
      });
      const { user_id: _u, ...pub } = a;
      return { artist: pub, is_me: me, exhibitions: exs, places: (db.places || []).filter((p) => p.artist_id === a.id),
        reviews: (db.replies || []).filter((r) => r.is_public && db.contents.some((c) => c.id === r.content_id && (db.exhibitions || []).some((e) => e.id === c.exhibition_id && e.artist_id === a.id))).length };
    },
    async artistsList() {
      return (db.artists || []).filter((a) => a.active || demoArtistOf(a)).map((a) => ({ slug: a.slug, name: a.name, kind: a.kind, tagline: a.tagline, photo_url: a.photo_url,
        exhibitions: (db.exhibitions || []).filter((e) => e.artist_id === a.id && e.published).length }));
    },
    async exhibitionView(id) {
      const e = (db.exhibitions || []).find((x) => x.id === id); if (!e) return null;
      const a = (db.artists || []).find((x) => x.id === e.artist_id); const mine = demoArtistOf(a) || e.owner_id === db.user?.id;
      if (!((e.published && a.active) || mine)) return null;
      const u = db.user;
      return { exhibition: e, mine, artist: { id: a.id, kind: a.kind, slug: a.slug, name: a.name, photo_url: a.photo_url, socials: a.socials || {}, shop_url: a.shop_url },
        stops: db.contents.filter((c) => c.exhibition_id === e.id && (canAccess(c, u) || mine)).sort((x, y) => x.exhibition_step - y.exhibition_step)
          .map((c) => ({ slug: c.share_slug, title: c.title, step: c.exhibition_step, lat: c.lat, lng: c.lng, ready: !!c.media_path, visibility: c.visibility, unlocked: !!u && db.unlocks.some((x) => x.c === c.id && x.u === u.id) })) };
    },
    artClick(artist, kind, slug) { (db.clicks = db.clicks || []).push({ artist_id: artist, kind, slug, at: new Date().toISOString() }); save(); },
    async replySetPublic(id, on) { const r = (db.replies || []).find((x) => x.id === id && x.author_id === db.user?.id); if (r) { r.is_public = on; save(); } },
    async artistReviews(slug) {
      const a = (db.artists || []).find((x) => x.slug === slug); if (!a) return [];
      return (db.replies || []).filter((r) => r.is_public).map((r) => { const c = db.contents.find((x) => x.id === r.content_id); const e = c && (db.exhibitions || []).find((x) => x.id === c.exhibition_id);
        return e && e.artist_id === a.id ? { author: r.author_name || 'Utente Ubi', media_type: r.media_type, text_body: r.text_body, created_at: r.created_at, title: c.title, place_name: e.place_name } : null; })
        .filter(Boolean).reverse();
    },
    async artStats(id) {
      const a = (db.artists || []).find((x) => x.id === id); if (!a || !demoArtistOf(a)) throw new Error('not_allowed');
      const out = [];
      (db.exhibitions || []).filter((e) => e.artist_id === id).forEach((e) => db.contents.filter((c) => c.exhibition_id === e.id).sort((x, y) => x.exhibition_step - y.exhibition_step).forEach((c) => out.push({
        exhibition_id: e.id, exhibition: e.title, place_name: e.place_name, step: c.exhibition_step, slug: c.share_slug, title: c.title,
        unlocks: db.unlocks.filter((x) => x.c === c.id && x.u !== c.owner_id && x.u !== a.user_id).length + (c.demo_unlocks || 0),
        replies: (db.replies || []).filter((r) => r.content_id === c.id).length + (c.demo_replies || 0),
        public_reviews: (db.replies || []).filter((r) => r.content_id === c.id && r.is_public).length + (c.demo_reviews || 0),
        signups: Object.values(db.profiles).filter((p) => p.signup_slug === c.share_slug).length + (c.demo_signups || 0) })));
      return out;
    },
    async artClickStats(id) {
      const by = {}; (db.clicks || []).filter((k) => k.artist_id === id).forEach((k) => { by[k.kind] = by[k.kind] || { kind: k.kind, clicks: 0, last_30_days: 0 }; by[k.kind].clicks++; by[k.kind].last_30_days++; });
      return Object.values(by);
    },
    async artPageSignups(id) { const a = (db.artists || []).find((x) => x.id === id); return a ? Object.values(db.profiles).filter((p) => p.signup_slug === 'artista:' + a.slug).length + (a.demo_page_signups || 0) : 0; },
    async myArtists() { return (db.artists || []).filter((a) => demoArtistOf(a)).map((a) => ({ id: a.id, slug: a.slug, name: a.name })); },
    async artPlaces(id) { return (db.places || []).filter((p) => p.artist_id === id); },
    async artPlaceSave(p) { (db.places = db.places || []).push({ id: crypto.randomUUID(), ...p }); save(); },
    async artPlaceDelete(id) { db.places = (db.places || []).filter((p) => p.id !== id); save(); },
    async adminArtists() { return db.artists || []; },
    async adminArtistSave(a) {
      db.artists = db.artists || [];
      if (a.id) { Object.assign(db.artists.find((x) => x.id === a.id), a); save(); return a.id; }
      const id = crypto.randomUUID(); db.artists.push({ ...a, id }); save(); return id;
    },
    async adminArtistSetUser(id, email) { const a = (db.artists || []).find((x) => x.id === id); if (a && email === db.user?.email) { a.user_id = db.user.id; save(); return true; } return false; },
    async pinsByTag(tag) { return db.contents.filter((c) => (c.tags || []).includes(tag) && c.visibility === 'public'); },
    async exhibitionStops(id) { return db.contents.filter((c) => c.exhibition_id === id).sort((x, y) => x.exhibition_step - y.exhibition_step); },
    async exhibitionCreate({ artist, title, subtitle, place_name, intro, points }) {
      const e = { id: crypto.randomUUID(), artist_id: artist.id, owner_id: db.user.id, title, subtitle, place_name, intro, published: false, created_at: new Date().toISOString() };
      (db.exhibitions = db.exhibitions || []).push(e);
      points.forEach((p, i) => db.contents.push({ ...artRow(db.user.id, e.id, i + 1, p, artist), share_slug: hex(5), recipients: [], created_at: new Date().toISOString() }));
      save(); return e;
    },
    async exhibitionAddStop(e, p, artist) { const n = db.contents.filter((c) => c.exhibition_id === e.id).length + 1; db.contents.push({ ...artRow(db.user.id, e.id, n, p, artist), share_slug: hex(5), recipients: [], created_at: new Date().toISOString() }); save(); },
    async exhibitionPreviewGet(id) { return (db.previews || {})[id] || null; },
    async exhibitionPreviewSet(id, on) { db.previews = db.previews || {}; if (on) db.previews[id] = [...crypto.getRandomValues(new Uint8Array(12))].map((x) => x.toString(16).padStart(2, '0')).join(''); else delete db.previews[id]; save(); return db.previews[id] || null; },
    async exhibitionByToken(token) {
      const id = Object.keys(db.previews || {}).find((k) => db.previews[k] === token); if (!id) return null;
      const e = db.exhibitions.find((x) => x.id === id), a = db.artists.find((x) => x.id === e.artist_id);
      const stops = await Promise.all(db.contents.filter((c) => c.exhibition_id === id).sort((x, y) => x.exhibition_step - y.exhibition_step)
        .map(async (c) => ({ step: c.exhibition_step, title: c.title, text: c.text_body, art: c.art || {}, media_type: c.media_type, url: await demoMediaUrl(c), lat: c.lat, lng: c.lng })));
      return { exhibition: e, artist: a, stops };
    },
    async exhibitionShop(id, url) { const e = db.exhibitions.find((x) => x.id === id); if (e) { e.shop_url = url || null; save(); } },
    async exhibitionPublish(id, on) { const e = db.exhibitions.find((x) => x.id === id); e.published = on; db.contents.forEach((c) => { if (c.exhibition_id === id) c.visibility = on ? 'public' : 'hidden'; }); save(); },
    async artStopSave(c, d, file) {
      const x = db.contents.find((y) => y.id === c.id); Object.assign(x, { title: d.title, text_body: d.text_body, art: d.art, lat: d.lat, lng: d.lng, unlock_radius_m: d.radius });
      if (file) { const key = 'opera-' + x.id + '-' + Date.now(); await putBlob(key, file); Object.assign(x, { media_type: 'photo', media_path: key }); }
      save();
    },
    async exhibitionClone(e, stops, { title, place_name, points }) {
      const ne = { ...e, id: crypto.randomUUID(), title, place_name, source_id: e.id, published: false, owner_id: db.user.id, created_at: new Date().toISOString() };
      db.exhibitions.push(ne);
      stops.forEach((c, i) => db.contents.push({ ...c, id: crypto.randomUUID(), share_slug: hex(5), exhibition_id: ne.id, visibility: 'hidden', lat: points[i].lat, lng: points[i].lng, recipients: [], owner_id: db.user.id }));
      save(); return ne;
    },
    // candidature (demo: foto salvate come immagini nel telefono)
    async artRequestMine(sport = false) { return (db.requests || []).filter((r) => r.user_id === db.user?.id && (r.kind === 'trainer') === !!sport).slice(-1)[0] || null; },
    async artRequestSend(d) {
      const toUrl = (b) => new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(b); });
      const { portrait, works, ...rest } = d;
      (db.requests = db.requests || []).push({ ...rest, id: crypto.randomUUID(), user_id: db.user.id, status: 'nuova', created_at: new Date().toISOString(),
        portrait_url: portrait ? await toUrl(portrait) : null, works: await Promise.all(works.map(async (w) => ({ title: w.title, url: await toUrl(w.blob) }))) }); save();
    },
    async adminArtRequests() { return [...(db.requests || [])].reverse(); },
    async adminArtRequestSet(id, patch) { Object.assign((db.requests || []).find((r) => r.id === id) || {}, patch); save(); },
    async creatorMine() { return (db.creators || []).find((r) => r.user_id === db.user?.id) || null; },
    async creatorSend(d) { (db.creators = db.creators || []).push({ ...d, id: crypto.randomUUID(), user_id: db.user.id, status: 'nuova', created_at: new Date().toISOString() }); save(); },
    async creatorStats() { const r = (db.creators || []).find((x) => x.user_id === db.user?.id && x.status === 'attivo'); if (!r) throw new Error('Il tuo spazio creator non è attivo');
      return { followers: 12, visits_total: 87, visits_30: 40, page_signups: 3, pins: (db.contents || []).filter((c) => c.owner_id === db.user.id && c.visibility === 'public').map((c, i) => ({ slug: c.share_slug, title: c.title, aperture: 30 - i * 7, sblocchi: 9 - i * 2, iscritti: 2 })) }; },
    async trackCreatorVisit() {},
    async creatorSeries() { const days = []; for (let i = 29; i >= 0; i--) { const d = new Date(Date.now() - i * 864e5), k = 29 - i; days.push({ d: d.toISOString().slice(0, 10), visite: 2 + (k * 7) % 5 + (k > 18 ? 3 : 0), aperture: 4 + (k * 5) % 7 + (k > 15 ? 4 : 0), sblocchi: (k * 3) % 4 + (k > 20 ? 2 : 0), risposte: k % 6 === 0 ? 1 : 0, follower: k % 3 === 0 ? 1 : 0 }); }
      return { days, pins: (db.contents || []).filter((c) => c.owner_id === db.user.id && c.visibility === 'public').map((c) => ({ slug: c.share_slug, title: c.title, s: days.map((x, j) => (j * 3 + c.title.length) % 5) })) }; },
    async creatorFollowersSet(f, pub) { const r = (db.creators || []).find((x) => x.user_id === db.user?.id); if (!r) throw new Error('Non hai una candidatura creator'); if (JSON.stringify(r.followers || {}) !== JSON.stringify(f)) r.followers_verified = false; r.followers = f; r.followers_public = !!pub; r.followers_at = new Date().toISOString(); save(); },
    async creatorCityRequest(c) { const r = (db.creators || []).find((x) => x.user_id === db.user?.id && x.status === 'attivo'); if (!r) throw new Error('Il tuo spazio creator non è attivo'); r.city_request = c; r.city_request_at = new Date().toISOString(); save(); },
    async creatorPublic(slug) { const r = (db.creators || []).find((x) => x.slug === String(slug).toLowerCase() && x.status === 'attivo'); return r ? { user_id: r.user_id, nickname: r.nickname, kind: r.kind, city: r.city, website: r.website, socials: r.socials, bio: r.bio, photo_url: r.photo_url || null, slug: r.slug, followers: r.followers_public ? (r.followers || {}) : null, followers_verified: !!r.followers_verified, followers_at: r.followers_at || null } : null; },
    async adminCreators() { return [...(db.creators || [])].reverse(); },
    async adminCreatorSet(id, patch) { Object.assign((db.creators || []).find((r) => r.id === id) || {}, patch); save(); },
    async cityLimits() { if (!db.cityLimits) db.cityLimits = [{ city_key: 'milano', label: 'Milano', max_n: 30 }, { city_key: 'roma', label: 'Roma', max_n: 60 }, { city_key: 'bergamo', label: 'Bergamo', max_n: 20 }]; return db.cityLimits; },
    async cityLimitSet(label, n) { const k = label.trim().toLowerCase(); db.cityLimits = (await B.cityLimits()).filter((x) => x.city_key !== k).concat([{ city_key: k, label: label.trim(), max_n: n }]); save(); },
    async cityLimitDel(key) { db.cityLimits = (await B.cityLimits()).filter((x) => x.city_key !== key); save(); },
    async listHunts() { return (db.hunts || []).filter((h) => h.owner_id === db.user?.id); },
    async getHunt(id) { return (db.hunts || []).find((h) => h.id === id) || null; },
    async createHunt(h) { const x = { id: crypto.randomUUID(), owner_id: db.user.id, created_at: new Date().toISOString(), ...h }; (db.hunts = db.hunts || []).push(x); save(); return x; },
    async deleteHunt(id) { db.hunts = (db.hunts || []).filter((h) => h.id !== id); db.contents.forEach((c) => { if (c.hunt_id === id) { c.hunt_id = null; c.hunt_step = null; } }); save(); },
    ...demoGifts(() => db, save),
    ...demoGroups(() => db, save),
    async huntSteps(id) { return db.contents.filter((c) => c.hunt_id === id).sort((a, b) => a.hunt_step - b.hunt_step).map((c) => ({ share_slug: c.share_slug, title: c.title, hunt_step: c.hunt_step, lat: c.lat, lng: c.lng })); },
    async duplicateHunt(id, { title, dlat, dlng }) {
      const h = await B.getHunt(id); const nh = await B.createHunt({ title, prize: h.prize, max_winners: h.max_winners });
      db.contents.filter((c) => c.hunt_id === id).forEach((c) => db.contents.push({ ...c, id: crypto.randomUUID(), share_slug: Math.random().toString(16).slice(2, 14),
        hunt_id: nh.id, lat: c.lat + dlat, lng: c.lng + dlng, created_at: new Date().toISOString() }));
      save(); return nh;
    },
    async clonePin(slug, { title, lat, lng, tags, extra }) {
      const c = db.contents.find((x) => x.share_slug === slug); if (!c) throw new Error('Pin non trovato.');
      const n = { ...c, id: crypto.randomUUID(), share_slug: Math.random().toString(16).slice(2, 14), ...(extra || {}), title: title || c.title, tags: tags || c.tags, lat, lng,
        hunt_id: null, hunt_step: null, parent_id: null, created_at: new Date().toISOString() };
      db.contents.push(n); save(); return { slug: n.share_slug, id: n.id };
    },
    // --- Amici (demo): un solo utente, quindi l'invito di un altro codice crea l'amica «Marta»
    async friendMyCode() { db.profiles[db.user.id] = db.profiles[db.user.id] || {}; const pr = db.profiles[db.user.id];
      if (!pr.friend_code) { pr.friend_code = Math.random().toString(16).slice(2, 14).padEnd(12, '0'); save(); } return pr.friend_code; },
    async friendInviteInfo(code) { return code && /^[a-f0-9]{12}$/.test(code) ? 'Marta' : null; },
    async friendAccept(code) {
      if (!code || !/^[a-f0-9]{12}$/.test(code)) return { status: 'not_found', name: null };
      if (code === (db.profiles[db.user.id] || {}).friend_code) return { status: 'self', name: 'Tu' };
      db.friends = db.friends || [];
      if (db.friends.some((f) => f.code === code)) return { status: 'already', name: 'Marta' };
      db.friends.push({ code, user_id: 'f_' + code, name: 'Marta', since: new Date().toISOString() }); save(); return { status: 'ok', name: 'Marta' };
    },
    async friendList() { return [...(db.friends || [])]; },
    async friendRemove(id) { db.friends = (db.friends || []).filter((f) => f.user_id !== id); save(); },
    async friendRequestFromPin() { return 'sent'; },
    async followInfo(id) { const f = db.follows || []; return { followers: id === db.user?.id ? 0 : 12, following: f.includes(id) }; },
    async followSet(id, on) { db.follows = (db.follows || []).filter((x) => x !== id); if (on) db.follows.push(id); save(); },
    async followFeed() { return (db.follows || []).length ? [{ share_slug: 'demo', title: 'Tramonto dal molo', media_type: 'photo', created_at: new Date().toISOString(), owner_id: db.follows[0], owner_name: 'Creator', lat: 45.69, lng: 9.67 }] : []; },
    async reportCreate(kind, slug, user, reason, link) { (db.reports = db.reports || []).push({ id: crypto.randomUUID(), kind, target_slug: slug, target_user: user, reason, link_url: link || null, status: 'open', created_at: new Date().toISOString() }); save(); },
    async adminReports(st) { return (db.reports || []).filter((r) => r.status === (st || 'open')).map((r) => ({ ...r, target_name: 'Utente', reporter_name: 'Tu', n_target: 1 })); },
    async adminReportDone(id) { (db.reports || []).forEach((r) => { if (r.id === id) r.status = 'done'; }); save(); },
    async followList() { return (db.follows || []).map((id) => ({ user_id: id, name: db.profiles[id]?.display_name || 'Creator', followers: 12 })); },
    async friendRequestsIn() { return db.friendReq || (db.friendReq = [{ user_id: 'r_demo', name: 'Luca' }]); },
    async friendRequestAnswer(id, ok) { const r = (db.friendReq || []).find((x) => x.user_id === id); db.friendReq = (db.friendReq || []).filter((x) => x.user_id !== id);
      if (ok && r) (db.friends = db.friends || []).push({ user_id: id, name: r.name, since: new Date().toISOString() }); save(); },
    async huntWinners() { return []; },
    async huntRedeem() { return { status: 'not_found' }; },
    async myHuntPrize(slug) {   // demo: stessa logica del database, codice salvato sul telefono
      const c = db.contents.find((x) => x.share_slug === slug); if (!c || !c.hunt_id || !db.user) return null;
      if (!db.unlocks.some((x) => x.c === c.id && x.u === db.user.id)) return null;
      const steps = db.contents.filter((x) => x.hunt_id === c.hunt_id).length, h = (db.hunts || []).find((x) => x.id === c.hunt_id) || {};
      const base = { steps, is_last: c.hunt_step === steps, prize: h.prize || '', hunt_title: h.title || c.hunt_title || '' };
      if (!base.is_last) return base;
      db.huntCodes = db.huntCodes || {}; const k = `${c.hunt_id}:${db.user.id}`;
      if (!db.huntCodes[k]) { db.huntCodes[k] = Math.random().toString(36).slice(2, 8).toUpperCase(); save(); }
      return { ...base, code: db.huntCodes[k], redeemed_at: null };
    },
    async isAdmin() { return !!db.admin; },
    // banner nella demo: salvati sul telefono, immagine come dataURL
    async listAds() { return [...(db.ads || [])]; },
    async saveAd(a) { db.ads = db.ads || []; const o = db.ads.find((x) => x.id === a.id);
      if (o) Object.assign(o, a); else db.ads.push({ ...a, id: crypto.randomUUID(), created_at: new Date().toISOString() }); save(); },
    async deleteAd(id) { db.ads = (db.ads || []).filter((x) => x.id !== id); save(); },
    async uploadAdImage(blob) { return new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(blob); }); },
    async uploadAdMedia(blob) { return B.uploadAdImage(blob); },
    async adminUsers() { return []; },
    async refClick(code) { db.refs = db.refs || {}; const r = db.refs[code]; if (r && r.active !== false) { r.clicks = (r.clicks || 0) + 1; save(); } },
    async refClaim(code) { const r = (db.refs || {})[code]; if (!r || r.active === false || db.refClaimed) return false; db.refClaimed = code; r.iscritti = (r.iscritti || 0) + 1; save(); return true; },
    async assistantAsk() { return null; },
    async assistantVoice() { return null; },
    async reminderOptin(email) { db.reminders = db.reminders || {}; db.reminders[email] = Date.now(); save(); },
    async reminderCancel(email) { if (db.reminders) { delete db.reminders[email]; save(); } },
    async funnel(step) { db.funnel = db.funnel || {}; db.funnel[step] = (db.funnel[step] || 0) + 1; save(); },
    async adminFunnel() { const f = db.funnel || {}; return ['apre', 'email', 'password', 'invio'].map((s) => ({ step: s, n: f[s] || 0 })).concat([{ step: 'iscritti', n: Object.keys(db.profiles || {}).length }]); },
    async adminRefList() { return Object.values(db.refs || {}).map((r) => ({ clicks: 0, iscritti: 0, verificati: 0, attivi14: 0, cost_eur: 0, active: true, created_at: new Date().toISOString(), ...r })); },
    async adminRefSave(r) { db.refs = db.refs || {}; db.refs[r.code] = { ...(db.refs[r.code] || {}), ...r, active: r.active !== false }; save(); },
    async adminBanUser() {}, async adminUnbanUser() {}, async adminDeleteUserContent() { return 0; },
    async adminPinStats() { return []; },
    async trackVisit() {},
    async huntStats() { return null; },
    async setSignupSource() {},
    async pinBusiness(slug) { const c = db.contents.find((x) => x.share_slug === slug); const b = c && c.business_id && (db.biz || []).find((x) => x.id === c.business_id && x.enabled !== false);
      return b ? { business_id: b.id, name: b.name, logo_url: b.logo_url || null, category: b.category || null } : null; },
    async pinLogos(slugs) { return db.contents.filter((c) => slugs.includes(c.share_slug) && c.business_id).map((c) => ({ slug: c.share_slug, logo_url: ((db.biz || []).find((b) => b.id === c.business_id) || {}).logo_url || null })).filter((x) => x.logo_url); },
    async myCustomerAnswer(bid) { return ((db.cust || {})[db.user?.id] || {})[bid] || null; },
    async setCustomerAnswer(bid, a) { if (!db.user) throw new Error('Accesso richiesto'); db.cust = db.cust || {}; const m = (db.cust[db.user.id] = db.cust[db.user.id] || {}); if (!m[bid]) m[bid] = a; save(); },
    async adminSetPinBusiness(slug, bid) { const c = db.contents.find((x) => x.share_slug === slug); if (!c) throw new Error('Pin non trovato'); c.business_id = bid || null; save(); },
    async adminBusinessPins(bid) { return db.contents.filter((c) => c.business_id === bid).map((c) => ({ slug: c.share_slug, titolo: c.title, sblocchi: (db.unlocks || []).filter((u) => u.c === c.id).length })); },
    async adminCustomerStats() { const out = {}; Object.values(db.cust || {}).forEach((m) => Object.entries(m).forEach(([bid, a]) => { const o = (out[bid] = out[bid] || { business_id: bid, abituali: 0, occasionali: 0, nuovi: 0, non_detto: 0 }); o[{ abituale: 'abituali', occasionale: 'occasionali', nuovo: 'nuovi', nd: 'non_detto' }[a]]++; })); return Object.values(out); },
    async adminSetPlan() {},
    async myQuota() { return null; },
    async adminId() { return null; },
    async addDatingPhoto() { throw new Error('Le foto dating non sono disponibili nella demo.'); },
    async removeDatingPhoto() {},
    async datingPhotosOf() { return []; },
    async replyWant(id) {
      const r = (db.replies || []).find((x) => x.id === id); if (!r) return false;
      const c = db.contents.find((x) => x.id === r.content_id);
      if (c && c.owner_id === db.user.id) r.owner_wants = true; else r.author_wants = true;
      r.revealed = !!(r.owner_wants && r.author_wants); save(); return r.revealed;
    },
    async replyRemove() {},
    async listContacts() { return [...B._book()].sort((a, b) => a.name.localeCompare(b.name)); },
    async saveContact(c) {
      const bk = B._book();
      if (bk.some((x) => x.email === c.email && x.id !== c.id)) throw new Error('duplicate key value violates unique constraint');
      if (c.id) Object.assign(bk.find((x) => x.id === c.id), { name: c.name, email: c.email, groups: c.groups || [] });
      else bk.push({ id: crypto.randomUUID(), name: c.name, email: c.email, groups: c.groups || [] });
      save();
    },
    async deleteContact(id) { db.book[db.user.id] = B._book().filter((x) => x.id !== id); save(); },
    avatarUrl(path) { return path || null; },   // nella demo la foto è salvata come dataURL
    async saveMyProfile(d) {
      const p = db.profiles[db.user.id];
      let avatar_path = p.avatar_path || null;
      if (d.avatarBlob) avatar_path = await new Promise((res) => { const r = new FileReader(); r.onload = () => res(r.result); r.readAsDataURL(d.avatarBlob); });
      else if (d.removeAvatar) avatar_path = null;
      Object.assign(p, { display_name: d.display_name, bio: d.bio || null, contact_website: d.website || null, contact_instagram: d.instagram || null,
        contact_whatsapp: d.whatsapp || null, contact_email: d.email || null, avatar_path });
      save();
    },
    _canContact(other) {
      const u = db.user; if (!u || other === u.id) return false;
      db.messages = db.messages || [];
      return db.contents.some((c) => c.owner_id === other && canAccess(c, u)) || db.messages.some((m) => m.s === other && m.r === u.id);
    },
    async getAuthor(id) {
      const p = db.profiles[id]; const me = db.user.id === id;
      if (!p || !(me || B._canContact(id))) return null;
      return { id, display_name: p.display_name, bio: p.bio, website: p.contact_website, instagram: p.contact_instagram,
        whatsapp: p.contact_whatsapp, email: p.contact_email, can_message: B._canContact(id), is_me: me, avatar_path: p.avatar_path };
    },
    async authorPins(id) {
      return db.contents.filter((c) => c.owner_id === id && canAccess(c, db.user)).sort((a, b) => b.created_at.localeCompare(a.created_at))
        .map((c) => ({ share_slug: c.share_slug, title: c.title, media_type: c.media_type, tags: c.tags || [], created_at: c.created_at }));
    },
    async unreadCount() { db.messages = db.messages || []; return db.messages.filter((m) => m.r === db.user.id && !m.read).length; },
    async conversations() {
      db.messages = db.messages || []; const me = db.user.id; const map = new Map();
      db.messages.filter((m) => m.s === me || m.r === me).forEach((m) => {
        const o = m.s === me ? m.r : m.s;
        const c = map.get(o) || { other_id: o, other_name: db.profiles[o]?.display_name, unread: 0 };
        c.last_body = m.body; c.last_at = m.at; c.last_from_me = m.s === me; if (m.r === me && !m.read) c.unread++;
        map.set(o, c);
      });
      return [...map.values()].sort((a, b) => b.last_at.localeCompare(a.last_at));
    },
    async thread(o) {
      const me = db.user.id; db.messages = db.messages || [];
      return db.messages.filter((m) => (m.s === me && m.r === o) || (m.s === o && m.r === me))
        .map((m) => ({ sender_id: m.s, recipient_id: m.r, body: m.body, created_at: m.at, content_id: m.c }));
    },
    async markRead(o) { (db.messages || []).forEach((m) => { if (m.r === db.user.id && m.s === o) m.read = true; }); save(); },
    async sendMessage(o, body, cid) {
      if (!B._canContact(o)) throw new Error('Non puoi scrivere a questo utente.');
      db.messages.push({ s: db.user.id, r: o, body, c: cid || null, at: new Date().toISOString() }); save();
    },
    async getForEdit(slug) {
      const c = db.contents.find((x) => x.share_slug === slug && x.owner_id === db.user.id);
      return c ? { ...c, has_password: !!c.password_hash, duration_seconds: c.duration_seconds ?? null } : null;
    },
    async update(old, d) {
      const c = db.contents.find((x) => x.id === old.id); if (!c) throw new Error('Contenuto non trovato');
      const kindIsFile = ['photo', 'video', 'audio'].includes(d.media_type);
      if (d.file) { await putBlob(c.id + ':' + Date.now(), d.file); c.media_path = [...mem.keys()].pop(); }
      else if (!kindIsFile) c.media_path = null;
      Object.assign(c, {
        title: d.title, hint: d.hint || null, media_type: d.media_type,
        external_url: d.external_url || null, text_body: d.media_type === 'text' ? d.text_body : (kindIsFile ? c.text_body : null),
        lat: d.lat, lng: d.lng, unlock_radius_m: d.radius, tags: d.tags || [],
        visibility: d.group_id ? (d.group_only ? 'hidden' : 'public') : d.visibility, friends_only: !d.group_id && !!d.friends_only, group_id: d.group_id || null, group_only: !!(d.group_id && d.group_only),
        open_anywhere: d.group_id ? !!d.open_anywhere : c.open_anywhere && !!c.unlock_at,
        recipients: !d.group_id && d.visibility === 'restricted' ? d.recipients : [],
      });
      if (d.passwordAction === 'set') c.password_hash = await sha(d.password);
      if (d.passwordAction === 'remove') c.password_hash = null;
      save(); return c.share_slug;
    },
    async exhibitionsInBox(b) {
      const u = db.user, out = [];
      for (const e of db.exhibitions || []) {
        const a = (db.artists || []).find((x) => x.id === e.artist_id) || {};
        const mine = u && (e.owner_id === u.id || a.user_id === u.id || db.admin);
        if (!((e.published && a.active) || mine)) continue;
        const st = db.contents.filter((c) => c.exhibition_id === e.id).sort((x, y) => x.exhibition_step - y.exhibition_step);
        if (!st.length) continue;
        const ent = artEntrance(st[0], st[1]);
        if (st[0].lat < b.s - 0.01 || st[0].lat > b.n + 0.01 || st[0].lng < b.w - 0.01 || st[0].lng > b.e + 0.01) continue;
        out.push({ id: e.id, title: e.title, place_name: e.place_name, artist: a.name, steps: st.length, kind: a.kind, published: !!(e.published && a.active), ...ent });
      }
      return out;
    },
    async mapContents(b) {
      const u = db.user;
      const now = Date.now();
      return db.contents.filter((c) => canAccess(c, u) && c.lat >= b.s && c.lat <= b.n && c.lng >= b.w && c.lng <= b.e && (!c.expires_at || Date.parse(c.expires_at) > now || c.owner_id === u?.id))
        .map((c) => ({ share_slug: c.share_slug, title: c.title, media_type: c.media_type, lat: c.lat, lng: c.lng,
          is_owner: c.owner_id === u.id, unlocked: db.unlocks.some((x) => x.c === c.id && x.u === u.id), tags: c.tags || [], hunt_step: c.hunt_step || null,
          is_dating: !!c.is_dating, gender: c.is_dating ? db.profiles[c.owner_id]?.dating_gender || null : null }));
    },
    async teaser(slug) {
      const u = db.user; const c = db.contents.find((x) => x.share_slug === slug);
      if (!c || !canAccess(c, u)) return null;
      return {
        id: c.id, title: c.title, hint: c.hint, media_type: c.media_type, lat: c.lat, lng: c.lng, unlock_radius_m: c.unlock_radius_m,
        requires_password: !!c.password_hash, is_owner: !!u && c.owner_id === u.id,
        already_unlocked: !!u && db.unlocks.some((x) => x.c === c.id && x.u === u.id),
        author: db.profiles[c.owner_id]?.display_name || null, tags: c.tags || [],
        author_id: c.owner_id, author_avatar: db.profiles[c.owner_id]?.avatar_path || null,
        unlock_at: c.unlock_at || null, open_anywhere: !!c.open_anywhere, hunt_id: c.hunt_id || null,
        hunt_step: c.hunt_step || null, hunt_steps: c.hunt_id ? db.contents.filter((x) => x.hunt_id === c.hunt_id).length : null,
        hunt_title: c.hunt_title || null, hunt_locked: false,
        is_dating: !!c.is_dating, gender: c.is_dating ? db.profiles[c.owner_id]?.dating_gender || null : null,
        i_am_dating: !!u && isDating(db.profiles[u.id]),
        replies_enabled: c.replies_enabled !== false, i_replied: (db.replies || []).some((r) => r.content_id === c.id && r.author_id === db.user?.id),
        expires_at: c.expires_at || null, created_at: c.created_at || null,
      };
    },
    async routeGet(slug) { const db_ = db; const r = (db_.routes || []).find((x) => x.slug === String(slug).toLowerCase()); if (!r) return null; const cr = (db_.creators || []).find((c) => c.user_id === r.owner_id && c.status === 'attivo'); if (!cr) return null;
      if (!r.published && r.owner_id !== db_.user?.id) return null;
      return { id: r.id, slug: r.slug, title: r.title, intro: r.intro, city: r.city, published: r.published, is_owner: r.owner_id === db_.user?.id, creator: { nickname: cr.nickname, slug: cr.slug, photo_url: cr.photo_url || null },
        stops: (db_.route_stops || []).filter((s) => s.route_id === r.id).sort((a, b) => a.position - b.position).map((s) => { const c = db_.contents.find((x) => x.id === s.content_id); return c ? { slug: c.share_slug, title: c.title, media_type: c.media_type, lat: c.lat, lng: c.lng, note: s.note, pos: s.position } : null; }).filter(Boolean) }; },
    async creatorRoutesPublic(slug) { const cr = (db.creators || []).find((c) => c.slug === String(slug).toLowerCase() && c.status === 'attivo'); if (!cr) return [];
      return (db.routes || []).filter((r) => r.owner_id === cr.user_id && r.published).map((r) => ({ slug: r.slug, title: r.title, city: r.city, stops: (db.route_stops || []).filter((s) => s.route_id === r.id).length })); },
    async routeMine() { return (db.routes || []).filter((r) => r.owner_id === db.user.id).map((r) => ({ ...r, stops: (db.route_stops || []).filter((s) => s.route_id === r.id).length })); },
    async routeLoad(id) { const r = (db.routes || []).find((x) => x.id === id); if (!r) return null; return { ...r, stops: (db.route_stops || []).filter((s) => s.route_id === id).sort((a, b) => a.position - b.position).map((s) => ({ content_id: s.content_id, position: s.position, note: s.note })) }; },
    async routeSave(d) { db.routes = db.routes || []; db.route_stops = db.route_stops || []; let r = d.id ? db.routes.find((x) => x.id === d.id) : null;
      if (!r) { r = { id: crypto.randomUUID(), slug: d.slug, owner_id: db.user.id, created_at: new Date().toISOString() }; db.routes.push(r); }
      Object.assign(r, { title: d.title, intro: d.intro || null, city: d.city || null, published: !!d.published });
      db.route_stops = db.route_stops.filter((s) => s.route_id !== r.id).concat(d.stops.map((x, i) => ({ route_id: r.id, content_id: x.content_id, position: i + 1, note: x.note || null }))); save(); return r.id; },
    async routeDelete(id) { db.routes = (db.routes || []).filter((r) => r.id !== id); db.route_stops = (db.route_stops || []).filter((s) => s.route_id !== id); save(); },
    async trackShare(kind, ch, ref) { const x = (db.shares = db.shares || []); x.push({ kind, ch, ref, d: new Date().toISOString().slice(0, 10) }); save(); },
    async creatorShares() { return [{ channel: 'wa', tap30: 14, open30: 31, tap: 20, open: 44 }, { channel: 'ig', tap30: 9, open30: 12, tap: 11, open: 15 }, { channel: 'fb', tap30: 3, open30: 4, tap: 3, open: 4 }]; },
    async cashierShares() { return { status: 'ok', channels: [{ channel: 'wa', tap30: 8, open30: 17, tap: 8, open: 17 }, { channel: 'tg', tap30: 2, open30: 3, tap: 2, open: 3 }] }; },
    async adminShareStats() { const days = []; for (let i = 29; i >= 0; i--) { const k = 29 - i; days.push({ d: new Date(Date.now() - i * 864e5).toISOString().slice(0, 10), tap: 3 + (k * 5) % 7, open: 8 + (k * 3) % 9 + (k > 15 ? 5 : 0) }); }
      return { channels: [{ channel: 'wa', tap30: 120, open30: 260, tap: 140, open: 300 }, { channel: 'ig', tap30: 70, open30: 90, tap: 80, open: 100 }, { channel: 'fb', tap30: 30, open30: 41, tap: 30, open: 41 }, { channel: 'tt', tap30: 18, open30: 12, tap: 18, open: 12 }], days,
        authors: [{ name: 'Giulia in Cucina', creator: true, tap: 80, open: 210, best: 'wa' }, { name: 'Caffè Prova', creator: false, tap: 40, open: 95, best: 'ig' }] }; },
    async swarmLabels(slugs) { const t = Date.now(); return db.contents.filter((c) => slugs.includes(c.share_slug) && c.swarm_label && (!c.swarm_from || Date.parse(c.swarm_from) <= t) && (!c.swarm_to || Date.parse(c.swarm_to) >= t)).map((c) => ({ slug: c.share_slug, label: c.swarm_label })); },
    async swarmSet(ids, patch) { db.contents.filter((c) => ids.includes(c.id)).forEach((c) => Object.assign(c, patch)); save(); },
    async swarmReplace(targetId, srcSlug) { const s_ = db.contents.find((x) => x.share_slug === srcSlug), t_ = db.contents.find((x) => x.id === targetId); if (!s_ || !t_) throw new Error('Pin non trovato.');
      ['title', 'hint', 'media_type', 'text_body', 'body', 'external_url', 'unlock_radius_m'].forEach((k) => { t_[k] = s_[k]; }); save(); },
    async pinCounts(slugs) { return (db.contents || []).filter((c) => slugs.includes(c.share_slug) && c.visibility === 'public').map((c, i) => ({ slug: c.share_slug, views: 20 + i * 11, unlocks: (db.unlocks || []).filter((u) => u.c === c.id).length + 3 })); },
    async hotPins() { return (db.contents || []).filter((c) => c.visibility === 'public').slice(0, 1).map((c) => ({ slug: c.share_slug })); },
    async mapStats() {
      const now = Date.now();
      const active = db.contents.filter((c) => c.visibility !== 'hidden' && (!c.expires_at || Date.parse(c.expires_at) > now));
      const hour = Date.now() - 3600000;
      return { total: active.length, new_hour: active.filter((c) => Date.parse(c.created_at) > hour).length };
    },
    async unlock(slug, pos, password) {
      const u = db.user; if (!u) return { status: 'login_required' };
      const c = db.contents.find((x) => x.share_slug === slug);
      if (!c || !canAccess(c, u)) return { status: 'not_found' };
      const ok = async (d) => ({ status: 'ok', distance_m: d, external_url: c.external_url, text_body: c.text_body, url: await demoMediaUrl(c) });
      if (c.owner_id === u.id || db.unlocks.some((x) => x.c === c.id && x.u === u.id)) return ok(null);
      if (c.unlock_at && Date.now() < Date.parse(c.unlock_at)) return { status: 'too_early' };
      if ((c.unlock_at || c.group_id) && c.open_anywhere) { db.unlocks.push({ c: c.id, u: u.id }); save(); return ok(null); }
      if (!pos || pos.acc > 100) return { status: 'gps_inaccurate' };
      const d = Math.round(distanceM(c.lat, c.lng, pos.lat, pos.lng));
      if (d > c.unlock_radius_m + Math.min(pos.acc, 30)) return { status: 'too_far', distance_m: d };
      if (c.password_hash) {
        if (!password) return { status: 'password_required', distance_m: d };
        if ((await sha(password)) !== c.password_hash) return { status: 'wrong_password', distance_m: d };
      }
      db.unlocks.push({ c: c.id, u: u.id }); save();
      return ok(d);
    },
  };
  return B;
}

// ======================= VISTE =======================
let B;
let appReady = false;
let watchId = null;
const stopWatch = () => { if (watchId != null) { navigator.geolocation.clearWatch(watchId); watchId = null; } };
const msg = (el, text, kind = 'err') => { el.innerHTML = text ? `<div class="msg ${kind}">${text}</div>` : ''; };
const GEO_HELP = ' <a href="#/faq/posizione">Come attivare la posizione →</a>';
const LIMIT_MSG = {
  UBI_LIMITE_PIN: 'Hai raggiunto <b>500 pin</b>: complimenti, sei tra i più attivi di Ubi! Per continuare puoi eliminare qualche pin vecchio, oppure passare al piano <b>Pro</b>.',
  UBI_LIMITE_FILE: 'Hai raggiunto <b>100 file</b> (foto, video e audio). Puoi creare pin di testo o link, eliminare qualche file vecchio, oppure passare al piano <b>Pro</b>.',
  UBI_LIMITE_VIDEO: 'Hai raggiunto <b>10 video</b>. Puoi usare foto o un link YouTube, eliminare un video vecchio, oppure passare al piano <b>Pro</b>.',
};
const limitKey = (e) => Object.keys(LIMIT_MSG).find((k) => String(e?.message || e).includes(k));
const proBtn = '<br><a class="btn ghost" href="#" data-pro="1" style="margin-top:8px">💬 Scrivici per il piano Pro</a>';
const errText = (e) => { const k = limitKey(e); return k ? LIMIT_MSG[k] + proBtn : esc(e?.message || String(e)) + (e?.geoHelp ? GEO_HELP : ''); };
// il bottone «Scrivici» apre la chat con l'amministratore
document.addEventListener('click', async (e) => {
  const a = e.target.closest('[data-pro]'); if (!a) return;
  e.preventDefault();
  const id = await B.adminId();
  if (id) location.hash = `#/messaggi/${id}`; else alert('Scrivici dalla pagina FAQ: ti attiviamo il piano Pro.');
});

async function route() {
  try { await routeInner(); } catch (err) {
    console.error(err);
    app.insertAdjacentHTML('afterbegin', `<div class="msg err">Errore: ${authErr(err)}</div>`);
    document.querySelectorAll('button[disabled]').forEach((b) => { b.disabled = false; });
  }
}
async function routeInner() {
  stopWatch();
  document.querySelectorAll('.hov,.htoast').forEach((e) => e.remove());
  refreshInbox();
  window.scrollTo(0, 0);   // ogni nuova schermata si apre dall'inizio
  if (B.recovery) return viewNewPassword();
  const [page, arg] = location.hash.replace(/^#\/?/, '').split('/');
  setDatingTheme(page === 'dating' || (page === 'new' && arg === 'dating'));
  setPubTheme(null);
  if (page === 'faq') {
    // Salva la pagina precedente solo se non venivamo già da una FAQ
    const prev = location.hash;
    if (!prev.startsWith('#/faq')) store.set('ubi_faq_back', prev || '#/');
    return viewFaq(arg);
  }
  if (page === 'guida') return viewGuide(arg);
  if (page === 'invita') return viewInvite();
  if (page === 'avvisi') return viewOptout(arg);
  if (page === 'cassa' && arg) return viewCashier(arg);
  if (page === 'nfc' && arg) return viewNfc(arg);
  if (page === 'business') return viewBusiness();
  if (page === 'contatti' || page === 'stampa') return viewContatti();
  setArtTheme(false);
  if (page === 'arte' && !arg) return viewArte();
  if (page === 'sport' && !arg) return viewSport();
  if (page === 'mostra' && arg) return viewExhibition(arg);
  if (page === 'percorso' && arg) return viewPercorso(arg);
  if (page === 'anteprima' && arg) return viewArtPreview(arg);
  if (page === 'recensioni' && arg) return viewArtReviews(arg);
  const user = await B.user();
  if (page === 'artista' && arg) return viewArtist(arg, user);
  if (page === 'arte' && arg === 'candidati') return viewArtApply(user);
  if (page === 'sport' && arg === 'candidati') return viewTrainerApply(user);
  if (page === 'creator-pannello') return viewCreatorPanel(user);
  if (page === 'sciame') return viewSwarm(user);
  if (page === 'percorso' && arg) return viewRoute(arg, user);
  if (page === 'percorso-modifica') return viewRouteEdit(arg, user);
  if (page === 'creator' && arg) return viewCreatorPage(arg, user);
  if (page === 'creator') return viewCreatorApply(user);
  // La caccia in corso e le tappe fatte appartengono all'account, non al telefono: se cambia l'account, si azzerano
  if (user && store.get('ubi_hunt_uid') !== user.id) {
    store.set('ubi_hunt_focus', null);
    try { Object.keys(localStorage).filter((k) => /^ubi_hunt_[0-9a-f-]{8,}$/i.test(k) || /^ubi_hunt_H/.test(k)).forEach((k) => localStorage.removeItem(k)); } catch { /* niente */ }
    store.set('ubi_hunt_uid', user.id);
  }
  if (user && store.get('ubi_cust_pending')) flushCustPending();
  if (page === 'regalo' && arg && !user) { setPending(location.hash); return viewGiftReceive(arg, null); }
  if (page === 'dono' && arg && !user) {
    setPending(location.hash);
    app.innerHTML = `<div class="giftpage th-regalo">${giftArt('regalo')}<h1>${T2('C\'è un regalo per te!', 'There is a gift for you!')}</h1>
      <p>${T2('Accedi o registrati per farlo tuo: poi lo apri nel negozio, tra le date scritte sul biglietto.', 'Log in or sign up to make it yours: then open it in the shop, between the dates on the card.')}</p>
      <a class="btn full accent" href="#/" id="dlog">🎁 ${T2('Accedi o registrati', 'Log in or sign up')}</a>
      <p class="muted small center">${T2('Ubi è gratis.', 'Ubi is free.')}</p></div>`;
    $('#dlog').onclick = (e) => { e.preventDefault(); viewLogin(); };
    return;
  }
  if (page === 'amico' && arg) return viewFriendInvite(arg, user);
  if (page === 'c' && arg) {
    if (!user && !store.get('ubi_from_pin')) store.set('ubi_from_pin', arg);   // per le statistiche: da quale pin arriva un nuovo iscritto
    if (user) {
      const p = await ensureProfile();
      if (!p) { setPending(location.hash); return viewConsent(); }
      if (store.get('ubi_after_login') === location.hash) popPending();
    }
    return viewContent(arg, user);
  }
  if (!user) return viewLogin();
  const prof = await ensureProfile();
  if (!prof) return viewConsent();
  const pending = popPending();
  if (pending && pending !== location.hash) { location.hash = pending; return; }
  if (page === 'dating') return isDating(prof) ? viewDating(user, prof) : viewDatingJoin(prof);
  if (page === 'foto' && arg) return viewDatingPhotos(arg);
  if (page === 'new') {
    if (arg === 'dating' && !isDating(prof)) { location.hash = '#/dating'; return; }
    if (arg && arg.startsWith('caccia-')) {
      const id = arg.slice(7);
      const h = await B.getHunt(id); if (!h) { location.hash = '#/cacce'; return; }
      const steps = await B.huntSteps(id);
      return viewNew(null, { hunt: { id, title: h.title, step: steps.length ? Math.max(...steps.map((x) => x.hunt_step)) + 1 : 1 } });
    }
    return viewNew(null, { dating: arg === 'dating', capsule: arg === 'capsula' });
  }
  if (page === 'gruppi') return viewGroups();
  if (page === 'gruppo-nuovo') return viewGroupForm(null);
  if (page === 'gruppo-modifica' && arg) return viewGroupForm(arg);
  if (page === 'gruppo' && arg) return viewGroup(arg, location.hash.split('/')[3], user);
  if (page === 'sos') return viewSos(user);
  if (page === 'radio') return viewRadio(user);
  if (page === 'wedding') return viewWedding(user);
  if (page === 'montagna') return viewMontagna(user);
  if (page === 'eventi') return viewEventi(user);
  if (page === 'capsule') return viewCapsules();
  if (page === 'dono' && arg) return viewGiftClaim(decodeURIComponent(arg));
  if (page === 'regalo' && arg) return viewGiftReceive(arg, user);
  if (page === 'doni') return arg ? viewGift(arg) : viewGifts();
  if (page === 'cacce') return viewHunts();
  if (page === 'caccia' && arg) return viewHunt(arg);
  if (page === 'admin') return viewAdmin(arg);
  if (page === 'arte-pannello' && arg) return viewArtDashboard(arg);
  if (page === 'mostra-nuova' && arg) return viewExhibitionNew(arg);
  if (page === 'mostra-gestisci' && arg) return viewExhibitionManage(arg);
  if (page === 'mostra-clona' && arg) return viewExhibitionClone(arg);
  if (page === 'opera' && arg) return viewArtStop(arg);
  if (page === 'profilo') return viewMyProfile(prof);
  if (page === 'rubrica') return viewBook();
  if (page === 'amici') return viewFriends();
  if (page === 'novita') return viewNews();
  if (page === 'u' && arg) return viewAuthor(arg);
  if (page === 'messaggi') return arg ? viewThread(arg, location.hash.split('/')[3]) : viewInbox();
  if (page === 'edit' && arg) {
    const c = await B.getForEdit(arg);
    if (c && c.is_dating) setDatingTheme(true);
    if (!c) { app.innerHTML = '<div class="card center"><h2>Non puoi modificare questo contenuto</h2><p class="muted">Solo chi l\'ha creato può modificarlo.</p><a class="btn" href="#/">Torna alla mappa</a></div>'; return; }
    return viewNew(c, { dating: !!c.is_dating });
  }
  return viewHome(user, prof);
}

// Profilo valido? Se l'utente ha accettato i consensi in registrazione, lo salviamo ora.
async function ensureProfile() {
  const p = await B.profile();
  if (p && p.privacy_version === CONFIG.PRIVACY_VERSION) return p;
  let c = null; try { c = JSON.parse(store.get('ubi_consent')); } catch { /* niente */ }
  if (c && c.v === CONFIG.PRIVACY_VERSION && c.name) {
    await B.saveProfile(c.name); store.set('ubi_consent', null);
    await claimRefSource();
    return B.profile();
  }
  return null;
}

const AUTH_ERR = [
  [/invalid login credentials/i, 'Email o password errate.'],
  [/already_registered|already registered/i, 'Questa email è già registrata: usa "Accedi".'],
  [/email not confirmed/i, 'Devi ancora confermare l\'email: apri il messaggio che ti abbiamo mandato (controlla anche lo spam).'],
  [/signups not allowed|user not found/i, 'Non c\'è un account con questa email: registrati.'],
  [/password should be|weak password/i, 'Password troppo debole: usa almeno 8 caratteri.'],
  [/duplicate key|unique constraint|23505/i, 'Questa email è già nella tua rubrica.'],
  [/rubrica piena/i, 'Rubrica piena (massimo 1000 contatti).'],
  [/rate limit|too many|security purposes/i, 'Troppi tentativi ravvicinati: riprova tra qualche minuto.'],
];
const withTimeout = (p, ms = 20000) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('Il server non risponde: controlla la connessione e riprova.')), ms))]);
const authErr = (e) => { const m = e?.message || String(e); const f = AUTH_ERR.find(([re]) => re.test(m)); return f ? f[1] : esc(m); };

const pwdField = (id, auto, label = 'Password') => `
  <label for="${id}">${label}</label>
  <div class="row" style="flex-wrap:nowrap"><input id="${id}" type="password" autocomplete="${auto}" required minlength="8" maxlength="72">
  <button type="button" class="ghost" data-show="${id}" style="flex:0 0 auto" aria-label="Mostra password">👁</button></div>`;
const bindShow = () => document.querySelectorAll('[data-show]').forEach((b) => {
  b.onclick = () => { const i = $('#' + b.dataset.show); i.type = i.type === 'password' ? 'text' : 'password'; };
});

// --- Negozi: chi arriva da un pin collegato a un negozio vede l'iscrizione con il suo logo
// e una sola domanda facoltativa «Sei già cliente?» (ai negozi arrivano solo conteggi anonimi).
const CUST_Q = [['abituale', 'Sì, vengo spesso'], ['occasionale', 'Ogni tanto'], ['nuovo', 'No, è la prima volta'], ['nd', 'Preferisco non dirlo']];
const bizSrc = () => { try { const b = JSON.parse(store.get('ubi_biz_src') || 'null'); return b && Date.now() - (b.t || 0) < 3 * 864e5 ? b : null; } catch { return null; } };
const bizLogo = (b, cls = 'bizlogo') => (b.logo_url ? `<img class="${cls}" src="${esc(b.logo_url)}" alt="">` : `<span class="${cls} bizlogo0">🌿</span>`);
const bizBar = (b) => `<div class="bizbar">${bizLogo(b, 'bizlogo sm')}<span>${T2('Un pin di', 'A pin by')} <b>${esc(b.name)}</b></span></div>`;
async function custBox(b, box) {
  if (!box || !b) return;
  if (await B.myCustomerAnswer(b.business_id)) return;   // già risposto (una volta per negozio)
  box.innerHTML = `<div class="card custq"><div class="custhead">${bizLogo(b)}<div><b>${T2('Sei già cliente di', 'Are you already a customer of')} ${esc(b.name)}?</b>
    <p class="muted small">${T2('Una sola domanda, facoltativa. Al negozio arrivano solo numeri, mai il tuo nome.', 'One optional question. The shop only gets numbers, never your name.')}</p></div></div>
    <div class="custopts">${CUST_Q.map(([k, l]) => `<button type="button" class="ghost" data-cq="${k}">${l}</button>`).join('')}</div><div class="cqm"></div></div>`;
  box.querySelectorAll('[data-cq]').forEach((btn) => {
    btn.onclick = async () => {
      try { await B.setCustomerAnswer(b.business_id, btn.dataset.cq); box.innerHTML = `<div class="msg ok">${T2('Grazie! 🌿', 'Thank you! 🌿')}</div>`; }
      catch (err) { msg(box.querySelector('.cqm'), errText(err)); }
    };
  });
}
// Risposta data in fase di iscrizione: si salva appena l'account è attivo
async function flushCustPending() {
  let p = null; try { p = JSON.parse(store.get('ubi_cust_pending') || 'null'); } catch { /* niente */ }
  if (!p || !p.id || !p.a) return;
  try { await B.setCustomerAnswer(p.id, p.a); store.set('ubi_cust_pending', null); } catch { /* riprova al prossimo avvio */ }
}

function viewLogin(note = '', tab = 'login') {
  const bs = bizSrc(); const as = bs ? null : artSrc();
  setPubTheme(bs); setArtTheme(!!as);
  app.innerHTML = `
    ${bs ? `<div class="hero bizhero">${bizLogo(bs, 'bizlogo lg')}<h1>${T2('Benvenuto da', 'Welcome to')} ${esc(bs.name)}</h1>
      <p class="muted">${T2('Iscriviti a Ubi, è gratis: apri i pin nascosti nel negozio, scopri consigli e regali.', 'Join Ubi, it is free: open the pins hidden in the shop, find tips and gifts.')}</p></div>`
    : as ? `<div class="hero arthero artist">${artAvatar(as, 'artav xl')}<p class="artk">UBI ARTE</p><h1>${T2('Benvenuto nella mostra di', 'Welcome to the exhibition of')} ${esc(as.name)}</h1>
      <p>${T2("Iscriviti a Ubi, è gratis: sblocca le opere sul posto, una dopo l'altra, e lascia la tua recensione.", 'Join Ubi, it is free: unlock the artworks on site and leave your review.')}</p></div>`
    : `<div class="hero"><div class="uhero" id="uhero" aria-hidden="true"><span class="pin"></span></div><h1>Lascia un ricordo dove è nato</h1>
      <p class="muted">Foto, video e audio fissati in un luogo. Si aprono solo quando ci arrivi.</p></div>`}
    ${note ? `<div class="msg info">${note}</div>` : ''}
    <div class="seg" id="tabs"><button data-t="login" class="${tab === 'login' ? 'on' : ''}">Accedi</button><button data-t="signup" class="${tab === 'signup' ? 'on' : ''}">Registrati</button></div>
    <div class="card" id="box"></div>
    <p class="muted small center">Resti collegato su questo telefono: non dovrai rifare l'accesso.${B.demo ? '<br>Modalità demo: i dati restano su questo telefono.' : ''}</p>`;
  if ($('#uhero')) import('./assistente.js?v=202612232247').then((m) => { const h = $('#uhero'); if (h) { h.innerHTML = ''; m.hero(h); } }).catch(() => { /* resta il pin semplice */ });
  $('#tabs').onclick = (e) => { const b = e.target.closest('button'); if (b) viewLogin(note, b.dataset.t); };
  return tab === 'signup' ? signupForm() : loginForm();
}

function loginForm() {
  $('#box').innerHTML = `
    ${B.demo || !CONFIG.OAUTH_LOGIN ? '' : `<div class="oauth-btns">
      <button class="btn ghost full oauth-btn" id="og" type="button">
        <svg width="18" height="18" viewBox="0 0 48 48" style="vertical-align:middle;margin-right:8px"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/><path fill="none" d="M0 0h48v48H0z"/></svg>
        Continua con Google
      </button>
      <button class="btn ghost full oauth-btn" id="ofb" type="button">
        <svg width="18" height="18" viewBox="0 0 24 24" style="vertical-align:middle;margin-right:8px;fill:#1877F2"><path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/></svg>
        Continua con Facebook
      </button>
    </div>
    <div class="oauth-sep"><span>oppure con email</span></div>`}
    <form id="f">
      <label for="email">Email</label>
      <input id="email" type="email" autocomplete="username" required placeholder="nome@esempio.it">
      ${pwdField('pwd', 'current-password')}
      <div id="m"></div>
      <button class="full" type="submit">Accedi</button>
    </form>
    <div class="actions"><button class="ghost" id="forgot" type="button">Password dimenticata?</button>
      ${B.demo ? '' : '<button class="ghost" id="magic" type="button">Entra con un link via email</button>'}</div>`;
  bindShow();
  if ($('#og')) $('#og').onclick = async () => { try { await B.signInOAuth('google'); } catch (err) { msg($('#m') || document.createElement('div'), authErr(err)); } };
  if ($('#ofb')) $('#ofb').onclick = async () => { try { await B.signInOAuth('facebook'); } catch (err) { msg($('#m') || document.createElement('div'), authErr(err)); } };
  const email = () => $('#email').value.trim().toLowerCase();
  $('#f').onsubmit = async (e) => {
    e.preventDefault(); const btn = $('#f button[type=submit]'); btn.disabled = true;
    try { await withTimeout(B.signInPassword(email(), $('#pwd').value)); await route(); } catch (err) { msg($('#m'), authErr(err)); btn.disabled = false; }
  };
  const viaEmail = async (fn, okText) => {
    if (!EMAIL_RE.test(email())) return msg($('#m'), 'Scrivi prima la tua email qui sopra.');
    try { await fn(email()); msg($('#m'), okText, 'ok'); } catch (err) { msg($('#m'), authErr(err)); }
  };
  $('#forgot').onclick = () => viaEmail(B.resetPassword, `Ti abbiamo mandato un link per scegliere una nuova password a <b>${esc(email())}</b>.`);
  if ($('#magic')) $('#magic').onclick = () => viaEmail(B.signInLink, `Link di accesso inviato a <b>${esc(email())}</b>: aprilo da questo telefono.`);
}

function signupForm() {
  $('#box').innerHTML = `
    ${B.demo || !CONFIG.OAUTH_LOGIN ? '' : `<div class="oauth-btns">
      <button class="btn ghost full oauth-btn" id="og" type="button">
        <svg width="18" height="18" viewBox="0 0 48 48" style="vertical-align:middle;margin-right:8px"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"/><path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.18 1.48-4.97 2.31-8.16 2.31-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/><path fill="none" d="M0 0h48v48H0z"/></svg>
        Registrati con Google
      </button>
      <button class="btn ghost full oauth-btn" id="ofb" type="button">
        <svg width="18" height="18" viewBox="0 0 24 24" style="vertical-align:middle;margin-right:8px;fill:#1877F2"><path d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.267h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073z"/></svg>
        Registrati con Facebook
      </button>
    </div>
    <div class="oauth-sep"><span>oppure con email</span></div>`}
    <form id="f">
      <label for="name">Come vuoi farti chiamare?</label>
      <input id="name" required maxlength="60" autocomplete="nickname" placeholder="Es. Andrea">
      <p class="muted small">Il nome è visibile a chi apre i tuoi contenuti.</p>
      ${bizSrc() ? `<label>Sei già cliente di ${esc(bizSrc().name)}? <span class="muted small">(facoltativo)</span></label>
      <div class="custopts" id="cq">${CUST_Q.map(([k, l]) => `<button type="button" class="ghost" data-cq="${k}">${l}</button>`).join('')}</div>
      <p class="muted small">Al negozio arrivano solo numeri, mai il tuo nome o la tua email.</p>` : ''}
      <label for="email">Email</label>
      <input id="email" type="email" autocomplete="username" required placeholder="nome@esempio.it">
      <div id="rmbox" hidden><label class="inline"><input type="checkbox" id="rmchk">
        <span><b>Vuoi che ti ricordiamo di finire?</b> Se spunti, ti mandiamo <b>una sola email</b> di promemoria a questo indirizzo, e non la usiamo per altro.</span></label></div>
      ${pwdField('pwd', 'new-password', 'Scegli una password (almeno 8 caratteri)')}
      ${consentBoxes()}
      <div id="m"></div>
      <button class="full accent" type="submit">Crea il mio account</button>
    </form>`;
  bindShow();
  funnelOnce('apre');
  const okMail = () => /^\S+@\S+\.\S+$/.test($('#email').value.trim());
  let rmMail = '';
  const rmOff = () => { if (rmMail) { B.reminderCancel(rmMail); rmMail = ''; } };
  $('#email').addEventListener('blur', () => { if (okMail()) { funnelOnce('email'); $('#rmbox').hidden = false; } });
  $('#email').addEventListener('input', () => { if ($('#rmchk').checked) { $('#rmchk').checked = false; rmOff(); } });
  $('#rmchk').onchange = () => { if ($('#rmchk').checked && okMail()) { rmMail = $('#email').value.trim().toLowerCase(); B.reminderOptin(rmMail); } else { $('#rmchk').checked = false; rmOff(); } };
  $('#pwd').addEventListener('blur', () => { if ($('#pwd').value.length >= 8) funnelOnce('password'); });
  if ($('#og')) $('#og').onclick = async () => { try { await B.signInOAuth('google'); } catch (err) { console.error(err); } };
  if ($('#ofb')) $('#ofb').onclick = async () => { try { await B.signInOAuth('facebook'); } catch (err) { console.error(err); } };
  let cq = null;
  if ($('#cq')) $('#cq').onclick = (e) => { const b = e.target.closest('[data-cq]'); if (!b) return; cq = b.dataset.cq; $('#cq').querySelectorAll('button').forEach((x) => x.classList.toggle('on', x === b)); };
  $('#f').onsubmit = async (e) => {
    e.preventDefault(); const btn = $('#f button[type=submit]'); btn.disabled = true; funnelOnce('invio');
    const email = $('#email').value.trim().toLowerCase();
    if (cq && bizSrc()) store.set('ubi_cust_pending', JSON.stringify({ id: bizSrc().business_id, a: cq }));
    store.set('ubi_consent', JSON.stringify({ name: $('#name').value.trim(), v: CONFIG.PRIVACY_VERSION }));
    try {
      const r = await withTimeout(B.signUp(email, $('#pwd').value));
      if (!r.needsConfirm) { await route(); return; }
      $('#box').innerHTML = `<div class="msg ok">Quasi fatto! Abbiamo mandato un'email di conferma a <b>${esc(email)}</b>.
        Aprila da questo telefono: serve solo la prima volta, poi entrerai con email e password.</div>`;
    } catch (err) { store.set('ubi_consent', null); msg($('#m'), authErr(err)); btn.disabled = false; }
  };
}

const consentBoxes = () => `
  <label class="inline"><input type="checkbox" id="c1" required>
    <span>Ho letto l'<a href="privacy.html" target="_blank" rel="noopener">informativa privacy</a> e accetto il trattamento dei miei dati per usare il servizio.</span></label>
  <label class="inline"><input type="checkbox" id="c2" required>
    <span>Acconsento all'uso della posizione del telefono <b>solo</b> mentre uso l'app, per fissare e sbloccare i contenuti. La posizione non viene salvata nel mio profilo.</span></label>
  <label class="inline"><input type="checkbox" id="c3" required>
    <span>Ho <b>almeno 14 anni</b>. Se ho meno di 18 anni, un mio genitore sa che uso Ubi ed è d'accordo.</span></label>`;

// Mostrata solo se manca il consenso (es. informativa aggiornata).
async function viewConsent() {
  let name = ''; try { name = (await B.profile())?.display_name || ''; } catch { /* nuovo utente */ }
  app.innerHTML = `
    <h1>Benvenuto in Ubi</h1>
    <div class="card"><form id="f">
      <label for="name">Come vuoi farti chiamare?</label>
      <input id="name" required maxlength="60" placeholder="Es. Andrea" value="${esc(name)}">
      <p class="muted small">Il nome è visibile a chi apre i tuoi contenuti.</p>
      ${consentBoxes()}
      <div id="m"></div>
      <button class="full" type="submit">Continua</button>
    </form></div>`;
  $('#f').onsubmit = async (e) => {
    e.preventDefault();
    try {
      await B.saveProfile($('#name').value.trim());
      const from = store.get('ubi_from_pin'); if (from) { store.set('ubi_from_pin', null); B.setSignupSource(from); }
      route();
    } catch (err) { msg($('#m'), errText(err)); }
  };
}

function viewNewPassword() {
  app.innerHTML = `
    <h1>Nuova password</h1>
    <div class="card"><form id="f">
      ${pwdField('pwd', 'new-password', 'Scegli la nuova password (almeno 8 caratteri)')}
      <div id="m"></div>
      <button class="full" type="submit">Salva e continua</button>
    </form></div>`;
  bindShow();
  $('#f').onsubmit = async (e) => {
    e.preventDefault();
    try { await B.updatePassword($('#pwd').value); B.recovery = false; route(); } catch (err) { msg($('#m'), authErr(err)); }
  };
}

// Mappa iniziale: segnaposto dei contenuti che l'utente può vedere nell'area inquadrata.
let lastView = null;   // ricorda centro e zoom tra una visita e l'altra
const tagFilter = new Set();   // tag selezionati nella nuvola della mappa
// Filtri della mappa: ogni pin appartiene a una sola categoria (Monumenti, Scrittori, Dating o il suo tipo).
// Nessun bottone acceso = si vede tutto. Accendi uno o più bottoni per vedere solo quelle categorie.
const showCats = new Set();
let onlyMine = false;   // «Miei»: acceso mostra solo i miei
// ogni pin sta in UNA sola categoria: monumenti e scrittori hanno il loro bottone, anche se hanno una foto
const pinCat = (c) => (c.is_dating ? 'dating' : isArtPin(c) ? 'arte' : isLit(c) ? 'lit' : isMonu(c) ? 'monu' : c.media_type);
// «Vai a…»: città, indirizzo, coordinate o link di Google Maps → sposta la mappa lì
function parseCoords(q) {
  const t = q.trim();
  const g = t.match(/@(-?\d+(?:\.\d+)?),(-?\d+(?:\.\d+)?)/) || t.match(/[?&](?:q|query|ll|destination)=(-?\d+(?:\.\d+)?),\s*(-?\d+(?:\.\d+)?)/);
  const m = g || t.match(/^(-?\d{1,2}(?:[.,]\d+)?)\s*[,;\s]\s*(-?\d{1,3}(?:[.,]\d+)?)$/);
  if (!m) return null;
  const n = (x) => +String(x).replace(',', '.');
  const lat = n(m[1]), lng = n(m[2]);
  return Math.abs(lat) <= 90 && Math.abs(lng) <= 180 ? { lat, lng } : null;
}
function bindMapSearch(map, el) {
  el.insertAdjacentHTML('afterend', `<form class="mapsearch" id="mapsf" autocomplete="off"><input id="mapq" type="search" enterkeyhint="search"
    placeholder="${T2('Vai a: città, indirizzo o coordinate', 'Go to: city, address or coordinates')}" aria-label="${T2('Cerca un luogo sulla mappa', 'Search a place on the map')}">
    <button type="submit" aria-label="${T2('Cerca', 'Search')}">🔎</button></form><div id="mapqres"></div>`);
  const res = $('#mapqres');
  const go = (lat, lng, bb) => {
    res.innerHTML = '';
    if (bb) map.fitBounds([[+bb[0], +bb[2]], [+bb[1], +bb[3]]], { maxZoom: 16 }); else map.setView([lat, lng], 16);
    el.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };
  let busy = false;
  $('#mapsf').onsubmit = async (e) => {
    e.preventDefault(); $('#mapq').blur();
    const q = $('#mapq').value.trim(); if (!q || busy) return;
    const c = parseCoords(q); if (c) return go(c.lat, c.lng);
    busy = true; res.innerHTML = `<p class="muted small">${T2('Cerco…', 'Searching…')}</p>`;
    try {
      const u = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=${LANG}&q=${encodeURIComponent(q)}`;
      const r = await withTimeout(fetch(u, { headers: { accept: 'application/json' } }), 15000);
      const list = r.ok ? await r.json() : [];
      if (!list.length) { res.innerHTML = `<p class="muted small">${T2('Non trovato: prova ad aggiungere la nazione (es. «Quito, Ecuador») o scrivi le coordinate.', 'Not found: try adding the country (e.g. "Quito, Ecuador") or type the coordinates.')}</p>`; return; }
      if (list.length === 1) return go(+list[0].lat, +list[0].lon, list[0].boundingbox);
      res.innerHTML = list.map((x, i) => `<button type="button" class="ghost full addrpick" data-i="${i}">${esc(x.display_name)}</button>`).join('');
      res.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { const x = list[+b.dataset.i]; go(+x.lat, +x.lon, x.boundingbox); }; });
    } catch { res.innerHTML = `<p class="muted small">${T2('Ricerca non disponibile in questo momento, riprova tra poco.', 'Search unavailable right now, try again shortly.')}</p>`; }
    finally { setTimeout(() => { busy = false; }, 1100); }   // Nominatim: massimo una richiesta al secondo
  };
}
async function homeMap(opts = {}) {
  const el = $('#hmap');
  await waitLeaflet();
  if (!document.body.contains(el)) return;
  const map = makeMap(el, 42.5, 12.5, 6);
  if (!map) return;
  bindMapSearch(map, el);
  // pin vicini raggruppati in un cerchio con il numero: toccandolo si ingrandisce
  let layer;
  try { layer = (L.markerClusterGroup ? L.markerClusterGroup({
    maxClusterRadius: 45, showCoverageOnHover: false, spiderfyOnMaxZoom: true, disableClusteringAtZoom: 17, chunkedLoading: true,
    iconCreateFunction: (cl) => { const n = cl.getChildCount(); const z = n < 10 ? 34 : n < 100 ? 40 : 48;
      return L.divIcon({ className: '', iconSize: [z, z], iconAnchor: [z / 2, z / 2], html: `<span class="clus" style="width:${z}px;height:${z}px">${n}</span>` }); },
  }) : L.layerGroup()).addTo(map); } catch { layer = L.layerGroup().addTo(map); }   // senza raggruppamento, ma la mappa funziona
  let me = null, timer = null, first = true;
  let hotSet = new Set(), cnts = new Map(), showNums = false;
  const icon = (c) => L.divIcon({
    className: '', iconSize: [34, 34], iconAnchor: [17, 17],
    html: pinBadge(c, `pin${c.is_owner ? ' mine' : ''}${c.is_owner || c.unlocked ? '' : ' locked'}`)
      + (SWL_CACHE.get(c.share_slug) ? `<span class="pswl">${esc(SWL_CACHE.get(c.share_slug))}</span>` : '')
      + (hotSet.has(c.share_slug) ? '<span class="pflame" title="Pin molto aperto">🔥</span>' : '')
      + (showNums && cnts.has(c.share_slug) ? `<span class="pcnt">👁${cnts.get(c.share_slug).views} 🔓${cnts.get(c.share_slug).unlocks}</span>` : ''),
  });
  let rows = [];
  const hunt = opts.dating ? null : huntFocus();   // modalità caccia: la prossima tappa in primo piano
  const huntSlugs = new Set();                     // pin disegnati dalla caccia (fuori dai gruppi)
  const draw = () => {
    layer.clearLayers();
    // filtri: categoria scelta (nessuna = tutte) E tag (uno qualsiasi dei selezionati) E, se scelto, solo i miei
    const shown = rows.filter((c) =>
      (!opts.dating || c.is_dating) &&
      (opts.dating || (!showCats.size && !onlyMine) || showCats.has(pinCat(c)) || (onlyMine && c.is_owner)) &&
      (!tagFilter.size || (c.tags || []).some((t) => tagFilter.has(t))));
    // bottoni: acceso/spento e quanti pin di quel tipo ci sono nella zona inquadrata
    const cnt = {}; rows.forEach((c) => { const k = pinCat(c); cnt[k] = (cnt[k] || 0) + 1; if (c.is_owner) cnt.mine = (cnt.mine || 0) + 1; });
    document.querySelectorAll('#typebar .chip').forEach((b) => {
      const k = b.dataset.k;
      b.classList.toggle('on', k === 'all' ? !showCats.size && !onlyMine : k === 'mine' ? onlyMine : showCats.has(k));
      const n = b.querySelector('.n'); if (n) n.textContent = k === 'all' ? rows.length : cnt[k] || 0;
    });
    const pinHits = [];
    const mks = shown.filter((c) => !huntSlugs.has(c.share_slug)).map((c) => {
      const hit = { ll: LLc(c.lat, c.lng), label: c.title, html: pinBadge(c, 'sm'), go: () => { location.hash = `#/c/${c.share_slug}`; } };
      pinHits.push(hit);
      return L.marker([c.lat, c.lng], { icon: icon(c), title: c.title, keyboard: true }).on('click', () => pickOverlap(map, hit.ll, hit));
    });
    mapHits(map).set('pins', pinHits);
    if (layer.addLayers) layer.addLayers(mks); else mks.forEach((m) => m.addTo(layer));
    drawGates();
    // nuvola: tag presenti nella zona, i più usati prima; i selezionati restano sempre visibili
    const count = new Map();
    rows.filter((c) => !opts.dating || c.is_dating).forEach((c) => shownTags(c.tags).forEach((t) => count.set(t, (count.get(t) || 0) + 1)));
    tagFilter.forEach((t) => { if (!count.has(t)) count.set(t, 0); });
    const list = [...count.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 30);
    $('#tagcloud').innerHTML = list.length ? `<button class="chip ${tagFilter.size ? '' : 'on'}" data-t="">Tutti i tag</button>` +
      list.map(([t, n]) => `<button class="chip ${tagFilter.has(t) ? 'on' : ''}" data-t="${esc(t)}">#${esc(t)}<span class="n">${n}</span></button>`).join('') : '';
    return shown.length;
  };
  $('#tagcloud').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const t = b.dataset.t;
    if (!t) tagFilter.clear(); else if (tagFilter.has(t)) tagFilter.delete(t); else tagFilter.add(t);
    const n = draw();
    msg($('#mm'), rows.length && !n ? 'Nessun contenuto con questi filtri in questa zona.' : '', 'info');
  };
  $('#typebar').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const k = b.dataset.k;
    if (k === 'all') { showCats.clear(); onlyMine = false; }
    else if (k === 'mine') onlyMine = !onlyMine;
    else if (showCats.has(k)) showCats.delete(k); else showCats.add(k);
    const n = draw();
    msg($('#mm'), rows.length && !n ? 'Nessun pin di questo tipo in questa zona: guarda i numeri sui bottoni, oppure tocca «Tutto».' : '', 'info');
  };
  let gates = [], gateLayer = null;
  const drawGates = () => {
    if (gateLayer) { map.removeLayer(gateLayer); gateLayer = null; }
    if (opts.dating || !gates.length || map.getZoom() < 14 || !((!showCats.size && !onlyMine) || showCats.has('arte'))) return;
    gateLayer = L.layerGroup().addTo(map);
    gates.forEach((x) => L.marker([x.lat, x.lng], { icon: artEntranceIcon(x), zIndexOffset: 2000, title: x.title }).on('click', () => { location.hash = `#/mostra/${x.id}`; }).addTo(gateLayer));
  };
  map.on('zoomend', () => drawGates());
  const loadGates = async (b) => {
    if (opts.dating || !B.exhibitionsInBox) return;
    try { gates = await B.exhibitionsInBox({ s: b.getSouth(), w: b.getWest(), n: b.getNorth(), e: b.getEast() }); } catch { gates = []; }   // SQL non ancora lanciato
    if (document.body.contains(el)) drawGates();
  };
  let giftLayer = null, giftsFell = false;
  const loadGifts = async (b) => {   // alberi e regali delle campagne: cadono la prima volta, il mio si illumina
    if (opts.dating || !B.giftTrees) return;
    try {
      const t = await B.giftTrees({ s: b.getSouth(), w: b.getWest(), n: b.getNorth(), e: b.getEast() });
      if (!document.body.contains(el)) return;
      t.sort((a, x) => a.mine - x.mine);
      giftLayer = drawGiftTrees(map, t, { fall: !giftsFell && t.length > 0, layer: giftLayer });
      if (t.length) giftsFell = true;
    } catch { /* i regali non sono indispensabili per la mappa */ }
  };
  if (!opts.dating) {
    B.hotPins().then((l) => { hotSet = new Set(l.map((x) => x.slug)); if (rows.length) draw(); }).catch(() => {});
    B.isAdmin().then((ok) => { const btn = $('#numbtn'); if (!ok || !btn) return; btn.hidden = false;
      btn.onclick = async () => { showNums = !showNums; btn.classList.toggle('on', showNums); btn.textContent = showNums ? '📊 Numeri sui pin: accesi' : '📊 Mostra i numeri sui pin';
        if (showNums && rows.length) { try { (await B.pinCounts(rows.map((c) => c.share_slug))).forEach((x) => cnts.set(x.slug, x)); } catch { /* */ } } draw(); }; }).catch(() => {});
  }
  const load = async () => {
    const b = map.getBounds().pad(0.3);
    loadGifts(b); loadGates(b);
    try {
      rows = await B.mapContents({ s: b.getSouth(), w: b.getWest(), n: b.getNorth(), e: b.getEast() });
      if (!document.body.contains(el)) return;
      // icona «Logo del negozio»: chiedo i loghi che mancano (una volta sola per pin)
      const need = rows.filter((c) => (c.tags || []).includes('ico-logo') && !LOGO_CACHE.has(c.share_slug)).map((c) => c.share_slug);
      if (need.length) { try { (await B.pinLogos(need)).forEach((x) => LOGO_CACHE.set(x.slug, x.logo_url)); } catch { /* SQL non ancora lanciato */ } need.forEach((k) => { if (!LOGO_CACHE.has(k)) LOGO_CACHE.set(k, null); }); }
      rows.forEach((c) => { if (LOGO_CACHE.get(c.share_slug)) c.logo_url = LOGO_CACHE.get(c.share_slug); });
      // pin dei gruppi: icona del gruppo (logo o una delle 5 icone)
      const needG = rows.filter((c) => (c.tags || []).includes('ico-gruppo') && !GROUP_CACHE.has(c.share_slug)).map((c) => c.share_slug);
      if (needG.length) { try { (await B.pinGroups(needG)).forEach((x) => GROUP_CACHE.set(x.slug, x)); } catch { /* SQL non ancora lanciato */ } needG.forEach((k) => { if (!GROUP_CACHE.has(k)) GROUP_CACHE.set(k, null); }); }
      const needS = rows.filter((c) => (c.tags || []).some((t) => t.startsWith('sciame-')) && !SWL_CACHE.has(c.share_slug)).map((c) => c.share_slug);
      if (needS.length) { try { (await B.swarmLabels(needS)).forEach((x) => SWL_CACHE.set(x.slug, x.label)); } catch { /* SQL non ancora lanciato */ } needS.forEach((k) => { if (!SWL_CACHE.has(k)) SWL_CACHE.set(k, null); }); }
      if (showNums) { try { (await B.pinCounts(rows.map((c) => c.share_slug))).forEach((x) => cnts.set(x.slug, x)); } catch { /* */ } }
      const shownCount = draw();
      const fit = rows.filter((c) => !opts.dating || c.is_dating);
      if (first && fit.length && !lastView && !me) {
        map.fitBounds(fit.map((c) => [c.lat, c.lng]), { padding: [40, 40], maxZoom: 16 });
      }
      first = false;
      msg($('#mm'), !rows.length || (opts.dating && !rows.some((c) => c.is_dating)) ? (opts.dating ? 'Nessun biglietto in questa zona: sposta la mappa o lasciane uno tu.' : 'Nessun contenuto in questa zona: sposta la mappa o lasciane uno tu.') : (!shownCount ? 'Nessun contenuto con questi filtri in questa zona.' : ''), 'info');
    } catch (err) { msg($('#mm'), errText(err)); }
  };
  map.on('moveend', () => {
    lastView = { c: map.getCenter(), z: map.getZoom() };
    clearTimeout(timer); timer = setTimeout(load, 300);
  });
  const centerOnMe = async (zoom) => {
    try {
      const p = await getPos(); me = p;
      L.circleMarker([p.lat, p.lng], { radius: 7, color: '#1f3a5f', fillOpacity: 0.9 }).addTo(map);
      map.setView([p.lat, p.lng], zoom);
    } catch (err) { msg($('#mm'), errText(err)); }
  };
  $('#nearme').onclick = () => centerOnMe(16);
  if (hunt) { first = false; return huntMode(); }
  if (lastView) map.setView(lastView.c, lastView.z); else load();
  if (!lastView) getPos().then((p) => { if (document.body.contains(el) && first !== null) { me = p; L.circleMarker([p.lat, p.lng], { radius: 7, color: '#1f3a5f', fillOpacity: 0.9 }).addTo(map); map.setView([p.lat, p.lng], 15); } }).catch(() => {});

  // ---- Modalità caccia ----
  async function huntMode() {
    el.classList.add('huntmode');
    el.insertAdjacentHTML('beforebegin', `<div class="huntbar" id="huntbar">
      <div class="hbtop"><b>🗺️ <span translate="no">${esc(hunt.title)}</span></b><button class="ghost hexit" id="huntexit" type="button">✕ ${T2('Esci dalla caccia', 'Leave the hunt')}</button></div>
      ${hunt.steps > 1 ? stepBar(hunt.next, hunt.steps) : ''}
      <p class="hdist" id="hdist">${T2('Cerco la prossima tappa…', 'Looking for the next stage…')}</p></div>`);
    $('#huntexit').onclick = () => { store.set('ubi_hunt_focus', null); lastView = null; route(); };
    const trail = huntTrail(hunt.hunt_id);
    const ico = (html, cls, size = 34) => L.divIcon({ className: '', iconSize: [size, size], iconAnchor: [size / 2, size / 2], html: `<span class="tico pin ${cls}">${html}</span>` });
    Object.entries(trail.done || {}).forEach(([step, x]) => {
      if (!x || x.lat == null) return;
      huntSlugs.add(x.slug);
      L.marker([x.lat, x.lng], { icon: ico('✓', 'hdone'), title: T2(`Tappa ${step} ✓`, `Stage ${step} ✓`), zIndexOffset: 500 })
        .on('click', () => { location.hash = `#/c/${x.slug}`; }).addTo(map);
    });
    // la prossima tappa: tra i pin visibili, quella col numero giusto più vicina alla tappa appena fatta
    let target = null;
    for (const d of [0.05, 0.3, 1.5]) {
      try {
        const rs = await B.mapContents({ s: hunt.lat - d, w: hunt.lng - d * 1.4, n: hunt.lat + d, e: hunt.lng + d * 1.4 });
        const c = rs.filter((x) => x.hunt_step === hunt.next && !x.is_owner && !huntSlugs.has(x.share_slug))
          .sort((a, b) => (a.unlocked - b.unlocked) || distanceM(hunt.lat, hunt.lng, a.lat, a.lng) - distanceM(hunt.lat, hunt.lng, b.lat, b.lng));
        if (c.length) { target = c[0]; break; }
      } catch { /* riprovo più largo */ }
    }
    if (!document.body.contains(el)) return;
    if (!target) {
      $('#hdist').textContent = T2(`La tappa ${hunt.next} non è ancora sulla mappa: segui l'indizio e riprova tra poco.`, `Stage ${hunt.next} isn't on the map yet: follow the clue and try again shortly.`);
      map.setView([hunt.lat, hunt.lng], 16); load(); return;
    }
    huntSlugs.add(target.share_slug);
    const tm = L.marker([target.lat, target.lng], { icon: L.divIcon({ className: '', iconSize: [46, 46], iconAnchor: [23, 23], html: chestBadge(hunt.next, 'pin hnext') }), title: T2(`Tappa ${hunt.next}`, `Stage ${hunt.next}`), zIndexOffset: 1000 })
      .on('click', () => { location.hash = `#/c/${target.share_slug}`; }).addTo(map);
    map.fitBounds([[hunt.lat, hunt.lng], [target.lat, target.lng]], { padding: [60, 60], maxZoom: 17 });
    load();
    if (hunt.fresh) {
      setTimeout(() => huntToast(T2('Nuova tappa sbloccata! 🎉', 'New stage unlocked! 🎉')), 500);
      store.set('ubi_hunt_focus', JSON.stringify({ ...hunt, fresh: 0 }));
    }
    let meM = null, line = null, fitted = false;
    const upd = (p) => {
      if (!document.body.contains(el)) { stopWatch(); return; }
      const ll = [p.lat, p.lng];
      if (!meM) meM = L.circleMarker(ll, { radius: 8, color: '#1f3a5f', fillOpacity: 0.9 }).addTo(map); else meM.setLatLng(ll);
      if (!line) line = L.polyline([ll, [target.lat, target.lng]], { color: '#b07a0c', weight: 3, dashArray: '8 10', opacity: 0.9 }).addTo(map);
      else line.setLatLngs([ll, [target.lat, target.lng]]);
      const dm = distanceM(p.lat, p.lng, target.lat, target.lng);
      $('#hdist').innerHTML = `📍 <b>${fmtDist(dm)}</b> ${T2('in linea d\'aria dalla tappa', 'as the crow flies to stage')} ${hunt.next} · <a href="#/c/${esc(target.share_slug)}">${T2('apri la tappa', 'open the stage')}</a>`;
      if (!fitted) { fitted = true; map.fitBounds([ll, [target.lat, target.lng]], { padding: [60, 60], maxZoom: 17 }); }
    };
    $('#hdist').innerHTML = `<a href="#/c/${esc(target.share_slug)}">${T2('Tocca il forziere per aprire la tappa', 'Tap the chest to open the stage')}</a>`;
    if (navigator.geolocation) {
      stopWatch();
      watchId = navigator.geolocation.watchPosition((p) => upd({ lat: p.coords.latitude, lng: p.coords.longitude }), () => {}, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
    }
    void tm;
  }
}

function topTools() {
  const l = LANG_LABEL[LANG];
  return `<p class="center small toptools" style="margin:2px 0 10px"><span translate="no">🌐 Lingua / Language: <a href="#" data-langsw>${l}</a></span> · <a href="#" data-logout>Esci</a></p>`;
}
function bindTopTools(root) {
  root.querySelector('[data-langsw]')?.addEventListener('click', (e) => { e.preventDefault(); openLangMenu(); });
  root.querySelector('[data-logout]')?.addEventListener('click', async (e) => { e.preventDefault(); await B.signOut(); location.hash = '#/'; route(); });
}

async function viewHome(user, prof) {
  app.innerHTML = `
    <div class="uhero sm" id="uhero2" aria-hidden="true"></div>
    <div class="homebar"><h1>Ciao ${esc(prof.display_name || '')}</h1>
      <span class="row" style="flex:0 0 auto;gap:8px"><a href="#/profilo" class="me" aria-label="Il mio profilo">${avatarHtml(prof.avatar_path, prof.display_name, 44)}</a>
      <button class="ghost" id="nearme" type="button" aria-label="Centra sulla mia posizione">📍</button></span></div>
    ${topTools()}
    <div id="hmap" class="map home"></div>
    <div class="chips"><button class="chip" id="numbtn" type="button" hidden>📊 Mostra i numeri sui pin</button></div>
    <div class="chips types" id="typebar"><button class="chip on" data-k="all">Tutto<span class="n"></span></button>${Object.entries(TYPES).map(([k, x]) => `<button class="chip" data-k="${k}"><span class="tico sm" style="background:${x.c}">${x.l}</span>${x.n}<span class="n"></span></button>`).join('')}
      <button class="chip" data-k="monu">${monuBadge('sm')}Monumenti<span class="n"></span></button>
      <button class="chip" data-k="lit">${litBadge('sm')}Scrittori<span class="n"></span></button>
      <button class="chip" data-k="arte">${artBadge('', 'sm')}Arte<span class="n"></span></button>
      <button class="chip" data-k="dating">${datingBadge('f', 'sm')}Dating<span class="n"></span></button>
      <button class="chip" data-k="mine"><span class="tico sm mine" style="background:#888">·</span>Miei<span class="n"></span></button></div>
    <p class="muted small" style="margin:2px 0 6px">Accendi i bottoni per vedere solo quelle categorie (si sommano). «Tutto» rimette tutti i pin. Il numero dice quanti ce ne sono nella zona.</p>
    <div id="statsbar"></div>
    <div id="tagcloud" class="chips cloud"></div>
    <div id="mm"></div>
    <div id="mygifts"></div>
    <a href="#/new" class="btn accent full" style="background:var(--accent)">＋ Lascia un contenuto in un luogo</a>
    <div class="row" style="margin-top:10px"><a href="#/profilo" class="btn ghost">👤 Il mio profilo</a><a href="#/rubrica" class="btn ghost">📒 La mia rubrica</a><a href="#/amici" class="btn ghost" id="frlink">👥 Amici</a><a href="#/novita" class="btn ghost" id="newlink">⭐ Novità</a></div>
    <div class="row" style="margin-top:10px"><a href="#/capsule" class="btn ghost">⏳ Capsula del tempo</a><a href="#/cacce" class="btn ghost">🗺️ Caccia al tesoro</a></div>
    <a href="#/gruppi" class="btn ghost full gruppi-btn" style="margin-top:10px">👥 Gruppi · associazioni, squadre e amici</a>
    <a href="#/sos" class="btn sos-btn full" style="margin-top:10px">🆘 Emergenza · numeri utili e pin SOS</a>
    <a href="#/montagna" class="btn ghost full montagna-btn" style="margin-top:8px">🏔️ Montagna · radioamatori e SOS LoRa</a>
    <a href="#/eventi" class="btn ghost full eventi-btn" style="margin-top:8px">🎉 Eventi · matrimoni e occasioni speciali</a>
    <div class="row" style="gap:8px;margin-top:8px"><a href="#/percorso/cammino-santiago" class="btn ghost" style="flex:1">🐚 Cammino di Santiago</a><a href="#/percorso/via-francigena" class="btn ghost" style="flex:1">🥾 Via Francigena</a></div>
    <a href="/blog/" class="btn ghost full" style="margin-top:8px">📰 ${T2('Blog · percorsi, creator e novità', 'Blog · routes, creators and news')}</a>
    <a href="#/arte" class="btn full artbtn" style="margin-top:10px">🎨 Ubi Arte · ${T2('mostre a cielo aperto', 'open-air exhibitions')}</a>
    <a href="#/sport" class="btn full sportbtn" style="margin-top:8px">🏋️ Ubi Sport · ${T2('percorsi di allenamento all\'aperto', 'outdoor training routes')}</a><div id="myart"></div>
    <a href="#/creator" id="crbtn" class="btn ghost full" style="margin-top:8px">⭐ Creator · ${T2('presentati e porta i tuoi follower su Ubi', 'introduce yourself and bring your followers to Ubi')}</a>${guideBtn('', 'Guida per il tuo settore')}
    <div id="adminrow" hidden>${ADMIN_LINKS}</div><div id="cashrow"></div>
    <div id="adslot" style="margin-top:10px"></div>
    <a href="#/dating" class="btn full datingbtn" style="margin-top:10px">💗 Ubi Dating · incontra chi ama i tuoi luoghi</a>
    ${inviteBox(false)}
    <h2 style="margin-top:22px">I miei contenuti</h2>
    <div id="list"><p class="muted center">Carico i tuoi contenuti…</p></div>
    <p class="center small"><a href="#" id="out">Esci (${esc(user.email)})</a></p>`;
  import('./assistente.js?v=202612232247').then((m) => { const h = $('#uhero2'); if (h) m.hero(h); }).catch(() => { /* facoltativo */ });
  $('#out').onclick = async (e) => { e.preventDefault(); await B.signOut(); location.hash = '#/'; route(); };
  B.followFeed().then((f) => { const seen = +store.get('ubi_news_seen') || 0; const n = f.filter((c) => Date.parse(c.created_at) > seen).length; if (n && $('#newlink')) $('#newlink').innerHTML = `⭐ Novità <span class="pill">${n}</span>`; }).catch(() => {});
  B.friendRequestsIn().then((r) => { if (r.length && $('#frlink')) $('#frlink').innerHTML = `👥 Amici <span class="pill">${r.length}</span>`; }).catch(() => {});
  bindTopTools(app);
  homeMap();
  B.mapStats().then((s) => {
    const el = $('#statsbar'); if (!el || !s) return;
    const newBadge = s.new_hour > 0 ? ` <span class="stats-new">+${s.new_hour} nell'ultima ora</span>` : '';
    el.innerHTML = `<p class="muted small stats-line">📍 <b>${s.total.toLocaleString('it-IT')}</b> contenuti su Ubi in tutto il mondo${newBadge}</p>`;
  }).catch(() => {});
  bindInvite(app);
  B.creatorMine().then((m) => { const b = $('#crbtn'); if (!b || !m) return;
    if (m.status === 'attivo') { b.href = '#/creator-pannello'; b.className = 'btn full'; b.textContent = '⭐ ' + T2('Area creator', 'Creator area'); }
    else if (m.status !== 'rifiutata') b.textContent = '⭐ ' + T2('Creator · stato della tua candidatura', 'Creator · your application status'); }).catch(() => {});
  B.myArtists().then((l) => { const b = $('#myart'); if (b && l.length) b.innerHTML = l.map((a) => `<a class="btn ghost full" style="margin-top:8px" href="#/arte-pannello/${esc(a.slug)}">📊 ${esc(a.name)} · ${T2('pannello', 'dashboard')}</a>`).join(''); }).catch(() => {});
  drawAdSlot($('#adslot'));
  B.myGifts().then((gs) => {
    const live = gs.filter((g) => ['open', 'not_yet', 'unlocked'].includes(g.state));
    if (live.length && $('#mygifts')) $('#mygifts').innerHTML = `<a class="card item glink giftcta" href="${live.length === 1 ? `#/doni/${esc(live[0].id)}` : '#/doni'}">
      <div class="ico">${giftIcon(live[0].theme, true)}</div><div><div class="t">${live.length === 1 ? T2('Hai un regalo da aprire', 'You have a gift to open') : T2(`Hai ${live.length} regali`, `You have ${live.length} gifts`)}</div>
      <div class="meta"><span translate="no">${esc(live[0].business)}</span> · ${T2('fino al', 'until')} ${dLong(live[0].expires_at)}</div></div></a>`;
  }).catch(() => {});
  B.isAdmin().then((ok) => { if (ok && $('#adminrow')) $('#adminrow').hidden = false; });
  drawCashRow();
  let items;
  try { items = await B.listMine(); } catch (err) { if ($('#list')) msg($('#list'), errText(err)); return; }
  if (!$('#list')) return;   // l'utente ha già cambiato pagina mentre i pin si caricavano
  if (!items.length) { $('#list').innerHTML = '<div class="card center muted">Non hai ancora lasciato nulla.<br>Inizia da un luogo che conta per te.</div>'; return; }
  // cerca nei miei contenuti: testo (titolo, indizio, tag) + categoria
  const CATS = [['all', 'Tutto'], ...Object.entries(TYPES).map(([k, x]) => [k, x.n]), ['monu', 'Monumenti'], ['lit', 'Scrittori'], ['dating', 'Dating']];
  const cnt = { all: items.length }; items.forEach((c) => { const k = pinCat(c); cnt[k] = (cnt[k] || 0) + 1; });
  let cat = 'all';   // l'elenco di tutti i pin si vede subito, senza dover toccare una categoria
  const catIcon = (k) => k === 'all' ? '<span class="tico sm" style="background:#888">★</span>' : k === 'monu' ? monuBadge('sm') : k === 'lit' ? litBadge('sm') : k === 'dating' ? datingBadge('f', 'sm') : `<span class="tico sm" style="background:${TYPES[k].c}">${TYPES[k].l}</span>`;
  $('#list').innerHTML = `<input id="mysearch" type="search" placeholder="🔍 Cerca nei miei contenuti (titolo, indizio, #tag)" autocomplete="off">
    <div class="mycats" id="mycats">${CATS.filter(([k]) => k === 'all' || cnt[k]).map(([k, n]) => `<button type="button" class="mycat" data-c="${k}" aria-expanded="false">${catIcon(k)}<span class="lbl">${esc(n)}</span><span class="n">${cnt[k] || 0}</span></button>`).join('')}</div>
    <p class="muted small" id="mycount"></p><div id="myitems"></div>`;
  const drawMine = () => {
    const q = $('#mysearch').value.trim().toLowerCase().replace(/^#/, '');
    if (!cat && !q) { $('#mycount').textContent = 'Tocca una categoria per aprire i tuoi contenuti, oppure cerca qui sopra.'; $('#myitems').innerHTML = ''; return; }
    const vis = items.map((c, i) => [c, i]).filter(([c]) => (!cat || cat === 'all' || pinCat(c) === cat) &&
      (!q || `${c.title} ${c.hint || ''} ${(c.tags || []).join(' ')}`.toLowerCase().includes(q)));
    $('#mycount').textContent = `${vis.length} di ${items.length} contenuti`;
    $('#myitems').innerHTML = vis.slice(0, 200).map(([c, i]) => `
    <div class="card" data-i="${i}">
      <div class="item"><div class="ico">${c.is_dating ? datingBadge(prof.dating_gender) : pinBadge(c)}</div>
        <div><div class="t">${esc(c.title)}</div>
        <div class="meta">${c.is_dating ? '💗 Dating · ' : ''}${c.friends_only ? '👥 Solo amici' : VIS[c.visibility]}${c.password_hash ? ' · 🔒 password' : ''} · ${new Date(c.created_at).toLocaleDateString(LOC)}</div></div></div>
      ${tagChips(c.tags)}
      <div class="actions">
        <button class="ghost" data-a="share">Condividi</button>
        <a class="btn ghost" href="#/c/${esc(c.share_slug)}">Apri</a>
        <a class="btn ghost" href="#/edit/${esc(c.share_slug)}">Modifica</a>
        ${!c.is_dating && !c.hunt_id && !c.exhibition_id ? '<button class="ghost" data-a="clone">Clona</button>' : ''}
        <button class="danger" data-a="del">Elimina</button>
      </div></div>`).join('') + (vis.length > 200 ? '<p class="muted small center">Ne mostro 200: scrivi qualcosa nella ricerca per trovare gli altri.</p>' : '');
  };
  $('#mysearch').oninput = drawMine;
  $('#mycats').querySelectorAll('.mycat').forEach((x) => { const on = x.dataset.c === cat; x.classList.toggle('on', on); x.setAttribute('aria-expanded', on ? 'true' : 'false'); });
  $('#mycats').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; cat = cat === b.dataset.c ? '' : b.dataset.c; $('#mycats').querySelectorAll('.mycat').forEach((x) => { const on = x.dataset.c === cat; x.classList.toggle('on', on); x.setAttribute('aria-expanded', on ? 'true' : 'false'); }); drawMine(); if (cat) $('#mycount').scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  drawMine();
  $('#list').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b || !b.closest('.card[data-i]')) return;
    const c = items[+b.closest('.card').dataset.i];
    if (b.dataset.a === 'share') return shareSheet(c.title, c.share_slug, b.closest('.card'), c.hint);
    if (b.dataset.a === 'clone') { try { sessionStorage.setItem('ubi_clone_slug', c.share_slug); } catch { /* */ } location.hash = `#/c/${c.share_slug}`; return; }
    if (b.dataset.a === 'del') {
      if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Conferma eliminazione'; return; }
      b.disabled = true;
      try { await B.remove(c); route(); } catch (err) { alertIn(b.closest('.card'), errText(err)); }
    }
  };
}
const alertIn = (el, text) => el.insertAdjacentHTML('beforeend', `<div class="msg err">${text}</div>`);

// Testo pronto per condividere un pin (nella lingua dell'app)
const pinShareText = (title) => L5(
  `📍 «${title}» — un ricordo lasciato in questo luogo con Ubi: si apre solo quando ci arrivi. #Ubi #ubipin #ricordi`,
  `📍 «${title}» — a memory left in this place with Ubi: it only opens when you get there. #Ubi #ubipin #memories`,
  `📍 «${title}» — un recuerdo dejado en este lugar con Ubi: solo se abre cuando llegas. #Ubi #ubipin #recuerdos`,
  `📍 „${title}“ — eine Erinnerung, an diesem Ort mit Ubi hinterlassen: Sie öffnet sich nur, wenn du ankommst. #Ubi #ubipin #Erinnerungen`,
  `📍 « ${title} » — un souvenir laissé dans ce lieu avec Ubi : il ne s'ouvre que quand tu arrives. #Ubi #ubipin #souvenirs`);
// Caccia al tesoro: si condivide il link della tappa 1, con un messaggio che parla del gioco e del premio
const huntShareText = (title, prize) => L5(
  `🗺️ Caccia al tesoro «${title}» con Ubi!${prize ? ` In regalo a chi completa: ${prize}.` : ''} Parti dalla tappa 1: il resto lo scopri giocando. #cacciaaltesoro #caccialtesoro #Ubi #ubipin`,
  `🗺️ Treasure hunt «${title}» on Ubi!${prize ? ` Prize: ${prize}.` : ''} Start from stage 1 — you'll discover the rest by playing. #treasurehunt #Ubi #ubipin`,
  `🗺️ ¡Búsqueda del tesoro «${title}» con Ubi!${prize ? ` Premio: ${prize}.` : ''} Empieza por la etapa 1: el resto lo descubres jugando. #búsquedadeltesoro #Ubi #ubipin`,
  `🗺️ Schatzsuche „${title}“ mit Ubi!${prize ? ` Preis: ${prize}.` : ''} Beginne bei Etappe 1: Den Rest entdeckst du beim Spielen. #Schatzsuche #Ubi #ubipin`,
  `🗺️ Chasse au trésor « ${title} » avec Ubi !${prize ? ` Prix : ${prize}.` : ''} Commence par l'étape 1 : le reste, tu le découvres en jouant. #chasseautrésor #Ubi #ubipin`);
function shareSheet(title, slug, container, hint = '', hunt = null) {
  const url = shareUrl(slug);
  const old = container.querySelector('.share'); if (old) { old.remove(); return; }
  const text = hunt ? huntShareText(hunt.title, hunt.prize) : pinShareText(title);
  container.insertAdjacentHTML('beforeend', `
    <div class="share"><p class="linkbox">${esc(url)}</p>
      <div class="actions"><button data-s="copy">Copia messaggio e link</button></div>
      ${socialButtons(url, text, hunt ? { k: 'hunt', title: hunt.title, prize: hunt.prize || '', steps: hunt.steps || 0 } : { k: 'pin', title, hint: hint || '' })}</div>`);
  const box = container.querySelector('.share');
  bindSocials(box);
  box.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    e.stopPropagation();
    if (b.dataset.s === 'copy') { try { await navigator.clipboard.writeText(`${text} ${url}`); b.textContent = 'Copiato ✓'; } catch { b.textContent = 'Copia a mano il link'; } }
  };
}
// Riquadro "Condividi questo pin": pulsante grande (menu del telefono con immagine) + link + social
function pinShareCard(title, slug, hint = '', hunt = null) {
  return `<div class="card pinshare" data-slug="${esc(slug)}" data-title="${esc(title)}" data-hint="${esc(hint || '')}"${hunt ? ` data-hunt="${esc(JSON.stringify(hunt))}"` : ''}>
    <button type="button" class="accent full" data-pinshare>📤 ${hunt ? 'Condividi la caccia' : 'Condividi questo pin'}</button>
    <p class="muted small" style="margin:8px 0 0">${hunt ? 'Si condivide il link della <b>tappa 1</b> con un\'immagine della caccia e il premio: le altre tappe si scoprono giocando.' : 'Pubblicalo sui social o mandalo agli amici: chi lo apre scopre il luogo e Ubi.'}</p>
    <div class="pinsharemsg"></div><div class="pinsharebox"></div></div>`;
}
function bindPinShare(root = document) {
  root.querySelectorAll('.pinshare').forEach((c) => {
    const { slug, title, hint } = c.dataset; const url = shareUrl(slug);
    let hunt = null; try { hunt = c.dataset.hunt ? JSON.parse(c.dataset.hunt) : null; } catch { /* pin normale */ }
    const text = hunt ? huntShareText(hunt.title, hunt.prize) : pinShareText(title);
    const filePromise = cardFile(hunt ? { k: 'hunt', title: hunt.title, prize: hunt.prize, steps: hunt.steps } : { k: 'pin', title, hint }, url);
    shareSheet(title, slug, c.querySelector('.pinsharebox'), hint, hunt);
    c.querySelector('[data-pinshare]').onclick = async () => {
      navigator.clipboard?.writeText(`${text} ${url}`).catch(() => {});
      if (navigator.share) {
        try {
          const file = await filePromise;
          let data = { title: `Ubi — ${hunt ? hunt.title : title}`, text, url };
          // con l'immagine il link va dentro il testo: alcune app (Facebook) se ricevono anche «url» scartano la foto
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) data = { files: [file], text: `${text} ${url}` };
          await navigator.share(data);
        } catch (err) { if (err && err.name !== 'AbortError') msg(c.querySelector('.pinsharemsg'), 'Messaggio e link copiati ✓ Incollali dove vuoi.', 'ok'); }
      } else msg(c.querySelector('.pinsharemsg'), 'Messaggio e link copiati ✓ Incollali dove vuoi, oppure usa le icone qui sotto.', 'ok');
    };
  });
}

async function viewNew(ed = null, opts = {}) {
  const dating = !!opts.dating;
  const hunt = opts.hunt || null;                      // { id, title, step }: tappa di una caccia al tesoro
  const isStage = !!(hunt || (ed && ed.hunt_id));
  const capsuleOn = !!opts.capsule || !!(ed && ed.unlock_at);
  const maxTags = dating ? MAX_TAGS_DATING : MAX_TAGS;
  const lastPt = lastPoint();
  const s = { sel: new Set(), book: [], tags: new Set(), kind: 'file', file: null, media_type: null, duration: null, lat: null, lng: null, source: null, radius: CONFIG.DEFAULT_RADIUS_M, vis: dating || hunt ? 'public' : 'restricted' };
  if (ed) {
    Object.assign(s, {
      tags: new Set(ed.tags || []), kind: ['photo', 'video', 'audio'].includes(ed.media_type) ? 'file' : ed.media_type,
      media_type: ed.media_type, radius: ed.unlock_radius_m, vis: ed.friends_only ? 'friends' : ed.visibility,
    });
  }
  app.innerHTML = `
    <h1>${dating ? (ed ? '💗 Modifica il biglietto' : '💗 Nuovo biglietto dating')
      : hunt ? `🗺️ Tappa ${hunt.step} · ${esc(hunt.title)}`
      : opts.capsule && !ed ? '⏳ Nuova capsula del tempo' : (ed ? 'Modifica contenuto' : 'Nuovo contenuto')}</h1>
    <div id="quota"></div>
    ${hunt ? `<div class="card datingtips" style="background:#fff8ee;border-color:#f3d9b8"><b>Come funziona la tappa</b><ul class="small">
      <li>Nel campo <b>Indizio</b> scrivi cosa si vede prima di arrivare (es. «Dove il tram fa capolinea»).</li>
      <li>Nel <b>contenuto</b> (testo, foto o video) metti l'indizio per la tappa ${hunt.step + 1} oppure, se è l'ultima, un messaggio di congratulazioni.</li>
      <li>Le tappe dalla 2 in poi compaiono sulla mappa <b>solo dopo aver trovato la precedente</b>.</li>
      <li>Chi sblocca l'<b>ultima tappa</b> riceve un <b>codice premio unico</b> da mostrarti.</li></ul></div>` : ''}
    ${ed ? '<div class="msg info">Il link già condiviso resta lo stesso: chi lo apre vedrà la versione aggiornata.</div>' : ''}
    ${dating ? `<div class="card datingtips"><b>Come funziona il biglietto</b>
      <ul class="small"><li>Lo lasci in un luogo che ami: sulla mappa appare con il tuo pallino ${datingBadge('f', 'sm')}${datingBadge('m', 'sm')}.</li>
      <li>Lo può aprire solo chi è iscritto a Ubi Dating (18+) ed è <b>arrivato fin lì</b>: avrete già una passione in comune.</li>
      <li>Resti <b>anonimo</b>: chi ti risponde vede solo il biglietto. Vi scoprite solo se scegliete entrambi «Voglio conoscerti».</li>
      <li><b>Consiglio:</b> registra un breve <b>video dal vivo</b>, sul posto: è il modo più sincero per presentarti.</li>
      <li>Non scrivere dove abiti, il cognome o i tuoi orari. Scegli un luogo pubblico.</li></ul></div>` : ''}
    <div class="card"><h2>1 · Cosa vuoi lasciare</h2>
      <div class="seg" id="kind"><button class="on" data-k="file">Galleria</button><button data-k="text">Testo</button><button data-k="link">Link</button></div>
      <div id="k-file"><label for="file">Foto, video (max ${CONFIG.MAX_VIDEO_SECONDS} s) o audio</label>
        <input id="file" type="file" accept="image/*,video/*,audio/*">
        <div class="row" style="margin-top:8px"><button type="button" class="ghost" id="capv">🎥 Registra ora un video</button><button type="button" class="ghost" id="capp">📷 Scatta ora</button></div>
        <input id="capvf" type="file" accept="video/*" capture="user" hidden><input id="cappf" type="file" accept="image/*" capture="environment" hidden>
        <p class="muted small">💡 Un <b>video registrato in tempo reale</b>, sul posto e dedicato a chi lo aprirà, rende il pin molto più emozionante (max ${CONFIG.MAX_VIDEO_SECONDS} s). Foto e video pesanti li <b>alleggeriamo noi</b> sul tuo telefono prima di caricarli.</p>
        <p class="muted small">Un file per contenuto. <b>Vuoi lasciare tante foto?</b> Crea un album condiviso (Google Foto, iCloud, Drive…), scegli <a href="#" id="toalbum">Link</a> e incolla il link dell'album.</p></div>
      <div id="k-text" hidden><label for="txt">Il tuo testo</label>
        <textarea id="txt" maxlength="2000" rows="6" placeholder="Es. una dedica, le istruzioni per lo scatto, l'indizio per la caccia al tesoro…"></textarea>
        <p class="muted small"><span id="txtn">0</span>/2000 caratteri</p></div>
      <div id="k-link" hidden><label for="url">Link</label>
        <textarea id="url" rows="2" inputmode="url" placeholder="https://…  oppure incolla il messaggio di condivisione"></textarea>
        <p class="muted small">Qualsiasi link: un video (YouTube, Vimeo, Drive…), un percorso da seguire (Wikiloc, Komoot…), un sito, una mappa, un documento.
        <b>Tante foto in un pin:</b> incolla il link di un album condiviso (Google Foto: album → Condividi → Crea link; iPhone: Foto → album condiviso → Sito web pubblico → copia il link).
        Puoi incollare anche tutto il messaggio di condivisione: il link lo troviamo noi. Per i video più lunghi di ${CONFIG.MAX_VIDEO_SECONDS} secondi caricali su YouTube (anche "non in elenco") e incolla qui il link.</p>
        <div id="urlok" class="small"></div></div>
      <div id="k-extra" hidden><label for="xurl">🔗 Aggiungi un link <span class="muted">(facoltativo)</span></label>
        <input id="xurl" inputmode="url" placeholder="https://…  sito, mappa, prenotazione, documento">
        <p class="muted small">Sotto il contenuto comparirà il pulsante «Apri il link».</p></div>
      <div id="pm"></div><div class="preview" id="preview"></div>
    </div>
    <div class="card"><h2>2 · Dove</h2>
      <button class="full" id="gps" type="button">📍 Usa la mia posizione attuale</button>
      ${!ed && lastPt ? `<button class="ghost full" id="lastpt" type="button" style="margin-top:8px">📌 Stesso punto dell'ultimo pin</button><p class="muted small center" style="margin:4px 0 0">${lastPt.lat}, ${lastPt.lng}</p>` : ''}
      <label for="addr">…oppure cerca un indirizzo o un luogo</label>
      <div class="row"><input id="addr" type="search" enterkeyhint="search" autocomplete="off" placeholder="Es. Alghero, via Sant'Antioco"><button id="find" type="button" class="ghost" style="flex:0 0 auto">🔎 Cerca</button></div>
      <div id="addrres"></div>
      <label for="coords">…oppure scrivi le coordinate</label>
      <div class="row"><input id="coords" inputmode="decimal" placeholder="41.8902, 12.4922"><button id="setc" type="button" class="ghost" style="flex:0 0 auto">Imposta</button></div>
      <p class="muted small">…oppure tocca un punto sulla mappa (puoi anche trascinare lo spillo).</p>
      <div id="map" class="map"></div>
      <div id="lm"></div>
      <label for="radius">Si sblocca entro <span class="range-out" id="rout">${s.radius} m</span></label>
      <input id="radius" type="range" min="10" max="500" step="5" value="${s.radius}">
    </div>
    <div class="card"><h2>3 · Descrizione</h2>
      <label for="title">Titolo</label><input id="title" maxlength="120" required placeholder="Es. Buon anniversario">
      <label for="hint">Indizio (visibile prima dello sblocco)</label>
      <textarea id="hint" maxlength="500" placeholder="Es. Dove ci siamo detti sì, vicino alla fontana"></textarea>
      <label>${dating ? 'Raccontati con i tag' : 'Tag'} <span class="muted small" id="tagn">(0/${maxTags})</span></label>
      ${dating ? '<p class="muted small">Li vedono solo gli iscritti a Ubi Dating: aiutano a trovare chi cerca le tue stesse cose. Sono facoltativi.</p>' : ''}
      <div class="chips" id="tags"></div>
      <div class="row" style="margin-top:8px;flex-wrap:nowrap"><input id="newtag" maxlength="24" placeholder="Aggiungi un tag tuo…" enterkeyhint="done">
        <button id="addtag" type="button" class="ghost" style="flex:0 0 auto">＋</button></div>
      ${dating ? '' : `<label>Icona sulla mappa</label><div class="icopick" id="icopick"></div><p class="muted small">Il cerchio bianco 🏪 è il <b>logo del negozio</b>: compare quando il pin è collegato a un negozio con il logo (Admin → Negozi).</p>`}
    </div>
    <div class="card" ${dating || hunt ? 'hidden' : ''}><h2>⏳ Capsula del tempo <span class="muted small">(facoltativo)</span></h2>
      <label class="inline"><input type="checkbox" id="capsule" ${capsuleOn ? 'checked' : ''}><span>Si può aprire solo <b>da una data e un'ora</b> nel futuro (compleanni, anniversari, «da aprire tra 10 anni»…)</span></label>
      <div id="capbox" ${capsuleOn ? '' : 'hidden'}>
        <label for="unlockat">Si apre dal</label><input id="unlockat" type="datetime-local">
        <label class="inline"><input type="checkbox" id="anywhere" ${ed && ed.open_anywhere ? 'checked' : ''}><span>Dopo quella data si può aprire <b>anche da lontano</b>, senza andare sul posto</span></label>
        <p class="muted small">Prima della data chi lo riceve vede solo titolo, indizio e il conto alla rovescia.</p></div>
      <div style="margin-top:12px"><label class="inline"><input type="checkbox" id="expiry" ${ed && ed.expires_at ? 'checked' : ''}><span>Il pin <b>scompare dalla mappa dopo una data</b> (scadenza)</span></label>
      <div id="expirybox" ${ed && ed.expires_at ? '' : 'hidden'}>
        <label for="expiresat">Scade il</label><input id="expiresat" type="datetime-local">
        <p class="muted small">Dopo questa data il pin non compare più sulla mappa e non è apribile.</p></div></div></div>
    ${dating ? `<div class="card"><h2>4 · Chi può aprirlo</h2>
      <div class="msg info small">💗 I biglietti dating sono <b>visibili a tutti</b> sulla mappa, ma solo gli iscritti a Ubi Dating (18+) che arrivano sul posto possono aprirli e risponderti. Ti avvisiamo via email a ogni risposta.</div></div>` : ''}
    <div class="card" id="grpcard" hidden><h2>👥 Pubblica in un gruppo</h2>
      <select id="grp"></select>
      <div id="grpopts" hidden>
        <label class="inline"><input type="checkbox" id="grponly"><span>Solo gli <b>iscritti al gruppo</b> lo vedono (altrimenti è pubblico, con l'icona del gruppo)</span></label>
        <label class="inline"><input type="checkbox" id="grpfar"><span>Si può aprire <b>anche da lontano</b>, senza andare sul posto</span></label></div></div>
    <div class="card" id="viscard" ${dating ? 'hidden' : ''}><h2>4 · Chi può aprirlo</h2>
      <div class="seg" id="vis"><button data-v="restricted" class="on">Persone scelte</button><button data-v="friends">👥 Solo amici</button><button data-v="public">Tutti</button><button data-v="hidden">Solo io</button></div>
      <div class="muted small" id="v-friends" hidden>Lo apre solo chi è tuo amico su Ubi, anche chi lo diventa dopo. <a href="#/amici">I miei amici</a></div>
      <div id="v-restricted">
        <div id="groupbox" hidden><label>👥 Gruppi <span class="muted small">(un tocco seleziona tutti i membri)</span></label><div class="chips" id="groupchips"></div></div>
        <label>Dalla tua rubrica <span class="muted small" id="seln"></span></label>
        <div class="chips" id="book"><span class="muted small">Carico la rubrica…</span></div>
        <details class="quickadd"><summary>＋ Aggiungi un contatto alla rubrica</summary>
          <div class="row" style="flex-wrap:nowrap;margin-top:8px"><input id="qname" maxlength="60" placeholder="Nome"><input id="qemail" type="email" placeholder="email@esempio.it"></div>
          <button type="button" class="ghost full" id="qadd" style="margin-top:8px">Salva e seleziona</button><div id="qm"></div></details>
        <label for="emails">Altre email (facoltative)</label>
        <textarea id="emails" placeholder="maria@esempio.it, luca@esempio.it"></textarea>
        <p class="muted small">Solo chi accede con queste email potrà vederlo.</p>
        <div class="msg info small">📧 ${CONFIG.EMAIL_AUTO ? 'Quando premi <b>Fissa nel luogo</b>, le persone scelte ricevono <b>in automatico un\'email</b> con il link al pin.' : 'Dopo il salvataggio potrai avvisare le persone scelte con un\'email già scritta.'} Puoi anche mandare il link con WhatsApp.</div></div>
      ${isStage ? `<label for="pwd">🧩 Risposta all'indovinello ${ed && ed.has_password ? '(lascia vuoto per tenere quella attuale)' : '(facoltativa)'}</label>
      <input id="pwd" type="text" autocomplete="off" maxlength="64" placeholder="${ed && ed.has_password ? '🔒 risposta attuale mantenuta' : 'Es. campanile'}">
      <p class="muted small">Chi gioca deve <b>scriverla giusta</b>, oltre a essere sul posto, per sbloccare questa tappa. Maiuscole, accenti e spazi non contano. Scrivi l'indovinello nell'<b>indizio</b> di questa tappa o nel contenuto della tappa prima.</p>`
      : `<label for="pwd">${ed && ed.has_password ? 'Nuova password (lascia vuoto per mantenere quella attuale)' : 'Password (facoltativa)'}</label>
      <input id="pwd" type="text" autocomplete="off" maxlength="64" placeholder="${ed && ed.has_password ? '🔒 password attuale mantenuta' : 'Lascia vuoto per nessuna password'}">`}
      ${ed && ed.has_password ? '<label class="inline"><input type="checkbox" id="nopwd"><span>Togli la password</span></label>' : ''}
      <label class="inline" style="margin-top:12px"><input type="checkbox" id="replies" ${!ed || ed.replies_enabled !== false ? 'checked' : ''}>
        <span>Chi sblocca il pin può <b>lasciarmi una risposta</b> (testo, foto, video o audio): mi arriva un'email.</span></label>
    </div>
    <div id="sm"></div>
    <button class="full accent" id="save">${ed ? 'Salva le modifiche' : 'Fissa nel luogo'}</button>
    <p class="center"><a href="${ed ? `#/c/${esc(ed.share_slug)}` : '#/'}">Annulla</a></p>`;

  // --- tag
  const allTags = dating ? [] : [...TAGS_SUGGESTED];   // nel dating: tag tuoi (quelli dei gruppi sono a parte)
  const chip = (t) => `<button type="button" class="chip ${s.tags.has(t) ? 'on' : ''}" data-t="${esc(t)}">#${esc(t)}</button>`;
  const drawTags = () => {
    $('#tags').innerHTML = dating
      ? DATING_TAGS.map(([g, list]) => `<div class="taggroup"><div class="muted small"><b>${g}</b></div>${list.map(chip).join('')}</div>`).join('')
        + (allTags.length ? `<div class="taggroup"><div class="muted small"><b>I tuoi tag</b></div>${allTags.map(chip).join('')}</div>` : '')
      : allTags.map(chip).join('');
    $('#tagn').textContent = `(${[...s.tags].filter((t) => !t.startsWith('ico-')).length}/${maxTags})`;
  };
  const toggleTag = (t, forceOn = false) => {
    if (s.tags.has(t) && !forceOn) s.tags.delete(t);
    else if (s.tags.size >= maxTags && !s.tags.has(t)) { msg($('#sm'), `Massimo ${maxTags} tag per contenuto.`); return; }
    else s.tags.add(t);
    msg($('#sm'), ''); drawTags();
  };
  $('#tags').onclick = (e) => { const b = e.target.closest('button'); if (b) toggleTag(b.dataset.t); };
  // --- icona sulla mappa (tag nascosto «ico-…»)
  const curIco = () => [...s.tags].find((t) => t.startsWith('ico-')) || '';
  const drawIcons = () => {
    if (!$('#icopick')) return;
    $('#icopick').innerHTML = `<button type="button" class="icoauto ${curIco() ? '' : 'on'}" data-ico="">Automatica</button>` + PIN_ICONS.map(([k, ch, col, n]) =>
      `<button type="button" class="${curIco() === 'ico-' + k ? 'on' : ''}" data-ico="${k}" title="${n}"><span class="tico" style="background:${col}">${ch}</span></button>`).join('');
  };
  if ($('#icopick')) $('#icopick').onclick = (e) => {
    const b = e.target.closest('[data-ico]'); if (!b) return;
    const old = curIco(); if (old) s.tags.delete(old);
    if (b.dataset.ico) { if (s.tags.size >= maxTags) { if (old) s.tags.add(old); return msg($('#sm'), `Massimo ${maxTags} tag (l'icona ne usa uno): togline uno.`); } s.tags.add('ico-' + b.dataset.ico); }
    msg($('#sm'), ''); drawIcons(); drawTags();
  };
  drawIcons();
  const addCustom = () => {
    const t = normTag($('#newtag').value); if (!t) return;
    if (!allTags.includes(t) && !(dating && DATING_FLAT.has(t))) allTags.unshift(t);
    toggleTag(t, true); $('#newtag').value = '';
  };
  $('#addtag').onclick = addCustom;
  $('#newtag').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); addCustom(); } };
  drawTags();

  // --- tipo contenuto
  $('#kind').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    s.kind = b.dataset.k;
    [...$('#kind').children].forEach((x) => x.classList.toggle('on', x === b));
    $('#k-file').hidden = s.kind !== 'file'; $('#k-link').hidden = s.kind !== 'link'; $('#k-text').hidden = s.kind !== 'text'; $('#k-extra').hidden = s.kind === 'link' || !!dating;
    $('#preview').innerHTML = ''; msg($('#pm'), '');
  };
  $('#toalbum').onclick = (e) => { e.preventDefault(); $('#kind button[data-k="link"]').click(); $('#url').focus(); };
  $('#txt').oninput = () => { $('#txtn').textContent = $('#txt').value.length; };
  $('#url').oninput = () => {
    const u = extractUrl($('#url').value);
    $('#urlok').innerHTML = !$('#url').value.trim() ? '' : u ? `<span style="color:var(--ok)">✓ Link trovato: <b>${esc(hostOf(u))}</b></span>` : '<span style="color:var(--err)">Non trovo un link valido (deve iniziare con https://)</span>';
  };
  $('#capv').onclick = () => $('#capvf').click();
  $('#capp').onclick = () => $('#cappf').click();
  $('#capvf').onchange = () => handleFile($('#capvf').files[0]);
  $('#cappf').onchange = () => handleFile($('#cappf').files[0]);
  $('#file').onchange = () => handleFile($('#file').files[0]);
  const clearFile = () => {
    s.file = null; s.duration = null; $('#preview').innerHTML = ''; msg($('#pm'), '');
    ['#file', '#capvf', '#cappf'].forEach((k) => { $(k).value = ''; });   // così si può riscegliere anche lo stesso file
  };
  const addRemoveBtn = () => {
    $('#preview').insertAdjacentHTML('beforeend', '<button type="button" class="ghost full" id="rmfile" style="margin-top:8px">✕ Togli il file e scegline un altro</button>');
    $('#rmfile').onclick = () => { clearFile(); if (ed && ['photo', 'video', 'audio'].includes(ed.media_type)) showCurrentFile(); };
  };
  const handleFile = async (f) => {
    s.file = null; s.duration = null; s.needShrink = false; $('#preview').innerHTML = ''; msg($('#pm'), '');
    ['#file', '#capvf', '#cappf'].forEach((k) => { $(k).value = ''; });
    if (!f) return;
    const type = f.type.split('/')[0];
    if (!['image', 'video', 'audio'].includes(type)) return msg($('#pm'), 'Formato non supportato.');
    if (type === 'image') {
      let img = f;
      try { const b = await fitImage(f, 2000); if (b.size < f.size) img = new File([b], 'foto.jpg', { type: 'image/jpeg' }); } catch { /* resta l'originale */ }
      if (img.size > CONFIG.MAX_FILE_MB * 1048576) return msg($('#pm'), `Foto troppo grande (max ${CONFIG.MAX_FILE_MB} MB).`);
      $('#preview').innerHTML = `<img src="${URL.createObjectURL(img)}" alt="anteprima">`; s.media_type = 'photo'; s.file = img; addRemoveBtn(); return;
    }
    if (type === 'audio' && f.size > CONFIG.MAX_FILE_MB * 1048576) return msg($('#pm'), `Audio troppo grande (max ${CONFIG.MAX_FILE_MB} MB).`);
    const url = URL.createObjectURL(f);
    const el = document.createElement(type); el.controls = true; el.preload = 'metadata'; el.src = url; if (type === 'video') el.playsInline = true;
    const dur = await new Promise((res) => { el.onloadedmetadata = () => res(el.duration); el.onerror = () => res(NaN); setTimeout(() => res(el.duration), 8000); });
    if (!Number.isFinite(dur)) return msg($('#pm'), 'Non riesco a leggere la durata del file. Prova con un altro formato (MP4, M4A, MP3).');
    if (type === 'video' && dur > CONFIG.MAX_VIDEO_SECONDS + 0.5) {
      return msg($('#pm'), `Il video dura ${Math.round(dur)} s: il massimo è ${CONFIG.MAX_VIDEO_SECONDS}. Accorcialo, oppure caricalo su YouTube e usa "Link".`);
    }
    $('#preview').append(el); s.media_type = type; s.duration = Math.round(dur);
    if (type === 'video' && f.size > VIDEO_TARGET_MB * 1048576) {
      // video pesante: lo riduciamo sul telefono (gratis, nessun servizio esterno). Serve un tocco per partire.
      if (!canShrinkVideo()) return msg($('#pm'), `Il video pesa ${Math.round(f.size / 1048576)} MB (max ${CONFIG.MAX_FILE_MB}) e questo browser non sa ridurlo. Registralo in qualità più bassa (su iPhone: Impostazioni › Fotocamera › Registra video › 720p) oppure usa un link YouTube.`);
      s.needShrink = true;
      $('#preview').insertAdjacentHTML('beforeend', `<button type="button" class="accent full" id="shrink" style="margin-top:8px">🎬 Alleggerisci il video (circa ${Math.max(5, Math.round(dur))} secondi)</button>
        <p class="muted small">Pesa ${Math.round(f.size / 1048576)} MB: lo riduciamo noi sul tuo dispositivo. Tieni lo schermo acceso e resta su questa pagina.</p>`);
      $('#shrink').onclick = async () => {
        const b = $('#shrink'); b.disabled = true;
        try {
          const out = await shrinkVideo(el, dur, (pc) => { b.textContent = `Riduco il video… ${pc}%`; });
          if (out.size > CONFIG.MAX_FILE_MB * 1048576) throw new Error('Anche ridotto è troppo pesante: accorcialo un po\'.');
          s.file = out; s.needShrink = false;
          b.remove(); $('#preview').querySelector('p.muted')?.remove();
          el.src = URL.createObjectURL(out);
          msg($('#pm'), `Fatto ✓ Da ${Math.round(f.size / 1048576)} MB a ${(out.size / 1048576).toFixed(1)} MB.`, 'ok');
          addRemoveBtn();
        } catch (e) { b.disabled = false; b.textContent = '🎬 Riprova ad alleggerire'; msg($('#pm'), errText(e)); }
      };
      return;
    }
    s.file = f; addRemoveBtn();
  };
  // avvisi sui limiti del piano gratuito (si vedono solo quando ci si avvicina)
  if (!ed) B.myQuota().then((q) => {
    if (!q || q.unlimited || !$('#quota')) return;
    const near = [];
    if (q.pins >= q.max_pins) return msg($('#quota'), LIMIT_MSG.UBI_LIMITE_PIN + proBtn, 'info');
    if (q.pins >= q.max_pins - 50) near.push(`ti restano <b>${q.max_pins - q.pins} pin</b>`);
    if (q.files >= q.max_files) near.push('hai finito i <b>file</b> (puoi fare pin di testo o link)');
    else if (q.files >= q.max_files - 10) near.push(`ti restano <b>${q.max_files - q.files} file</b>`);
    if (q.videos >= q.max_videos) near.push('hai finito i <b>video</b>');
    else if (q.videos >= q.max_videos - 2) near.push(`ti restano <b>${q.max_videos - q.videos} video</b>`);
    if (near.length) msg($('#quota'), `Piano gratuito: ${near.join(', ')}.` + proBtn, 'info');
  });

  // --- posizione (i pulsanti funzionano subito; la mappa si aggiunge appena Leaflet è pronto)
  let map = null, marker = null, circle = null;
  const drawPoint = () => {
    if (!map || s.lat == null) return;
    if (!marker) {
      marker = L.marker([s.lat, s.lng], { draggable: true }).addTo(map);
      marker.on('dragend', () => { const p = marker.getLatLng(); setPoint(p.lat, p.lng, 'map'); });
      circle = L.circle([s.lat, s.lng], { radius: s.radius, color: '#e8743b' }).addTo(map);
    }
    marker.setLatLng([s.lat, s.lng]); circle.setLatLng([s.lat, s.lng]);
    if (map.getZoom() < 15) map.setView([s.lat, s.lng], 17);
  };
  const setPoint = (lat, lng, source, acc) => {
    s.lat = +lat.toFixed(6); s.lng = +lng.toFixed(6); s.source = source;
    $('#coords').value = `${s.lat}, ${s.lng}`;
    msg($('#lm'), `Punto fissato${acc ? ` (precisione GPS ± ${Math.round(acc)} m)` : ''}.`, 'ok');
    drawPoint();
  };
  waitLeaflet().then(() => {
    if (!document.body.contains($('#map'))) return;
    map = makeMap($('#map'), 41.9028, 12.4964, 5);
    if (map) { map.on('click', (e) => setPoint(e.latlng.lat, e.latlng.lng, 'map')); drawPoint(); }
  });
  const useLast = () => { s.radius = lastPt.radius || s.radius; $('#radius').value = s.radius; $('#rout').textContent = `${s.radius} m`; if (circle) circle.setRadius(s.radius);
    setPoint(lastPt.lat, lastPt.lng, lastPt.source || 'coordinates'); msg($('#lm'), 'Stesso punto dell\'ultimo pin. Se serve, trascina lo spillo di qualche metro.', 'ok'); };
  if ($('#lastpt')) $('#lastpt').onclick = useLast;
  if (!ed && lastPt) { let again = false; try { again = sessionStorage.getItem('ubi_same_point') === '1'; sessionStorage.removeItem('ubi_same_point'); } catch { /* niente */ }
    if (again) useLast(); }
  $('#gps').onclick = async () => {
    $('#gps').disabled = true; msg($('#lm'), 'Cerco la posizione…', 'info');
    try { const p = await getPos(); setPoint(p.lat, p.lng, 'gps', p.acc); } catch (err) { msg($('#lm'), errText(err)); }
    $('#gps').disabled = false;
  };
  // Ricerca indirizzo (OpenStreetMap Nominatim: gratuito, max 1 richiesta al secondo, solo su comando)
  const pickPlace = (r) => {
    $('#addrres').innerHTML = '';
    setPoint(+r.lat, +r.lon, 'map');
    if (map) map.setView([s.lat, s.lng], 18);
    msg($('#lm'), `Trovato: ${esc(r.display_name)}. Ora trascina lo spillo (o tocca la mappa) nel punto esatto.`, 'ok');
  };
  const findAddr = async () => {
    const q = $('#addr').value.trim();
    if (q.length < 3) return msg($('#lm'), 'Scrivi almeno città e via, es. "Alghero, via Sant\'Antioco".');
    $('#find').disabled = true; $('#addrres').innerHTML = ''; msg($('#lm'), 'Cerco l\'indirizzo…', 'info');
    try {
      const u = 'https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&accept-language=it&q=' + encodeURIComponent(q);
      const res = await withTimeout(fetch(u, { headers: { accept: 'application/json' } }), 15000);
      if (!res.ok) throw new Error('Ricerca non disponibile in questo momento, riprova tra poco.');
      const list = await res.json();
      if (!list.length) { msg($('#lm'), 'Nessun risultato. Prova a scrivere anche la città, oppure una via vicina, e poi sposta lo spillo.'); return; }
      if (list.length === 1) return pickPlace(list[0]);
      msg($('#lm'), 'Scegli il risultato giusto:', 'info');
      $('#addrres').innerHTML = list.map((r, i) => `<button type="button" class="ghost full addrpick" data-i="${i}">${esc(r.display_name)}</button>`).join('');
      $('#addrres').querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => pickPlace(list[+b.dataset.i]); });
    } catch (err) { msg($('#lm'), errText(err)); }
    finally { setTimeout(() => { $('#find').disabled = false; }, 1100); }
  };
  $('#find').onclick = findAddr;
  $('#addr').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); findAddr(); } };
  $('#setc').onclick = () => {
    const m = $('#coords').value.replace(/\s/g, '').match(/^(-?\d{1,2}(?:\.\d+)?),(-?\d{1,3}(?:\.\d+)?)$/);
    const lat = m && +m[1], lng = m && +m[2];
    if (!m || Math.abs(lat) > 90 || Math.abs(lng) > 180) return msg($('#lm'), 'Formato: latitudine, longitudine (es. 41.8902, 12.4922).');
    setPoint(lat, lng, 'coordinates');
  };
  $('#radius').oninput = () => { s.radius = +$('#radius').value; $('#rout').textContent = `${s.radius} m`; if (circle) circle.setRadius(s.radius); };

  // --- visibilità
  $('#vis').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    s.vis = b.dataset.v; [...$('#vis').children].forEach((x) => x.classList.toggle('on', x === b));
    $('#v-restricted').hidden = s.vis !== 'restricted';
    $('#v-friends').hidden = s.vis !== 'friends';
  };

  if (!dating && !hunt) initGroupCard(s, ed);

  // --- rubrica: pulsanti dei contatti
  const drawBook = () => {
    $('#book').innerHTML = s.book.length ? s.book.map((c) => `<button type="button" class="chip ${s.sel.has(c.email) ? 'on' : ''}" data-e="${esc(c.email)}" title="${esc(c.email)}">${esc(c.name)}</button>`).join('')
      : '<span class="muted small">La rubrica è vuota: aggiungi qui sotto i contatti che usi spesso.</span>';
    $('#seln').textContent = s.sel.size ? `(${s.sel.size} selezionat${s.sel.size === 1 ? 'o' : 'i'})` : '';
    const groups = [...new Set(s.book.flatMap((c) => c.groups || []))].sort();
    $('#groupbox').hidden = !groups.length;
    $('#groupchips').innerHTML = groups.map((g) => {
      const members = s.book.filter((c) => (c.groups || []).includes(g));
      const all = members.every((c) => s.sel.has(c.email));
      return `<button type="button" class="chip ${all ? 'on' : ''}" data-g="${esc(g)}">👥 ${esc(g)} (${members.length})</button>`;
    }).join('');
  };
  $('#groupchips').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const members = s.book.filter((c) => (c.groups || []).includes(b.dataset.g));
    const all = members.every((c) => s.sel.has(c.email));
    members.forEach((c) => (all ? s.sel.delete(c.email) : s.sel.add(c.email)));
    drawBook();
  };
  $('#book').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; const em = b.dataset.e; if (s.sel.has(em)) s.sel.delete(em); else s.sel.add(em); drawBook(); };
  let bookReady = false;
  B.listContacts().then((list) => {
    s.book = list; bookReady = true;
    if (ed) {   // in modifica: i destinatari già in rubrica diventano pulsanti selezionati, gli altri restano nel campo
      const inBook = new Set(list.map((c) => c.email));
      const others = (ed.recipients || []).filter((em) => { if (inBook.has(em)) { s.sel.add(em); return false; } return true; });
      $('#emails').value = others.join(', ');
    }
    drawBook();
  }).catch(() => { $('#book').innerHTML = '<span class="muted small">Rubrica non disponibile.</span>'; });
  $('#qadd').onclick = async () => {
    const name = $('#qname').value.trim(), email = $('#qemail').value.trim().toLowerCase();
    if (!name || !EMAIL_RE.test(email)) return msg($('#qm'), 'Scrivi un nome e un\'email valida.');
    try {
      await B.saveContact({ name, email });
      s.book = await B.listContacts(); s.sel.add(email); drawBook();
      $('#qname').value = ''; $('#qemail').value = ''; msg($('#qm'), `${esc(name)} aggiunto alla rubrica e selezionato ✓`, 'ok');
    } catch (err) { msg($('#qm'), authErr(err)); }
  };

  // --- precompilazione in modifica
  function showCurrentFile() {
    $('#preview').innerHTML = `<div class="msg info">File attuale: <b>${esc(TYPES[ed.media_type].n)}</b>. Per sostituirlo scegli un nuovo file qui sopra (o registra/scatta ora): il vecchio verrà cancellato quando salvi.</div>`;
  }
  if (ed) {
    $(`#kind button[data-k="${s.kind}"]`).click();
    if (s.kind === 'file') {
      showCurrentFile();
    }
    if (ed.text_body) { $('#txt').value = ed.text_body; $('#txt').oninput(); }
    if (ed.external_url) { if (ed.media_type === 'link') { $('#url').value = ed.external_url; $('#url').oninput(); } else $('#xurl').value = ed.external_url; }
    $('#title').value = ed.title || ''; $('#hint').value = ed.hint || '';
    (ed.tags || []).forEach((t) => { if (!t.startsWith('ico-') && !allTags.includes(t) && !(dating && DATING_FLAT.has(t))) allTags.unshift(t); }); drawTags(); drawIcons();
    $(`#vis button[data-v="${s.vis}"]`).click();
    $('#emails').value = (ed.recipients || []).join(', ');
    $('#radius').value = s.radius; $('#rout').textContent = `${s.radius} m`;
    setPoint(ed.lat, ed.lng, ed.location_source || 'map');
    msg($('#lm'), 'Posizione attuale. Per spostarla: trascina lo spillo, tocca un altro punto, cerca un indirizzo, usa il GPS o scrivi le coordinate.', 'info');
  }

  // --- capsula del tempo
  const toLocalInput = (d) => { const x = new Date(d); return new Date(x.getTime() - x.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
  $('#unlockat').min = toLocalInput(Date.now() + 60000);
  if (ed && ed.unlock_at) $('#unlockat').value = toLocalInput(ed.unlock_at);
  else if (opts.capsule) $('#unlockat').value = toLocalInput(Date.now() + 365 * 86400000);
  $('#capsule').onchange = () => { $('#capbox').hidden = !$('#capsule').checked; };
  $('#expiry').min = toLocalInput(Date.now() + 60000);
  if (ed && ed.expires_at) $('#expiresat').value = toLocalInput(ed.expires_at);
  $('#expiry').onchange = () => { $('#expirybox').hidden = !$('#expiry').checked; };
  if (hunt && !ed) $('#vis button[data-v="public"]').click();

  // --- salvataggio
  $('#save').onclick = async () => {
    const err = (t) => msg($('#sm'), t);
    let external_url = null;
    if (s.kind === 'link') {
      external_url = extractUrl($('#url').value);
      if (!external_url) return err('Inserisci un link valido (es. https://…). Puoi incollare anche il messaggio di condivisione.');
    } else if (s.kind === 'text') {
      if (!$('#txt').value.trim()) return err('Scrivi il testo da lasciare in quel luogo.');
    } else if (s.needShrink) return err('Prima tocca «🎬 Alleggerisci il video»: è troppo pesante per caricarlo così.');
    else if (!s.file && !(ed && ['photo', 'video', 'audio'].includes(ed.media_type))) return err('Scegli una foto, un video o un audio.');
    if (s.kind !== 'link' && !dating && $('#xurl').value.trim()) { external_url = extractUrl($('#xurl').value); if (!external_url) return err('Il link facoltativo non è valido (es. https://…).'); }
    if (s.lat == null) return err('Indica il luogo: GPS, indirizzo, coordinate o tocco sulla mappa.');
    const title = $('#title').value.trim(); if (!title) return err('Dai un titolo al contenuto.');
    let unlock_at = null;
    if (!dating && !hunt && $('#capsule').checked) {
      const v = $('#unlockat').value;
      if (!v) return err('Capsula del tempo: scegli la data e l\'ora di apertura.');
      unlock_at = new Date(v).toISOString();
      const unchanged = ed && ed.unlock_at && Math.abs(Date.parse(ed.unlock_at) - Date.parse(unlock_at)) < 60000;
      if (!unchanged && Date.parse(unlock_at) <= Date.now()) return err('Capsula del tempo: la data deve essere nel futuro.');
    }
    if (!dating && !hunt && $('#expiry').checked) {
      const ve = $('#expiresat').value;
      if (!ve) return err('Scadenza: scegli la data e l\'ora di scadenza.');
      if (Date.parse(ve) <= Date.now()) return err('Scadenza: la data deve essere nel futuro.');
    }
    const grpId = $('#grp') && !dating && !hunt ? $('#grp').value : ''; const grpOnly = !!grpId && $('#grponly').checked;
    if (grpId) s.vis = grpOnly ? 'hidden' : 'public';
    if (s.vis === 'restricted' && ed && !bookReady) return err('Attendi un attimo: sto caricando la rubrica.');
    if (dating) s.vis = 'public';
    const recipients = s.vis === 'restricted' ? [...new Set([...s.sel, ...$('#emails').value.toLowerCase().split(/[\s,;]+/).filter(Boolean)])] : [];
    const bad = recipients.filter((x) => !EMAIL_RE.test(x));
    if (bad.length) return err(`Email non valide: ${esc(bad.join(', '))}`);
    if (s.vis === 'restricted' && !recipients.length) return err('Scegli almeno una persona dalla rubrica o scrivi un\'email, oppure scegli "Tutti" o "Solo io".');
    const btn = $('#save'); btn.disabled = true; btn.textContent = s.file ? 'Carico il file…' : 'Salvo…';
    const data = {
      file: s.kind === 'file' ? s.file : null, media_type: s.kind === 'file' ? s.media_type : s.kind, duration: s.kind === 'file' ? s.duration : null,
      text_body: s.kind === 'text' ? $('#txt').value.trim() : null, tags: [...s.tags].filter((t) => t !== 'ico-gruppo').concat(grpId ? ['ico-gruppo'] : []),
      group_id: grpId || null, group_only: grpOnly,
      external_url, lat: s.lat, lng: s.lng, radius: s.radius, source: s.source, title, hint: $('#hint').value.trim(),
      visibility: dating ? 'public' : (s.vis === 'friends' ? 'hidden' : s.vis), friends_only: !dating && s.vis === 'friends', recipients: dating ? [] : recipients, password: isStage ? normAnswer($('#pwd').value) : $('#pwd').value,
      is_dating: dating, replies_enabled: dating ? true : $('#replies').checked,
      unlock_at, open_anywhere: grpId ? $('#grpfar').checked : (!!unlock_at && $('#anywhere').checked),
      expires_at: (!dating && !hunt && $('#expiry').checked && $('#expiresat').value) ? new Date($('#expiresat').value).toISOString() : null,
      hunt_id: hunt ? hunt.id : null, hunt_step: hunt ? hunt.step : null,
    };
    try {
      if (ed) {
        data.passwordAction = $('#nopwd')?.checked ? 'remove' : (data.password ? 'set' : 'keep');
        const slug = await B.update(ed, data);
        if (data.visibility === 'restricted' && data.recipients.length) await autoNotify(slug, null);   // avvisa solo i nuovi destinatari
        location.hash = `#/c/${slug}`;
        return;
      }
      const slug = await B.create(data);
      saveLastPoint(data);
      if (hunt) { location.hash = `#/caccia/${hunt.id}`; return; }
      const me = await B.profile().catch(() => null);
      viewCreated(title, slug, data.visibility === 'restricted'
        ? { recipients: data.recipients, title, hint: data.hint, slug, author: me?.display_name } : null,
        !dating && !grpId && (data.visibility !== 'hidden' || data.friends_only));
    } catch (e) { err(errText(e)); btn.disabled = false; btn.textContent = ed ? 'Salva le modifiche' : 'Fissa nel luogo'; }
  };
}

// Email già scritta da mandare con la propria app di posta (destinatari in copia nascosta).
// In due lingue: prima quella dell'app, poi l'altra (non sappiamo che lingua parla chi la riceve).
function mailtoHref({ recipients, title, hint, slug, author }) {
  const url = shareUrl(slug);
  const it = [
    'Ciao!', '',
    `${author || 'Un amico'} ha lasciato per te un contenuto su Ubi: «${title}».`,
    hint ? `Indizio: ${hint}` : null, '',
    'Si apre solo quando arrivi sul posto. Apri il link qui sotto per vedere dov\'è:', url, '',
    'Per aprirlo accedi a Ubi con questo indirizzo email (la prima volta: "Registrati").',
  ];
  const en = [
    'Hi!', '',
    `${author || 'A friend'} left something for you on Ubi: «${title}».`,
    hint ? `Hint: ${hint}` : null, '',
    'It only opens when you get there. Open the link below to see where it is:', url, '',
    'To open it, log in to Ubi with this email address (the first time: "Sign up").',
  ];
  const [a, b] = LANG !== 'it' ? [en, it] : [it, en];
  const body = [...a, '', '———', '', ...b].filter((x) => x !== null).join('\n');
  const subject = LANG !== 'it' ? `📍 ${author || 'Someone'} left something for you on Ubi` : `📍 ${author || 'Qualcuno'} ha lasciato qualcosa per te su Ubi`;
  return `mailto:?bcc=${encodeURIComponent(recipients.join(','))}&subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
function emailCard(info) {
  return `<div class="card" id="mailcard"><h2>📧 Avvisa i destinatari via email</h2>
    <div id="automsg"></div>
    <p class="muted small">Si apre la tua app di posta con l'email già scritta (${info.recipients.length} destinatar${info.recipients.length === 1 ? 'io' : 'i'} in copia nascosta): devi solo premere Invia.</p>
    <a class="btn full" href="${esc(mailtoHref(info))}">✉️ Scrivi l'email con la mia posta</a>
    <p class="muted small" style="margin-top:8px">${info.recipients.map(esc).join(', ')}</p></div>`;
}
async function autoNotify(slug, box) {
  if (!CONFIG.EMAIL_AUTO) return;
  if (box) msg(box, 'Invio automatico dell\'avviso in corso…', 'info');
  try {
    const r = await B.notifyRecipients(slug);
    if (r.failed) {
      const e = (r.errors || [])[0] || {};
      if (box) msg(box, `Invio automatico non riuscito (${r.failed}): il servizio email ha risposto <b>${esc(e.status || '')}</b> ${esc(e.detail || '')}. Usa il pulsante qui sotto.`, 'err');
      return;
    }
    if (box) msg(box, r.sent ? `✓ Avviso inviato automaticamente a ${r.sent} person${r.sent === 1 ? 'a' : 'e'}${r.skipped ? ` (${r.skipped} già avvisat${r.skipped === 1 ? 'a' : 'e'} o che non vogliono avvisi)` : ''}.`
      : 'Nessuna email nuova da inviare (destinatari già avvisati o che non vogliono avvisi).', 'ok');
  } catch (err) {
    if (box) msg(box, `Invio automatico non riuscito: <b>${esc(err?.message || String(err))}</b><br>Usa il pulsante qui sotto.`, 'err');
  }
}

// l'ultimo punto usato per un pin, per crearne altri lì vicino senza rifare tutto
function lastPoint() { try { const p = JSON.parse(localStorage.getItem('ubi_last_point') || 'null'); return p && Number.isFinite(p.lat) && Number.isFinite(p.lng) ? p : null; } catch { return null; } }
function saveLastPoint(d) { try { localStorage.setItem('ubi_last_point', JSON.stringify({ lat: d.lat, lng: d.lng, radius: d.radius, source: d.source })); } catch { /* pazienza */ } }
function viewCreated(title, slug, info = null, canFriends = false) {
  history.replaceState(null, '', location.pathname + '#/fatto');  // così '＋' e 'Torna alla mappa' funzionano
  app.innerHTML = `
    <div class="hero"><span class="pin"></span><h1>Fissato!</h1>
      <p class="muted">«<span translate="no">${esc(title)}</span>» ora vive in quel luogo. Manda il link: si aprirà solo sul posto.</p></div>
    ${pinShareCard(title, slug, info?.hint)}
    ${info && info.recipients.length ? emailCard(info) : ''}
    ${canFriends ? friendNotifyCard() : ''}
    <a class="btn accent full" href="#/new" id="samept">📌 Crea un altro pin nello stesso punto</a>
    <a class="btn ghost full" href="#/" style="margin-top:10px">Torna alla mappa</a>`;
  $('#samept').onclick = () => { try { sessionStorage.setItem('ubi_same_point', '1'); } catch { /* niente */ } };
  bindPinShare(app); if (canFriends) bindFriendNotify(slug);
  if (info && info.recipients.length) autoNotify(slug, $('#automsg'));
}

const extraLink = (r) => (r.external_url ? (/^https:\/\/www\.google\.com\/maps\/dir\//.test(r.external_url)
  ? `<a class="btn full" style="margin-top:10px" href="${esc(r.external_url)}" target="_blank" rel="noopener noreferrer">🗺️ ${T2('Apri il percorso su Google Maps', 'Open the route in Google Maps')} ↗</a>`
  : `<a class="btn full" style="margin-top:10px" href="${esc(r.external_url)}" target="_blank" rel="noopener noreferrer">🔗 ${T2('Apri il link', 'Open the link')}: ${esc(hostOf(r.external_url))} ↗</a>`) : '');
function renderMedia(type, r) {
  if (type === 'text') return `<div class="textbody">${linkify(r.text_body)}</div>${extraLink(r)}`;
  if (type === 'link' || (!r.url && r.external_url)) {
    const u = r.external_url || '';
    const yt = youTubeId(u), vm = vimeoId(u);
    const embed = yt ? `<iframe src="https://www.youtube-nocookie.com/embed/${yt}" allow="autoplay; encrypted-media; fullscreen" allowfullscreen title="Video"></iframe>`
      : vm ? `<iframe src="https://player.vimeo.com/video/${vm}" allow="autoplay; fullscreen" allowfullscreen title="Video"></iframe>` : '';
    return `${embed}
      <a class="linkcard" href="${esc(u)}" target="_blank" rel="noopener noreferrer">
        <span class="dom">🔗 ${esc(hostOf(u))}</span><span class="u">${esc(u)}</span></a>
      <a class="btn full" style="margin-top:10px" href="${esc(u)}" target="_blank" rel="noopener noreferrer">Apri il link ↗</a>`;
  }
  const story = r.text_body ? `<div class="textbody story">${linkify(r.text_body)}</div>` : '';
  if (type === 'photo') return `<img src="${esc(r.url)}" alt="">${story}${extraLink(r)}`;
  if (type === 'video') return `<video src="${esc(r.url)}" controls playsinline autoplay></video>${story}${extraLink(r)}`;
  return `<audio src="${esc(r.url)}" controls autoplay></audio>${story}${extraLink(r)}`;
}

async function viewContent(slug, user) {
  app.innerHTML = '<p class="muted center">Apro il contenuto…</p>';
  let t;
  try { t = await B.teaser(slug); } catch (err) { app.innerHTML = `<div class="msg err">${errText(err)}</div>`; return; }
  if (!t) {
    if (!user) { setPending(location.hash); return viewLogin('Questo contenuto è riservato. Accedi o registrati: se è per te, lo vedrai.'); }
    app.innerHTML = `<div class="card center"><p style="font-size:44px;margin:0">🔒</p><h2>Questo ricordo è riservato</h2>
      <p class="muted">Solo chi l'ha ricevuto può aprirlo, oppure è stato rimosso.</p>
      <p>Con Ubi anche tu puoi lasciare foto, video e messaggi in un luogo: si aprono solo quando qualcuno ci arriva.</p>
      <a class="btn full accent" href="#/">📍 Scopri Ubi e lascia il tuo</a>
      <button class="ghost full" type="button" id="resback" style="margin-top:8px">← Torna indietro</button></div>`;
    $('#resback').onclick = () => { if (history.length > 1) history.back(); else location.hash = '#/'; };
    return;
  }
  if (!t.is_owner) { try { const k = 'ubi_v_' + slug; if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); B.trackVisit(slug); } } catch { /* */ } }   // conta l'apertura del link (una volta per visita)
  setDatingTheme(t.is_dating);
  const biz = t.is_dating ? null : await B.pinBusiness(slug);
  if (biz && !user) store.set('ubi_biz_src', JSON.stringify({ ...biz, t: Date.now() }));
  setPubTheme(biz);
  if (biz && biz.logo_url) t.logo_url = biz.logo_url;
  const art = !t.is_dating && isArt(t) ? await B.artInfo(slug) : null;   // Ubi Arte: opera di una mostra
  setArtTheme(!!art, !!art && isTr(art.artist));
  if (art && !user) store.set('ubi_art_src', JSON.stringify({ slug: art.artist.slug, name: art.artist.name, photo_url: art.artist.photo_url, t: Date.now() }));
  if (t.hunt_locked && !t.is_owner) {
    app.innerHTML = `<h1>🗺️ <span translate="no">${esc(t.title)}</span></h1><div class="card center"><p style="font-size:42px;margin:0">🔒</p>
      <p>Questa è la <b>tappa ${t.hunt_step}</b> della caccia al tesoro «${esc(t.hunt_title || '')}».</p>
      <p class="muted">Trova e sblocca prima la tappa ${t.hunt_step - 1}: dopo, questa comparirà sulla mappa.</p>
      <a class="btn" href="#/">Vai alla mappa</a></div>`;
    return;
  }
  const huntLine = t.hunt_id ? `<div class="msg info small">🗺️ Caccia al tesoro «${esc(t.hunt_title || '')}» · tappa <b>${t.hunt_step}</b> di ${t.hunt_steps}</div>${t.hunt_steps > 1 ? `<div class="hprog">${stepBar(t.hunt_step, t.hunt_steps)}</div>` : ''}` : '';
  const gi = !t.is_dating ? ((await B.pinGroups([slug]))[0] || null) : null;   // pin di un gruppo?
  if (gi) GROUP_CACHE.set(slug, gi);
  const groupLine = gi ? `<div class="msg info small">👥 Pin del gruppo <a href="#/gruppo/${esc(gi.tag)}"><b>${esc(gi.name)}</b></a>${gi.only_members ? ' · 🔒 visibile solo agli iscritti' : ''}</div>` : '';
  const opensAt = t.unlock_at ? new Date(t.unlock_at) : null;
  const early = opensAt && Date.now() < opensAt.getTime() && !t.is_owner;
  const anywhereNow = gi ? !!t.open_anywhere : opensAt && t.open_anywhere && Date.now() >= opensAt.getTime();
  const capLine = opensAt && !(art && isTr(art.artist)) ? `<div class="msg info small">⏳ Capsula del tempo · si apre dal <b>${opensAt.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' })}</b> alle <b>${opensAt.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' })}</b>${t.open_anywhere ? ', anche da lontano' : ', sul posto'}</div>` : '';
  const expiresAt = t.expires_at ? new Date(t.expires_at) : null;
  const expiredAlready = expiresAt && Date.now() >= expiresAt.getTime();
  const expiryLine = expiresAt && t.is_owner ? (expiredAlready
    ? `<div class="msg warn small">⌛ Questo pin è scaduto il <b>${expiresAt.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' })}</b> e non è più visibile sulla mappa.</div>`
    : `<div class="msg info small">⌛ Scade il <b>${expiresAt.toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' })}</b> alle <b>${expiresAt.toLocaleTimeString(LOC, { hour: '2-digit', minute: '2-digit' })}</b> · dopo non sarà più visibile sulla mappa.</div>`) : '';
  const createdLine = t.created_at ? `<div class="meta muted small" style="margin:4px 0 2px">📅 Creato il ${new Date(t.created_at).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' })}</div>` : '';
  let cntLine = '';
  if (!t.is_dating && !t.hunt_locked) { try { const x = (await B.pinCounts([slug]))[0];
    if (x) cntLine = Number(x.views) + Number(x.unlocks) === 0 ? `<div class="meta muted small" style="margin:0 0 4px">✨ ${T2('Nuovo', 'New')}</div>`
      : `<div class="meta muted small" style="margin:0 0 4px">👁 ${fmtN(x.views)} ${T2('visualizzazioni', 'views')} · 🔓 ${fmtN(x.unlocks)} ${T2('sbloccati', 'unlocked')}</div>`; } catch { /* */ } }
  const header0 = art ? `<h1>${artBadge(art.step)} <span translate="no">${esc(t.title)}</span></h1>` : t.is_dating
    ? `<h1>${datingBadge(t.gender)} <span translate="no">${esc(t.title)}</span></h1><div class="msg info small">💗 Biglietto Ubi Dating${GENDER[t.gender] ? ` di <b>${GENDER[t.gender].n}</b>` : ''}: chi l'ha lasciato resta anonimo finché non vi scegliete entrambi.</div>${tagChips(t.tags)}${t.hint ? `<div class="msg info hint">${linkify(t.hint)}</div>` : ''}`
    : `<h1>${gi ? groupBadge(gi) : pinIcon(t) ? (pinIcon(t)[0] === 'logo' ? logoBadge(t) : iconBadge(pinIcon(t)[1], pinIcon(t)[2], pinIcon(t)[3])) : badge(t.media_type)} <span translate="no">${esc(t.title)}</span></h1>${t.author ? authorLine(t, user) : ''}${tagChips(t.tags)}${t.hint ? `<div class="msg info hint">${linkify(t.hint)}</div>` : ''}`;
  const bb = biz ? bizBar(biz) : '';
  const header = bb + header0 + groupLine + huntLine + capLine + expiryLine + createdLine + cntLine + (art ? artHead(art, slug) : '');
  const player = t.hunt_id && !t.is_owner;
  const isLast = player && t.hunt_step >= t.hunt_steps;
  const huntNext = !player ? '' : isLast ? ''
    : `<button class="full huntgo" id="huntgo" type="button">🗺️ ${t.hunt_step + 1 === t.hunt_steps ? T2("Scopri l'ultima tappa", 'Reveal the last stage') : T2('Scopri la prossima tappa', 'Reveal the next stage')}</button>`;
  const showUnlocked = (r, d) => {
    stopWatch();
    if (player) { huntRecord(t, slug); if (isLast && huntFocus()?.hunt_id === t.hunt_id) store.set('ubi_hunt_focus', null); }
    const hdr = player && t.hunt_steps > 1 ? bb + header0 + huntLine.replace(/<div class="hprog">[\s\S]*$/, `<div class="hprog">${stepBar(t.hunt_step, t.hunt_steps, true)}</div>`) + capLine : header;
    app.innerHTML = `${hdr}<div class="msg ok">Sbloccato${d != null ? ` a ${d} m dal punto` : ''} ✓</div>
      <div class="card media">${renderMedia(t.media_type, r)}</div>
      ${art ? '<div id="artsheet"></div>' : ''}<div id="custbox"></div>
      ${huntNext}<div id="prizebox"></div>
      ${t.is_owner ? `<a class="btn full" href="#/edit/${esc(slug)}" style="margin-bottom:10px">✏️ Modifica o sostituisci il contenuto</a>
        ${!t.is_dating && !t.hunt_id && !art && !gi ? `<button class="ghost full" id="clonepin" type="button" style="margin-bottom:10px">📑 ${T2('Clona questo pin', 'Clone this pin')}</button><div id="clonebox" hidden></div>` : ''}
        ${!t.is_dating && !t.hunt_id && !art && !gi ? `<button class="ghost full" id="fnbtn" type="button" style="margin-bottom:10px">👥 ${T2('Avvisa i miei amici via email', 'Tell my friends by email')}</button><div id="fnmsg"></div>` : ''}
        <button class="danger full" id="delpin" style="margin-bottom:10px">🗑 Elimina questo pin</button>
        ${t.is_dating ? '' : '<button class="ghost full" id="mailbtn" style="margin-bottom:10px">📧 Avvisa i destinatari via email</button><div id="mailbox"></div>'}` : ''}
      ${!t.is_owner && !t.is_dating ? `<div class="card center mine"><p><b>${T2('Ti è piaciuto?', 'Did you like it?')}</b> ${T2('Lascia anche tu un pin per i tuoi amici: ci vuole un minuto.', 'Leave a pin for your friends too: it takes a minute.')}</p><a class="btn accent full" href="#/new">📍 ${T2('Crea il tuo pin', 'Create your pin')}</a><a class="btn ghost full" style="margin-top:8px" href="#/amici">👥 ${T2('Invita un amico', 'Invite a friend')}</a>
        ${CONFIG.NO_FRIEND_REQ ? '' : `<button class="ghost full" id="freq" type="button" style="margin-top:8px">🤝 ${T2("Chiedi l'amicizia all'autore", 'Ask the author to be friends')}</button><div id="freqm"></div>`}
        <p class="small" style="margin:10px 0 0"><a href="#" id="reppin">🚩 ${T2('Segnala questo pin', 'Report this pin')}</a></p><div id="repm"></div></div>` : ''}
      ${t.is_dating ? '' : pinShareCard(t.title, slug, t.hint, t.hunt_id && t.hunt_step === 1 ? { title: t.hunt_title || t.title, prize: '', steps: t.hunt_steps } : null)}
      <div id="replybox"></div>
      <a class="btn ghost full" href="${t.is_dating ? '#/dating' : '#/'}">${user ? (t.is_dating ? 'Torna a Ubi Dating' : 'Torna alla mappa') : 'Scopri Ubi'}</a>`;
    bindPinShare(app);
    if ($('#fnbtn')) bindFriendNotify(slug);
    if ($('#reppin')) $('#reppin').onclick = (e) => { e.preventDefault(); reportPanel($('#repm'), 'pin', slug, null); };
    if ($('#freq')) $('#freq').onclick = async () => {
      const b = $('#freq'); b.disabled = true;
      try { const r = await B.friendRequestFromPin(slug);
        msg($('#freqm'), r === 'friends' ? T2('Ora siete amici ✓', 'You are friends now ✓') : r === 'already' ? T2('Siete già amici ✓', 'Already friends ✓') : r === 'sent' ? T2("Richiesta inviata ✓ L'autore la vedrà in «I miei amici».", 'Request sent ✓') : T2('Non è possibile per questo pin.', 'Not possible for this pin.'), r === 'none' ? 'info' : 'ok');
        if (r === 'none') b.disabled = false; }
      catch (err) { b.disabled = false; msg($('#freqm'), errText(err)); }
    };
    if ($('#clonepin')) $('#clonepin').onclick = () => pinClonePanel(t, slug);
    try { if ($('#clonepin') && sessionStorage.getItem('ubi_clone_slug') === slug) { sessionStorage.removeItem('ubi_clone_slug'); pinClonePanel(t, slug); } } catch { /* */ }   // arrivo dal pulsante Clona dell'elenco
    if ($('#huntgo')) $('#huntgo').onclick = () => {
      store.set('ubi_hunt_focus', JSON.stringify({ hunt_id: t.hunt_id, title: t.hunt_title || '', next: t.hunt_step + 1, steps: t.hunt_steps, lat: t.lat, lng: t.lng, fresh: 1 }));
      lastView = null; location.hash = '#/';
    };
    if (art) artSheet(slug, $('#artsheet')).catch(() => {});
    if (user) replySection(t, slug, $('#replybox')).catch((err) => msg($('#replybox'), errText(err)));
    if (user && biz && !t.is_owner) custBox(biz, $('#custbox')).catch(() => {});
    if (user && t.hunt_id) huntPrizeBox(t, slug, $('#prizebox')).catch(() => {});
    if ($('#delpin')) $('#delpin').onclick = async () => {
      const b = $('#delpin');
      if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Conferma: elimina per sempre'; return; }
      b.disabled = true;
      try { const c = await B.getForEdit(slug); if (c) await B.remove(c); location.hash = t.is_dating ? '#/dating' : '#/'; }
      catch (err) { alertIn(b.parentElement, errText(err)); b.disabled = false; }
    };
  };
  if (user && (t.is_owner || t.already_unlocked)) {
    try {
      const r = await B.unlock(slug, null, null);
      if (r.status === 'ok') {
        showUnlocked(r, null);
        if (t.is_owner && $('#mailbtn')) $('#mailbtn').onclick = async () => {
          const c = await B.getForEdit(slug); const me = await B.profile().catch(() => null);
          if (!c || c.visibility !== 'restricted' || !(c.recipients || []).length) {
            return msg($('#mailbox'), 'Questo pin non ha destinatari scelti (è pubblico o solo tuo): condividi il link con WhatsApp o Copia.', 'info');
          }
          $('#mailbox').innerHTML = emailCard({ recipients: c.recipients, title: c.title, hint: c.hint, slug, author: me?.display_name });
          $('#mailbtn').hidden = true;
          autoNotify(slug, $('#automsg'));
        };
        return;
      }
    } catch { /* prosegue */ }
  }

  app.innerHTML = `${header}
    <div class="card">
      <p class="dist" id="dist">—</p><p class="center muted small" id="dtxt">Attiva la posizione per sapere quanto manca</p>
      <div id="map" class="map tall"></div>
      ${B.demo ? '<p class="muted small">Demo: tocca la mappa per simulare la tua posizione.</p>' : ''}
      <a class="btn ghost full" style="margin-top:10px" target="_blank" rel="noopener"
         href="https://www.google.com/maps/dir/?api=1&destination=${t.lat},${t.lng}&travelmode=walking">Indicazioni per arrivarci ↗</a>
    </div>
    <div class="card">
      ${t.requires_password ? (t.hunt_id ? '<label for="pwd">🧩 La tua risposta all\'indovinello</label><input id="pwd" type="text" autocomplete="off" autocapitalize="off" placeholder="Scrivi qui la risposta">' : '<label for="pwd">Password</label><input id="pwd" type="text" autocomplete="off">') : ''}
      <div id="um"></div>
      ${!user ? `<p class="muted small center">${T2('Gratis, ci vuole un minuto: registrati e il pin si apre quando arrivi sul posto.', 'Free, takes a minute: sign up and the pin opens when you get there.')}</p><button class="full accent" id="login">${T2('Registrati gratis e sblocca', 'Sign up free and unlock')}</button>`
        : (t.is_dating && !t.is_owner && !t.i_am_dating) ? '<div class="msg info small">I biglietti dating si aprono solo se sei iscritto a Ubi Dating (riservato ai maggiorenni).</div><a class="btn full accent" href="#/dating">💗 Iscriviti a Ubi Dating</a>'
        : early ? `<div class="capsule center"><div style="font-size:44px">⏳</div><p>${art && isTr(art.artist) ? 'Questa stazione sarà disponibile tra' : 'Questa capsula si apre tra'}</p><div class="countdown" id="countdown">…</div>
            <p class="muted small">${t.open_anywhere ? (art && isTr(art.artist) ? 'Da quel giorno potrai guardarla da dove vuoi.' : 'Quel giorno potrai aprirla da dove vuoi.') : 'Quel giorno dovrai essere sul posto.'}</p></div>`
        : `<button class="full accent" id="unlock">${art && isTr(art.artist) ? `▶️ ${T2("Guarda l'esercizio", 'Watch the exercise')}` : (anywhereNow ? '🔓 Apri la capsula' : '🔓 Sblocca qui')}</button>`}
    </div>
    ${t.is_dating ? '' : pinShareCard(t.title, slug, t.hint, t.hunt_id && t.hunt_step === 1 ? { title: t.hunt_title || t.title, prize: '', steps: t.hunt_steps } : null)}`;
  bindPinShare(app);
  if ($('#artprev')) $('#artprev').onclick = async () => {
    const r = await B.artPreview(slug).catch(() => ({ status: 'err' }));
    if (r.status === 'ok') showUnlocked(r, null); else msg($('#um'), T2('Anteprima non disponibile.', 'Preview not available.'));
  };
  if (early) {
    const tick = () => {
      const el = $('#countdown'); if (!el) { clearInterval(iv); return; }
      let s = Math.max(0, Math.floor((opensAt.getTime() - Date.now()) / 1000));
      if (!s) { clearInterval(iv); route(); return; }
      const dd = Math.floor(s / 86400); s %= 86400; const hh = Math.floor(s / 3600); s %= 3600; const mm = Math.floor(s / 60); s %= 60;
      el.textContent = `${dd ? `${dd} g ` : ''}${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
    };
    const iv = setInterval(tick, 1000); tick();
  }
  if (!user) { $('#login').onclick = () => { setPending(location.hash); viewLogin(); }; }

  let me = null, meMarker = null, map = null;
  const update = (p) => {
    me = p;
    const d = distanceM(t.lat, t.lng, p.lat, p.lng);
    const near = d <= t.unlock_radius_m + Math.min(p.acc, 30);
    $('#dist').textContent = fmtDist(d); $('#dist').classList.toggle('near', near);
    $('#dtxt').textContent = near ? (art && isTr(art.artist) ? 'Sei arrivato: puoi guardare l\'esercizio!' : 'Sei arrivato: puoi sbloccare!') : `Avvicinati ancora (si apre entro ${t.unlock_radius_m} m) · GPS ± ${Math.round(p.acc)} m`;
    if (map) {
      if (!meMarker) { meMarker = L.circleMarker([p.lat, p.lng], { radius: 8, color: '#1f3a5f', fillOpacity: 0.9 }).addTo(map); map.fitBounds([[t.lat, t.lng], [p.lat, p.lng]], { padding: [40, 40], maxZoom: 17 }); }
      meMarker.setLatLng([p.lat, p.lng]);
    }
  };
  if (navigator.geolocation) {
    watchId = navigator.geolocation.watchPosition(
      (p) => update({ lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy }),
      (e) => { $('#dtxt').innerHTML = (e && e.code === 1 ? 'Il telefono non permette a Ubi di usare la posizione.' : 'Posizione non disponibile: riprova all\'aperto.') + GEO_HELP; },
      { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 });
  }
  waitLeaflet().then(() => {
    if (!document.body.contains($('#map'))) return;
    map = makeMap($('#map'), t.lat, t.lng, 16);
    if (!map) return;
    L.circle([t.lat, t.lng], { radius: t.unlock_radius_m, color: '#e8743b' }).addTo(map);
    L.marker([t.lat, t.lng]).addTo(map).bindPopup('Il contenuto è qui');
    if (B.demo) map.on('click', (e) => { stopWatch(); update({ lat: e.latlng.lat, lng: e.latlng.lng, acc: 5 }); });
    if (me) update(me);
  });

  const btn = $('#unlock'); if (!btn) return;
  btn.onclick = async () => {
    btn.disabled = true; msg($('#um'), '');
    try {
      const pos = anywhereNow ? (me || null) : (me || await getPos());
      const typed = $('#pwd')?.value || '';
      const r = await B.unlock(slug, pos, (t.hunt_id ? normAnswer(typed) : typed) || null);
      const M = {
        too_far: T2(`📍 Ti mancano ${fmtDist(Math.max(1, (r.distance_m ?? 0) - (t.unlock_radius_m || 0)))}: avvicinati ancora.`, `📍 ${fmtDist(Math.max(1, (r.distance_m ?? 0) - (t.unlock_radius_m || 0)))} to go: get closer.`),
        gps_inaccurate: 'Segnale GPS troppo impreciso: spostati all\'aperto e riprova.',
        password_required: t.hunt_id ? 'Scrivi la risposta all\'indovinello.' : 'Serve la password.', wrong_password: t.hunt_id ? 'Risposta sbagliata: rileggi l\'indovinello e riprova.' : 'Password errata.',
        rate_limited: 'Troppi tentativi: riprova tra 15 minuti.', not_found: 'Contenuto non disponibile.',
        login_required: 'Accedi per sbloccare.',
        dating_required: 'Questo biglietto si apre solo se sei iscritto a Ubi Dating (18+). <a href="#/dating">Iscriviti</a>',
        too_early: 'È una capsula del tempo: non si può ancora aprire.',
        hunt_locked: 'Trova prima la tappa precedente della caccia al tesoro.',
      };
      if (r.status === 'ok') {
        showUnlocked(r, r.distance_m);
        if (player) {
          const first = t.hunt_step === 1 && t.hunt_steps > 1;
          huntOverlay({
            kind: 'ok', icon: isLast ? '🏆' : first ? '🚀' : '✅',
            title: isLast ? T2('Caccia completata! 🎉', 'Hunt completed! 🎉') : first ? T2('Si parte!', "Let's go!") : T2('Esatto!', 'Correct!'),
            sub: isLast ? T2(`Hai completato «${esc(t.hunt_title || '')}»`, `You completed «${esc(t.hunt_title || '')}»`)
              : first ? T2('Prima tappa trovata. Leggi il primo indizio!', 'First stage found. Read the first clue!')
              : T2(`Tappa ${t.hunt_step} superata. Ecco il prossimo indizio.`, `Stage ${t.hunt_step} cleared. Here is the next clue.`),
            step: t.hunt_step, steps: t.hunt_steps,
            button: isLast ? T2('🎁 Guarda il tuo regalo', '🎁 See your gift') : T2("📜 Leggi l'indizio", '📜 Read the clue'),
            onClose: () => {
              const el = isLast ? $('#prizebox') : $('.card.media');
              if (el) { el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('flash'); }
            },
          });
        }
        return;
      }
      if (player && r.status === 'wrong_password') {
        huntOverlay({ kind: 'bad', icon: '❌', title: T2('Sbagliato', 'Wrong'), sub: T2("Rileggi bene l'indovinello e riprova: maiuscole e accenti non contano.", "Read the riddle again and retry: capitals and accents don't matter."),
          button: T2('↻ Riprova', '↻ Try again'), onClose: () => { const i = $('#pwd'); if (i) { i.focus(); i.select(); } } });
        btn.disabled = false; return;
      }
      msg($('#um'), M[r.status] || r.status, r.status === 'too_far' ? 'warn' : 'err');
    } catch (err) { msg($('#um'), errText(err)); }
    btn.disabled = false;
  };
}


// Ridimensiona una foto (lato lungo max 1600 px, JPEG) senza ritagliarla
// ---------- Video più leggeri, direttamente sul dispositivo (nessun servizio esterno, nessun costo) ----------
const VIDEO_TARGET_MB = 20;
const shrinkMime = () => ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4', 'video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']
  .find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m)) || null;
const canShrinkVideo = () => !!(shrinkMime() && HTMLCanvasElement.prototype.captureStream && (window.AudioContext || window.webkitAudioContext));
// Rivede il video e lo ri-registra più piccolo (max 1280 px, bitrate calcolato per stare sotto ~16 MB).
// Va chiamata direttamente da un tocco dell'utente: Safari fa partire l'audio solo così.
function shrinkVideo(v, dur, onProgress) {
  const mime = shrinkMime();
  const k = Math.min(1, 1280 / Math.max(v.videoWidth || 1280, v.videoHeight || 720));
  const c = document.createElement('canvas');
  c.width = Math.round((v.videoWidth || 1280) * k / 2) * 2; c.height = Math.round((v.videoHeight || 720) * k / 2) * 2;
  const g = c.getContext('2d');
  const AC = window.AudioContext || window.webkitAudioContext;
  const ac = new AC(); const dest = ac.createMediaStreamDestination();
  try { ac.createMediaElementSource(v).connect(dest); } catch { /* già collegato: va bene */ }
  const stream = c.captureStream(30);
  dest.stream.getAudioTracks().forEach((t) => stream.addTrack(t));
  const vbps = Math.max(600000, Math.min(2500000, Math.floor((16 * 8388608) / Math.max(dur, 1)) - 128000));
  const rec = new MediaRecorder(stream, { mimeType: mime, videoBitsPerSecond: vbps, audioBitsPerSecond: 96000 });
  const parts = []; rec.ondataavailable = (e) => { if (e.data.size) parts.push(e.data); };
  v.controls = false; v.muted = false; v.currentTime = 0;
  rec.start(1000);
  const playing = v.play();   // subito, dentro il tocco
  return new Promise((res, rej) => {
    let stopped = false;
    const finish = () => { if (stopped) return; stopped = true; try { rec.stop(); } catch { /* già fermo */ } };
    rec.onstop = () => {
      v.pause(); v.controls = true; ac.close().catch(() => {});
      const type = mime.split(';')[0];
      const blob = new Blob(parts, { type });
      if (!blob.size) return rej(new Error('Non sono riuscito a ridurre il video: prova a registrarlo in qualità più bassa.'));
      res(new File([blob], type === 'video/mp4' ? 'video.mp4' : 'video.webm', { type }));
    };
    const draw = () => {
      if (stopped) return;
      g.drawImage(v, 0, 0, c.width, c.height);
      onProgress(Math.min(99, Math.round((v.currentTime / dur) * 100)));
      if (v.ended) return finish();
      requestAnimationFrame(draw);
    };
    v.onended = finish;
    Promise.resolve(playing).then(draw).catch(() => { stopped = true; try { rec.stop(); } catch { /* */ } rej(new Error('Il browser non ha fatto partire il video: tocca di nuovo il bottone.')); });
  });
}

function fitImage(file, max = 1600) {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? res(b) : rej(new Error('Immagine non leggibile'))), 'image/jpeg', 0.85);
    };
    img.onerror = () => rej(new Error('Immagine non leggibile: prova con una foto JPG o PNG.'));
    img.src = url;
  });
}
const MAX_DATING_PHOTOS = 6;
async function drawMyDatingPhotos(box) {
  const list = await B.myDatingPhotos();
  box.innerHTML = `<div class="photogrid">${list.map((p, i) => `<div class="ph"><img src="${esc(p.url || '')}" alt="Foto ${i + 1}"><button type="button" data-i="${i}" aria-label="Elimina foto">✕</button></div>`).join('')}
    ${list.length < MAX_DATING_PHOTOS ? '<label class="ph add"><input type="file" accept="image/*" multiple hidden id="dpf"><span>＋<br>Aggiungi</span></label>' : ''}</div>
    <p class="muted small">${list.length}/${MAX_DATING_PHOTOS} foto. Le vede <b>solo chi hai scelto e ti ha scelto</b> (doppio sì): prima resti anonimo/a.</p><div id="dpm"></div>`;
  box.querySelectorAll('button[data-i]').forEach((b) => {
    b.onclick = async () => {
      if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Sicuro?'; b.classList.add('wide'); return; }
      try { await B.removeDatingPhoto(list[+b.dataset.i]); drawMyDatingPhotos(box); } catch (err) { msg($('#dpm'), errText(err)); }
    };
  });
  const inp = box.querySelector('#dpf');
  if (inp) inp.onchange = async () => {
    const files = [...inp.files].slice(0, MAX_DATING_PHOTOS - list.length);
    msg($('#dpm'), `Carico ${files.length} foto…`, 'info');
    try { for (const f of files) await B.addDatingPhoto(await fitImage(f)); drawMyDatingPhotos(box); }
    catch (err) { msg($('#dpm'), errText(err)); }
  };
}
async function viewDatingPhotos(userId) {
  setDatingTheme(true);
  app.innerHTML = '<p class="muted center">Carico…</p>';
  const list = await B.datingPhotosOf(userId);
  app.innerHTML = `<h1>📷 ${list.length ? `Le foto di ${esc(list[0].name || '')}` : 'Foto'}</h1>
    ${list.length ? `<div class="photostack">${list.map((p) => `<img src="${esc(p.url || '')}" alt="">`).join('')}</div>`
      : '<div class="card center muted">Nessuna foto da mostrare. Le foto si vedono solo dopo che vi siete scelti a vicenda.</div>'}
    <p class="center"><a href="#/dating">Torna a Ubi Dating</a></p>`;
}

// ======================= RADIOAMATORI =======================
async function viewRadio(user) {
  stopWatch();
  app.innerHTML = `<h1>📡 Radioamatori · firma sulla cima</h1>
    <div class="card">
      <p class="small">Sei in cima? Lascia la tua <b>firma digitale</b> sulla mappa di Ubi: callsign, cima, quota e riferimento SOTA. Chiunque arrivi in quel punto vedrà chi ci è stato prima.</p>
      <p class="small muted">Il pin usa l'icona 📡, è pubblico e visibile a tutti. Puoi eliminarlo in qualsiasi momento dai tuoi contenuti.</p>
      ${user ? '' : `<div class="msg info small">Accedi per lasciare la firma. <a href="#/login">Accedi o registrati</a></div>`}
    </div>
    ${user ? `<div class="card"><h2 style="margin-top:0">🏔️ Firma questa cima</h2>
      <label for="r-call">Callsign (nominativo)</label>
      <input id="r-call" maxlength="12" placeholder="es. IZ1ABC" autocomplete="off" style="text-transform:uppercase">
      <label for="r-cima">Nome della cima</label>
      <input id="r-cima" maxlength="80" placeholder="es. Monte Rosa, Corno Stella">
      <label for="r-quota">Quota (m s.l.m.)</label>
      <input id="r-quota" type="number" min="0" max="9000" placeholder="es. 4634">
      <label for="r-sota">Riferimento SOTA <span class="muted small">(facoltativo)</span></label>
      <input id="r-sota" maxlength="20" placeholder="es. I/LO-001" autocomplete="off" style="text-transform:uppercase">
      <label for="r-band">Banda / Modo <span class="muted small">(facoltativo)</span></label>
      <input id="r-band" maxlength="40" placeholder="es. 2m FM · 10 QSO">
      <label for="r-note">Note aggiuntive <span class="muted small">(facoltativo)</span></label>
      <input id="r-note" maxlength="200" placeholder="es. Condizioni meteo, antenna usata…">
      <div style="margin-top:12px"><label class="inline"><input type="checkbox" id="r-gps" checked><span>Usa il GPS per la posizione esatta</span></label></div>
      <div id="r-posbox" hidden style="margin-top:8px">
        <div class="row"><input id="r-coords" inputmode="decimal" placeholder="Lat, Lng  (es. 45.9237, 7.8650)"><button id="r-setc" type="button" class="ghost" style="flex:0 0 auto">Imposta</button></div>
        <p id="r-posinfo" class="muted small" style="margin:4px 0 0"></p></div>
      <p id="r-gpsinfo" class="muted small" style="margin:4px 0 0"></p>
      <div id="r-m"></div>
      <button class="btn accent full" id="r-save" type="button" style="margin-top:14px">📡 Lascia la firma sulla mappa</button></div>` : ''}
    <div class="card"><h2 style="margin-top:0">📻 Cos'è SOTA?</h2>
      <p class="small"><b>SOTA</b> (Summits On The Air) è un programma internazionale per radioamatori che attivano le cime. Ogni cima ha un codice univoco (es. I/LO-001). Il sito ufficiale: <a href="https://www.sota.org.uk" target="_blank" rel="noopener">sota.org.uk</a></p>
      <p class="small">Con Ubi puoi lasciare una traccia GPS permanente di ogni attivazione: altri radioamatori che passano per quella cima vedono le tue firme e possono risponderti.</p>
      <p class="small">I pin radio compaiono con l'icona 📡 sulla mappa. Usa il filtro <b>🔍 Cerca tag</b> → <b>#radio</b> per trovarli tutti.</p></div>
    <a class="btn full ghost" href="#/" style="margin-top:4px">← Torna alla mappa</a>`;

  if (!user) return;

  // gestione GPS / coordinate manuali
  let pos = null;
  const posInfo = $('#r-gpsinfo');
  const tryGps = async () => {
    posInfo.textContent = '📡 Rilevo posizione GPS…';
    try {
      const p = await new Promise((ok, fail) => navigator.geolocation.getCurrentPosition(ok, fail, { enableHighAccuracy: true, timeout: 15000 }));
      pos = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy };
      posInfo.textContent = `✓ GPS: ${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)} (±${Math.round(pos.acc)} m)`;
    } catch { posInfo.textContent = 'GPS non disponibile: inserisci le coordinate a mano.'; pos = null; $('#r-gps').checked = false; $('#r-posbox').hidden = false; }
  };
  $('#r-gps').onchange = () => { $('#r-posbox').hidden = $('#r-gps').checked; if ($('#r-gps').checked) tryGps(); };
  if ($('#r-gps').checked) tryGps(); else $('#r-posbox').hidden = false;
  $('#r-setc').onclick = () => {
    const v = $('#r-coords').value.trim().replace(',', ' ').split(/\s+/);
    const lat = parseFloat(v[0]), lng = parseFloat(v[1]);
    if (!isFinite(lat) || !isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180)
      return msg($('#r-m'), 'Coordinate non valide. Formato: 45.9237, 7.8650');
    pos = { lat, lng, acc: null };
    posInfo.textContent = `✓ Coordinate manuali: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  };
  $('#r-call').oninput = () => { $('#r-call').value = $('#r-call').value.toUpperCase(); };
  $('#r-sota').oninput = () => { $('#r-sota').value = $('#r-sota').value.toUpperCase(); };
  $('#r-save').onclick = async () => {
    const btn = $('#r-save');
    const call = $('#r-call').value.trim().toUpperCase();
    const cima = $('#r-cima').value.trim();
    const quota = parseInt($('#r-quota').value) || null;
    const sota = $('#r-sota').value.trim().toUpperCase();
    const band = $('#r-band').value.trim();
    const note = $('#r-note').value.trim();
    if (!call) return msg($('#r-m'), 'Inserisci il callsign.');
    if (!cima) return msg($('#r-m'), 'Inserisci il nome della cima.');
    if ($('#r-gps').checked && !pos) return msg($('#r-m'), 'Attendi il GPS o inserisci le coordinate a mano.');
    if (!pos) return msg($('#r-m'), 'Imposta la posizione con il tasto «Imposta».');
    btn.disabled = true; btn.textContent = '⏳ Creo il pin…';
    const now = new Date().toLocaleString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
    const lines = [
      `📡 ${call} — ${cima}${quota ? ` (${quota} m s.l.m.)` : ''}`,
      sota ? `SOTA: ${sota}` : '',
      band ? `Banda / Modo: ${band}` : '',
      note,
      `Attivazione: ${now}`,
    ].filter(Boolean).join('\n');
    const tags = ['radio', 'ico-antenna'];
    if (sota) tags.push('sota');
    const data = {
      file: null, media_type: 'text', duration: null, text_body: lines,
      tags, external_url: null, lat: pos.lat, lng: pos.lng,
      radius: 100, source: pos.acc != null ? 'gps' : 'manual',
      title: `📡 ${call} · ${cima}${quota ? ` ${quota}m` : ''}`,
      hint: sota ? `SOTA ${sota}` : (quota ? `${quota} m s.l.m.` : 'Firma radioamatore'),
      visibility: 'public', recipients: [], password: null,
      is_dating: false, replies_enabled: true,
      unlock_at: null, open_anywhere: false, expires_at: null,
      hunt_id: null, hunt_step: null,
    };
    try {
      const slug = await B.create(data);
      app.innerHTML = `<h1>📡 Firma lasciata!</h1>
        <div class="card center">
          <p style="font-size:2rem;margin:0">🏔️</p>
          <h2>${esc(call)} su ${esc(cima)}${quota ? ` · ${quota} m` : ''}</h2>
          ${sota ? `<p class="muted">SOTA ${esc(sota)}</p>` : ''}
          <p class="muted small">Il tuo pin è sulla mappa. Chiunque arrivi in cima lo vedrà.</p>
          <a class="btn accent full" href="#/c/${esc(slug)}">Apri il tuo pin</a>
          <a class="btn ghost full" href="#/radio" style="margin-top:8px">📡 Firma un'altra cima</a>
          <a class="btn ghost full" href="#/" style="margin-top:8px">← Torna alla mappa</a></div>`;
    } catch (err) { msg($('#r-m'), errText(err)); btn.disabled = false; btn.textContent = '📡 Lascia la firma sulla mappa'; }
  };
}

// ======================= MONTAGNA =======================
async function viewMontagna(user) {
  stopWatch();
  app.innerHTML = `<h1>🏔️ Montagna</h1>
    <div class="card">
      <p class="small">Strumenti Ubi pensati per chi va in montagna: firma le cime sulla mappa, comunicazione di emergenza via rete LoRa.</p>
    </div>
    <a href="#/radio" class="btn ghost full section-link" style="margin-top:4px">
      <span style="font-size:1.3rem">📡</span>
      <span style="margin-left:10px"><b>Radioamatori · firma sulla cima</b><br><span class="muted small">Callsign, cima, quota e riferimento SOTA sulla mappa</span></span>
    </a>
    <a href="https://spiffy-starship-67ef5a.netlify.app/" target="_blank" rel="noopener" class="btn ghost full section-link" style="margin-top:8px">
      <span style="font-size:1.3rem">🏔️</span>
      <span style="margin-left:10px"><b>S.O.S. Montagna · emergenza LoRa</b><br><span class="muted small">Prepara e invia un SOS via Meshtastic · rete LoRa</span></span>
    </a>
    <div class="card" style="margin-top:16px">
      ${videoBtn('radio')}${videoBtn('sosmontagna')}
      <p class="small muted" style="margin-top:8px"><b>In pericolo immediato, se il telefono ha campo, chiama subito il 112.</b> S.O.S. Montagna serve quando non c'è campo: è una PWA indipendente per escursionisti esperti che usano Meshtastic e una radio LoRa. Non avvisa il 112 da sola e non è un sistema di soccorso certificato.</p>
    </div>
    <a class="btn full ghost" href="#/" style="margin-top:4px">← Torna alla mappa</a>`;
}

// ======================= EVENTI =======================
async function viewEventi(user) {
  stopWatch();
  app.innerHTML = `<h1>🎉 Eventi</h1>
    <div class="card">
      <p class="small">Crea pin privati per i tuoi eventi speciali: i tuoi ospiti lasciano foto, video e messaggi geo-localizzati nel luogo dell'evento.</p>
    </div>
    <a href="#/wedding" class="btn ghost full section-link" style="margin-top:4px">
      <span style="font-size:1.3rem">💍</span>
      <span style="margin-left:10px"><b>Matrimonio</b><br><span class="muted small">Pin privato per gli ospiti · video e foto dal ricevimento</span></span>
    </a>
    <div class="card" style="margin-top:16px">
      ${videoBtn('wedding')}
      <p class="small muted" style="margin-top:8px">Presto: compleanni, lauree, eventi aziendali e altri momenti speciali.</p>
    </div>
    <a class="btn full ghost" href="#/" style="margin-top:4px">← Torna alla mappa</a>`;
}

// ======================= WEDDING =======================
async function viewWedding(user) {
  stopWatch();
  app.innerHTML = `<h1>💍 Matrimonio · messaggi geo-localizzati</h1>
    <div class="card">
      <p class="small">Crea un <b>pin privato</b> per il tuo matrimonio: i tuoi ospiti lasciano un messaggio video, foto o testo direttamente dal luogo del ricevimento. Tu li ritrovi tutti in un posto solo, per sempre.</p>
      <p class="small muted">Solo chi inviti può aprire il pin. I contenuti sono privati e non compaiono sulla mappa pubblica.</p>
      ${user ? '' : `<div class="msg info small">Accedi per creare il pin del matrimonio. <a href="#/login">Accedi o registrati</a></div>`}
    </div>
    ${user ? `<div class="card"><h2 style="margin-top:0">💌 Crea il tuo pin matrimonio</h2>
      <label for="w-title">Nome del matrimonio</label>
      <input id="w-title" maxlength="80" placeholder="es. Il matrimonio di Andrea e Sara" autocomplete="off">
      <label for="w-date">Data del matrimonio</label>
      <input id="w-date" type="date">
      <label for="w-venue">Luogo del ricevimento <span class="muted small">(facoltativo)</span></label>
      <input id="w-venue" maxlength="100" placeholder="es. Villa Rossi, Firenze">
      <label for="w-msg">Messaggio di benvenuto per gli ospiti <span class="muted small">(facoltativo)</span></label>
      <input id="w-msg" maxlength="200" placeholder="es. Benvenuti! Lasciateci un ricordo video o una foto 💕">
      <label for="w-emails">Email degli ospiti <span class="muted small">(uno per riga o separati da virgola)</span></label>
      <textarea id="w-emails" rows="4" placeholder="ospite1@email.com&#10;ospite2@email.com&#10;..."></textarea>
      <div style="margin-top:12px"><label class="inline"><input type="checkbox" id="w-gps" checked><span>Rileva automaticamente la posizione con il GPS</span></label></div>
      <div id="w-posbox" hidden style="margin-top:8px">
        <div class="row"><input id="w-coords" inputmode="decimal" placeholder="Lat, Lng  (es. 43.7696, 11.2558)"><button id="w-setc" type="button" class="ghost" style="flex:0 0 auto">Imposta</button></div>
        <p id="w-posinfo" class="muted small" style="margin:4px 0 0"></p></div>
      <p id="w-gpsinfo" class="muted small" style="margin:4px 0 0"></p>
      <div id="w-m"></div>
      <button class="btn accent full" id="w-save" type="button" style="margin-top:14px">💍 Crea il pin matrimonio</button></div>` : ''}
    <div class="card"><h2 style="margin-top:0">ℹ️ Come funziona</h2>
      <p class="small">1. <b>Crei il pin</b> con il nome del matrimonio e inviti gli ospiti via email.</p>
      <p class="small">2. <b>Gli ospiti ricevono un'email</b> con il link. Accedono a Ubi con lo stesso indirizzo email e, arrivati al luogo del ricevimento, aprono il pin e lasciano un messaggio video, foto o testo.</p>
      <p class="small">3. <b>Tu hai una raccolta permanente</b> di tutti i ricordi, geo-localizzati, da rivivere quando vuoi.</p>
      <p class="small">I pin matrimonio usano l'icona 💍, sono visibili <b>solo agli invitati</b> e non compaiono sulla mappa pubblica.</p></div>
    <a class="btn full ghost" href="#/" style="margin-top:4px">← Torna alla mappa</a>`;

  if (!user) return;

  // GPS
  let pos = null;
  const gpsInfo = $('#w-gpsinfo');
  const tryGps = async () => {
    gpsInfo.textContent = '📡 Rilevo posizione GPS…';
    try {
      const p = await new Promise((ok, fail) => navigator.geolocation.getCurrentPosition(ok, fail, { enableHighAccuracy: true, timeout: 15000 }));
      pos = { lat: p.coords.latitude, lng: p.coords.longitude, acc: p.coords.accuracy };
      gpsInfo.textContent = `✓ GPS: ${pos.lat.toFixed(5)}, ${pos.lng.toFixed(5)} (±${Math.round(pos.acc)} m)`;
    } catch { gpsInfo.textContent = 'GPS non disponibile: inserisci le coordinate a mano.'; pos = null; $('#w-gps').checked = false; $('#w-posbox').hidden = false; }
  };
  $('#w-gps').onchange = () => { $('#w-posbox').hidden = $('#w-gps').checked; if ($('#w-gps').checked) tryGps(); };
  if ($('#w-gps').checked) tryGps(); else $('#w-posbox').hidden = false;
  $('#w-setc').onclick = () => {
    const v = $('#w-coords').value.trim().replace(',', ' ').split(/\s+/);
    const lat = parseFloat(v[0]), lng = parseFloat(v[1]);
    if (!isFinite(lat) || !isFinite(lng) || lat < -90 || lat > 90 || lng < -180 || lng > 180)
      return msg($('#w-m'), 'Coordinate non valide. Formato: 43.7696, 11.2558');
    pos = { lat, lng, acc: null };
    $('#w-posbox').querySelector('p').textContent = `✓ Coordinate manuali: ${lat.toFixed(5)}, ${lng.toFixed(5)}`;
  };

  $('#w-save').onclick = async () => {
    const btn = $('#w-save');
    const title = $('#w-title').value.trim();
    const dateVal = $('#w-date').value;
    const venue = $('#w-venue').value.trim();
    const welcomeMsg = $('#w-msg').value.trim();
    const emailsRaw = $('#w-emails').value.trim();

    if (!title) return msg($('#w-m'), 'Inserisci il nome del matrimonio.');
    if ($('#w-gps').checked && !pos) return msg($('#w-m'), 'Attendi il GPS o inserisci le coordinate a mano.');
    if (!pos) return msg($('#w-m'), 'Imposta la posizione con il tasto «Imposta».');

    // Parsing email
    const recipients = emailsRaw
      .split(/[\n,;]+/)
      .map((e) => e.trim().toLowerCase())
      .filter((e) => e && e.includes('@'));

    btn.disabled = true; btn.textContent = '⏳ Creo il pin…';

    const dateLabel = dateVal ? new Date(dateVal).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
    const lines = [
      welcomeMsg || `Lascia un ricordo per ${esc(title)}!`,
      venue ? `📍 ${venue}` : '',
      dateLabel ? `📅 ${dateLabel}` : '',
    ].filter(Boolean).join('\n');

    const tags = ['wedding', 'ico-event'];
    if (dateVal) tags.push(`data-${dateVal.slice(0, 10)}`);

    const data = {
      file: null, media_type: 'text', duration: null, text_body: lines,
      tags, external_url: null, lat: pos.lat, lng: pos.lng,
      radius: 200, source: pos.acc != null ? 'gps' : 'manual',
      title: `💍 ${title}`,
      hint: venue || (dateLabel || 'Matrimonio'),
      visibility: recipients.length > 0 ? 'restricted' : 'private',
      recipients,
      password: null,
      is_dating: false, replies_enabled: true,
      unlock_at: null, open_anywhere: false, expires_at: null,
      hunt_id: null, hunt_step: null,
    };

    try {
      const slug = await B.create(data);
      const me = await B.profile().catch(() => null);
      const pinUrl = `${location.origin}/#/c/${slug}`;
      let copied = false;
      try { await navigator.clipboard.writeText(pinUrl); copied = true; } catch {}
      app.innerHTML = `<h1>💍 Pin matrimonio creato!</h1>
        <div class="card center">
          <p style="font-size:2.5rem;margin:0">💍</p>
          <h2>${esc(title)}</h2>
          ${venue ? `<p class="muted">📍 ${esc(venue)}</p>` : ''}
          ${dateLabel ? `<p class="muted small">📅 ${dateLabel}</p>` : ''}
          <p class="muted small">${recipients.length > 0 ? `${recipients.length} ospiti invitati` : 'Pin privato — nessun ospite ancora'}</p>
          ${copied ? `<div class="msg info small">🔗 Link copiato! Condividilo con i tuoi ospiti.</div>` : `<div class="msg info small">🔗 Link del pin: <b>${esc(pinUrl)}</b></div>`}
          <a class="btn accent full" href="#/c/${esc(slug)}" style="margin-top:12px">Apri il pin</a></div>
        ${recipients.length ? emailCard({ recipients, title: data.title, hint: data.hint, slug, author: me?.display_name }) : ''}
        <a class="btn ghost full" href="#/wedding" style="margin-top:8px">💍 Crea un altro pin</a>
        <a class="btn ghost full" href="#/" style="margin-top:8px">← Torna alla mappa</a>`;
      if (recipients.length) autoNotify(slug, $('#automsg'));
    } catch (err) { msg($('#w-m'), errText(err)); btn.disabled = false; btn.textContent = '💍 Crea il pin matrimonio'; }
  };
}

// ======================= SOS / EMERGENZA =======================
async function viewSos(user) {
  stopWatch();
  const SOS_NUMBERS = [
    { n: '112', t: 'Numero Unico Emergenze', d: 'Polizia, Carabinieri, Ambulanza, Vigili del Fuoco — usalo sempre in caso di pericolo immediato.' },
    { n: '118', t: 'Emergenza Sanitaria', d: 'Ambulanza e soccorso medico urgente.' },
    { n: '115', t: 'Vigili del Fuoco', d: 'Incendi, crolli, salvataggi, emergenze tecnologiche.' },
    { n: '117', t: 'Guardia di Finanza', d: 'Segnalazioni, contrabbando, emergenze in mare.' },
    { n: '1515', t: 'Emergenza Ambientale', d: 'Incendi boschivi, inquinamento, disastri ambientali.' },
    { n: '1522', t: 'Antiviolenza e Stalking', d: 'Attivo 24 ore su 24, anche via chat.' },
    { n: '116117', t: 'Cure Mediche Non Urgenti', d: 'Medico di guardia fuori orario, alternativa al pronto soccorso.' },
  ];
  app.innerHTML = `<h1>🆘 Emergenza</h1>
    <div class="card" style="border-left:4px solid #c62828">
      <p class="small" style="margin:0 0 8px"><b>In caso di pericolo immediato chiama il 112.</b> Il tuo pin SOS segnala la tua posizione GPS sulla mappa di Ubi: utile se sei in montagna, in una zona remota o vuoi che qualcuno sappia dove sei.</p>
      <div id="sosbox"></div></div>
    <h2 style="margin-top:16px">📞 Numeri di emergenza</h2>
    ${SOS_NUMBERS.map((x) => `<a class="card item" href="tel:${x.n}" style="text-decoration:none;margin-bottom:6px">
      <div class="ico tico" style="background:#c62828;font-size:1.1rem;font-weight:700;color:#fff;width:48px;height:48px;border-radius:50%;display:flex;align-items:center;justify-content:center">${x.n}</div>
      <div><div class="t">${esc(x.t)}</div><div class="meta">${esc(x.d)}</div></div></a>`).join('')}
    <a class="btn full ghost" href="#/" style="margin-top:12px">← Torna alla mappa</a>`;
  const sosbox = $('#sosbox');
  if (!user) {
    sosbox.innerHTML = `<p class="muted small">Accedi per creare un pin SOS con la tua posizione GPS.</p><a class="btn accent" href="#/login">Accedi</a>`;
    return;
  }
  sosbox.innerHTML = `<button class="btn danger full" id="sosbtn" type="button" style="font-size:1.1rem;padding:14px">🆘 Crea pin SOS con la mia posizione</button>
    <p class="muted small" style="margin-top:6px">Il pin sarà <b>pubblico</b>, visibile a tutti sulla mappa. Puoi eliminarlo quando vuoi dai tuoi contenuti.</p>
    <div id="sosm"></div>`;
  $('#sosbtn').onclick = async () => {
    const btn = $('#sosbtn'); btn.disabled = true; btn.textContent = '📡 Rilevo posizione GPS…';
    try {
      const pos = await new Promise((ok, fail) => navigator.geolocation.getCurrentPosition(ok, fail, { enableHighAccuracy: true, timeout: 15000 }));
      btn.textContent = '⏳ Creo il pin…';
      const { latitude: lat, longitude: lng } = pos.coords;
      const now = new Date().toLocaleString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' });
      const data = {
        file: null, media_type: 'text', duration: null,
        text_body: `Pin SOS creato automaticamente il ${now}. Posizione GPS: ${lat.toFixed(6)}, ${lng.toFixed(6)}`,
        tags: ['ico-sos'], external_url: null, lat, lng,
        radius: 50, source: 'gps', title: '🆘 SOS – Emergenza',
        hint: 'Pin di emergenza – posizione GPS', visibility: 'public',
        recipients: [], password: null, is_dating: false, replies_enabled: true,
        unlock_at: null, open_anywhere: false, expires_at: null,
        hunt_id: null, hunt_step: null,
      };
      const slug = await B.create(data);
      const url = `https://ubipin.it/#/c/${slug}`;
      try { await navigator.clipboard.writeText(url); } catch { /* ok */ }
      sosbox.innerHTML = `<div class="msg ok"><b>✓ Pin SOS creato!</b><br>Link: <a href="#/c/${esc(slug)}">${esc(url)}</a><br><span class="small">Link copiato negli appunti. Condividilo con i soccorritori o con chi può aiutarti.</span></div>
        <a class="btn accent full" href="#/c/${esc(slug)}" style="margin-top:8px">Apri il pin SOS</a>`;
    } catch (err) {
      btn.disabled = false; btn.textContent = '🆘 Crea pin SOS con la mia posizione';
      msg($('#sosm'), err.code === 1 ? 'Posizione non autorizzata: consenti il GPS nelle impostazioni del browser.' : errText(err));
    }
  };
}

// ======================= CAPSULA DEL TEMPO =======================
const fmtWhen = (d) => new Date(d).toLocaleString(LOC, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
async function viewCapsules() {
  app.innerHTML = `<h1>⏳ Capsula del tempo</h1>
    <div class="card datingtips" style="background:#fbf6ec;border-color:#eadcc0"><b>Un messaggio per il futuro.</b>
      <ul class="small"><li>Lasci un video, una foto o una lettera in un luogo e scegli <b>da quando</b> si potrà aprire: tra un mese, al compleanno dei 18 anni, tra dieci anni.</li>
      <li>Fino a quel momento chi lo riceve vede solo il titolo e il conto alla rovescia.</li>
      <li>Decidi tu se, arrivata la data, serve andare sul posto oppure si apre <b>anche da lontano</b>.</li></ul></div>
    <a href="#/new/capsula" class="btn accent full">＋ Crea una capsula del tempo</a>
    <h2 style="margin-top:22px">Le mie capsule</h2><div id="caps"><p class="muted center">Carico…</p></div>
    <p class="center"><a href="#/">Torna a Ubi</a></p>`;
  try {
    const list = (await B.listMine()).filter((c) => c.unlock_at).sort((a, b) => Date.parse(a.unlock_at) - Date.parse(b.unlock_at));
    $('#caps').innerHTML = list.length ? list.map((c) => {
      const open = Date.parse(c.unlock_at) <= Date.now();
      return `<div class="card"><div class="item"><div class="ico">${iconBadge(open ? '🔓' : '⏳', open ? '#2e7d32' : '#8a6d3b', '')}</div>
        <div><div class="t">${esc(c.title)}</div><div class="meta">${open ? 'Aperta dal' : 'Si apre il'} ${fmtWhen(c.unlock_at)}${c.open_anywhere ? ' · da ovunque' : ' · sul posto'}</div></div></div>
        <div class="actions"><a class="btn" href="#/c/${esc(c.share_slug)}">Apri</a><a class="btn ghost" href="#/edit/${esc(c.share_slug)}">Modifica</a></div></div>`;
    }).join('') : '<div class="card center muted">Non hai ancora creato capsule del tempo.</div>';
  } catch (err) { msg($('#caps'), errText(err)); }
}

// ======================= CACCIA AL TESORO =======================
async function huntPrizeBox(t, slug, box) {
  if (!box) return;
  if (t.is_owner) { box.innerHTML = `<a class="btn ghost full" href="#/caccia/${esc(t.hunt_id)}" style="margin-bottom:10px">🗺️ Gestisci la caccia e i premi</a>`; return; }
  const p = await B.myHuntPrize(slug);
  if (!p || !document.body.contains(box)) return;
  if (!p.is_last) { if ($('#huntgo')) return; box.innerHTML = `<div class="msg ok">🗺️ Tappa ${t.hunt_step} di ${p.steps} trovata! La tappa ${t.hunt_step + 1} ora compare sulla mappa: segui l'indizio qui sopra.</div>`; return; }
  // Caccia di una sola tappa = offerta in negozio: stessi codici unici, testi da promozione
  if (p.steps === 1) {
    box.innerHTML = p.code
      ? `<div class="card prize center"><div style="font-size:46px">🎁</div><h2>Offerta sbloccata!</h2>
        <p><b>${esc(p.prize)}</b></p><div class="prizecode">${esc(p.code)}</div>
        ${p.redeemed_at ? `<p class="muted">Codice già usato il ${fmtWhen(p.redeemed_at)}.</p>` : '<p><b>Mostra questo codice alla cassa.</b> È solo tuo, vale una volta: sei tra i primi che hanno sbloccato l\'offerta.</p>'}</div>`
      : `<div class="card center"><h2>🎁 Offerta esaurita</h2><p class="muted">I codici sconto di questa offerta sono già stati presi tutti. Il contenuto resta tuo: guardalo quando vuoi.</p></div>`;
    return;
  }
  if (p.code) {
    box.innerHTML = `<div class="card prize center"><div style="font-size:46px">🏆</div><h2>Hai completato «<span translate="no">${esc(p.hunt_title)}</span>»!</h2>
      <p>Il tuo regalo: <b>${esc(p.prize)}</b></p><div class="prizecode">${esc(p.code)}</div>
      ${p.redeemed_at ? `<p class="muted">Premio già ritirato il ${fmtWhen(p.redeemed_at)}.</p>` : '<p><b>Mostra questo codice</b> a chi ha organizzato la caccia per ritirare il premio. Il codice è solo tuo e vale una volta.</p>'}</div>`;
    return;
  }
  box.innerHTML = `<div class="card center"><h2>🏁 Hai completato «<span translate="no">${esc(p.hunt_title)}</span>»!</h2><p class="muted">${p.sold_out ? 'Peccato: i premi sono già stati vinti tutti. Grazie per aver giocato!' : 'Complimenti!'}</p></div>`;
}
async function viewHunts() {
  app.innerHTML = `<h1>🗺️ Caccia al tesoro</h1>
    <div class="card datingtips" style="background:#fff8ee;border-color:#f3d9b8"><b>Una promo da giocare in città.</b>
      <ul class="small"><li>Crei la caccia e scegli il <b>regalo per chi completa</b> (es. «una merenda» o «un caffè») e quanti regali hai a disposizione. Meglio dare il regalo a tutti quelli che completano entro una data, non «ai primi» (vedi FAQ ⚖️).</li>
      <li>Aggiungi le <b>tappe</b> (es. 3): ognuna è un pin con un indizio. La tappa successiva compare solo dopo aver trovato la precedente.</li>
      <li>Chi sblocca l'ultima riceve un <b>codice unico</b>: lo verifichi qui e lo segni come ritirato.</li>
      <li><b>Offerta in negozio</b> (es. «−20% ai primi 30»): crea una caccia con <b>una sola tappa</b> davanti al prodotto. I primi che la sbloccano ricevono ognuno un codice diverso; finiti i codici, gli altri vedono «Offerta esaurita».</li></ul></div>
    <div class="card"><form id="hf"><h2>Nuova caccia</h2>
      <label for="ht">Nome</label><input id="ht" maxlength="80" required placeholder="Es. La caccia della Lanterna">
      <label for="hp">Regalo per chi completa</label><input id="hp" maxlength="200" required placeholder="Es. Una merenda, a chi completa entro il 31/12">
      <label for="hm">Regali disponibili (massimo)</label><input id="hm" type="number" min="1" max="10000" value="30">
      <div id="hm2"></div><button class="full accent" type="submit">Crea la caccia</button></form></div>
    <h2 style="margin-top:22px">Le mie cacce</h2><div id="hl"><p class="muted center">Carico…</p></div>
    <p class="center"><a href="#/">Torna a Ubi</a></p>`;
  $('#hf').onsubmit = async (e) => {
    e.preventDefault();
    try {
      const h = await B.createHunt({ title: $('#ht').value.trim(), prize: $('#hp').value.trim(), max_winners: Math.max(1, +$('#hm').value || 30) });
      location.hash = `#/caccia/${h.id}`;
    } catch (err) { msg($('#hm2'), errText(err)); }
  };
  try {
    const list = await B.listHunts();
    $('#hl').innerHTML = list.length ? list.map((h) => `<a class="card item" href="#/caccia/${esc(h.id)}" style="text-decoration:none;color:inherit">
      <div class="ico">${chestBadge(0)}</div><div><div class="t">${esc(h.title)}</div><div class="meta">🏆 ${esc(h.prize)} · max ${h.max_winners} vincitori</div></div></a>`).join('')
      : '<div class="card center muted">Nessuna caccia ancora.</div>';
  } catch (err) { msg($('#hl'), errText(err)); }
}
async function viewHunt(id) {
  app.innerHTML = '<p class="muted center">Carico…</p>';
  const h = await B.getHunt(id);
  if (!h) { app.innerHTML = '<div class="card center">Caccia non trovata. <a href="#/cacce">Le mie cacce</a></div>'; return; }
  const [steps, winners] = await Promise.all([B.huntSteps(id), B.huntWinners(id)]);
  const next = steps.length ? Math.max(...steps.map((x) => x.hunt_step)) + 1 : 1;
  app.innerHTML = `<h1>🗺️ <span translate="no">${esc(h.title)}</span></h1>
    <p class="muted">🏆 ${esc(h.prize)} · vincitori: <b>${winners.length}/${h.max_winners}</b></p>
    <div class="card"><h2>Tappe</h2>
      ${steps.length ? steps.map((x) => `<div class="item"><div class="ico">${chestBadge(x.hunt_step)}</div><div style="flex:1"><div class="t">${esc(x.title)}</div></div>
        <a class="btn ghost" href="#/c/${esc(x.share_slug)}">Apri</a></div>`).join('') : '<p class="muted">Nessuna tappa: aggiungi la prima.</p>'}
      ${next <= 20 ? `<a class="btn accent full" href="#/new/caccia-${esc(id)}" style="margin-top:10px">＋ Aggiungi la tappa ${next}</a>` : ''}
      ${steps.length ? `<p class="muted small">Le tappe dalla 2 in poi si scoprono giocando: condividi la caccia qui sotto.</p>` : ''}</div>
    ${steps.length ? pinShareCard((steps.find((x) => x.hunt_step === 1) || steps[0]).title, (steps.find((x) => x.hunt_step === 1) || steps[0]).share_slug, '', { title: h.title, prize: h.prize, steps: steps.length }) : ''}
    <div class="card" id="hstats" hidden></div>
    <div class="card"><h2>✅ Verifica un codice premio</h2>
      <div class="row"><input id="code" maxlength="6" placeholder="Es. A1B2C3" style="text-transform:uppercase;font-size:20px;letter-spacing:3px"><button class="accent" id="chk" style="flex:0 0 auto">Verifica</button></div>
      <div id="cm"></div></div>
    <div class="card"><h2>Vincitori</h2>
      ${winners.length ? `<table class="tbl"><tr><th>Codice</th><th>Nome</th><th>Vinto</th><th>Ritirato</th></tr>${winners.map((w) => `<tr><td><b>${esc(w.code)}</b></td><td>${esc(w.name || '—')}</td><td>${fmtWhen(w.won_at)}</td><td>${w.redeemed_at ? `✅ <span class="small muted">${fmtWhen(w.redeemed_at)}</span>` : `<button type="button" class="accent small" data-redeem="${esc(w.code)}">✓ Ritirato</button>`}</td></tr>`).join('')}</table>
        <p class="muted small">Il cliente ti mostra il codice sul telefono: se è uguale a quello sulla sua riga, tocca <b>✓ Ritirato</b> (due tocchi per confermare). Così nessuno ritira due volte.</p>`
        : '<p class="muted">Ancora nessun vincitore.</p>'}</div>
    ${steps.length ? `<div class="card"><h2>📑 Duplica la caccia</h2>
      <p class="small">Crea una copia con le stesse tappe (foto, testi, indizi e risposte) da mettere in un'altra zona, per esempio per un altro locale. Vincitori e statistiche ripartono da zero.</p>
      <button type="button" class="full" id="dupopen">📑 Duplica caccia</button><div id="dupbox" hidden></div></div>` : ''}
    <p class="center small"><a href="#/cacce">Le mie cacce</a> · <a href="#" id="hdel">Elimina la caccia</a></p>`;
  if ($('#dupopen')) $('#dupopen').onclick = () => huntDuplicatePanel(h, steps);
  bindPinShare(app);
  B.huntStats(id).then((st) => {
    if (!st || !st.length || !$('#hstats')) return;
    const tot = st.reduce((a, r) => a + Number(r.sblocchi), 0), nu = st.reduce((a, r) => a + Number(r.nuovi_iscritti), 0);
    $('#hstats').innerHTML = `<h2>📊 Statistiche</h2>
      <p><b>${tot}</b> sblocchi · <b>${nu}</b> nuovi iscritti a Ubi arrivati da questa caccia · <b>${winners.length}</b> codici dati, <b>${winners.filter((w) => w.redeemed_at).length}</b> ritirati</p>
      ${st.length > 1 ? `<table class="tbl"><tr><th>Tappa</th><th>Aperture</th><th>Sblocchi</th><th>Nuovi iscritti</th></tr>${st.map((r) => `<tr><td>${r.tappa} · ${esc(r.titolo)}</td><td>${r.sblocchi}</td><td>${r.nuovi_iscritti}</td></tr>`).join('')}</table>` : ''}
      <p class="muted small">Solo numeri: Ubi non comunica nomi né email di chi ha sbloccato.</p>`;
    $('#hstats').hidden = false;
  });
  app.querySelectorAll('[data-redeem]').forEach((b) => { b.onclick = async () => {
    if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Conferma ritiro?'; setTimeout(() => { if (document.body.contains(b) && !b.disabled) { b.dataset.confirm = ''; b.textContent = '✓ Ritirato'; } }, 4000); return; }
    b.disabled = true; b.textContent = '…';
    try {
      const r = await B.huntRedeem(id, b.dataset.redeem);
      if (r.status === 'already') alert(`Questo premio era già stato ritirato${r.redeemed_at ? ' il ' + fmtWhen(r.redeemed_at) : ''}.`);
      viewHunt(id);
    } catch (err) { b.disabled = false; b.textContent = '✓ Ritirato'; alert(errText(err)); }
  }; });
  $('#chk').onclick = async () => {
    const code = $('#code').value.trim(); if (!code) return;
    try {
      const r = await B.huntRedeem(id, code);
      const M = { ok: ['ok', `✅ Codice valido! Consegna «${esc(r.prize)}» a <b>${esc(r.name || 'il vincitore')}</b>. Segnato come ritirato.`],
        already: ['err', `⚠️ Codice già usato il ${r.redeemed_at ? fmtWhen(r.redeemed_at) : ''}${r.name ? ` da ${esc(r.name)}` : ''}.`],
        not_found: ['err', '❌ Codice non valido per questa caccia.'] };
      const [k, t] = M[r.status] || ['err', esc(r.status)];
      msg($('#cm'), t, k);
      if (r.status === 'ok') { const h = location.hash; setTimeout(() => { if (location.hash === h) viewHunt(id); }, 2500); }
    } catch (err) { msg($('#cm'), errText(err)); }
  };
  $('#hdel').onclick = async (e) => {
    e.preventDefault();
    if (e.target.dataset.confirm !== '1') { e.target.dataset.confirm = '1'; e.target.textContent = 'Conferma: elimina la caccia (le tappe restano come pin normali)'; return; }
    try { await B.deleteHunt(id); location.hash = '#/cacce'; } catch (err) { msg($('#cm'), errText(err)); }
  };
}

// Duplica: scegli sulla mappa dove va la tappa 1; le altre si spostano insieme, con le stesse distanze.
async function huntDuplicatePanel(h, steps) {
  const box = $('#dupbox'); $('#dupopen').hidden = true; box.hidden = false;
  const s1 = steps.find((x) => x.hunt_step === 1) || steps[0];
  box.innerHTML = `<label for="dupt">Nome della copia</label><input id="dupt" maxlength="80" value="${esc((h.title + ' – copia').slice(0, 80))}">
    <p class="small" style="margin:12px 0 6px"><b>Dove la metti?</b> Tocca la mappa nel punto della nuova <b>tappa 1</b>: le altre tappe si spostano insieme, alla stessa distanza tra loro.</p>
    <div class="row" style="margin-bottom:8px"><input id="dupq" placeholder="Cerca un posto (es. via Roma, piazza)"><button type="button" class="ghost" id="dupgo" style="flex:0 0 auto">Cerca</button></div>
    <button type="button" class="ghost full" id="dupme">📍 Usa la mia posizione</button>
    <div class="map" id="dupmap" style="height:300px;margin-top:8px"></div>
    <p class="muted small" id="dupinfo">Nessun punto scelto: tocca la mappa.</p>
    <button type="button" class="full accent" id="dupok" disabled>📑 Duplica qui</button><div id="dupm"></div>
    <p class="muted small">Dopo puoi aprire ogni tappa e usare <b>Modifica</b> per sistemarla al punto giusto (davanti al locale, a una vetrina…).</p>`;
  await waitLeaflet();
  const map = makeMap($('#dupmap'), s1.lat, s1.lng, 15); if (!map) return;
  const orig = L.layerGroup().addTo(map), copy = L.layerGroup().addTo(map);
  const ico = (n, cls) => L.divIcon({ className: '', iconSize: [34, 34], iconAnchor: [17, 17], html: chestBadge(n, `pin ${cls}`) });
  steps.forEach((x) => L.marker([x.lat, x.lng], { icon: ico(x.hunt_step, 'dupold') }).addTo(orig));
  let shift = null;
  const place = (lat, lng) => {
    shift = { dlat: lat - s1.lat, dlng: lng - s1.lng };
    copy.clearLayers();
    const pts = steps.map((x) => [x.lat + shift.dlat, x.lng + shift.dlng]);
    steps.forEach((x, i) => L.marker(pts[i], { icon: ico(x.hunt_step, 'dupnew'), zIndexOffset: 500 }).addTo(copy));
    if (pts.length > 1) L.polyline(pts, { color: '#c8901a', weight: 3, dashArray: '6 8' }).addTo(copy);
    map.fitBounds(pts.length > 1 ? pts : [pts[0], pts[0]], { padding: [50, 50], maxZoom: 17 });
    $('#dupinfo').textContent = `Nuova tappa 1 a ${fmtDist(distanceM(s1.lat, s1.lng, lat, lng))} dalla vecchia. Le tappe nuove sono i forzieri pieni.`;
    $('#dupok').disabled = false;
  };
  map.on('click', (e) => place(e.latlng.lat, e.latlng.lng));
  $('#dupme').onclick = async () => { try { const p = await getPos(); place(p.lat, p.lng); } catch { msg($('#dupm'), 'Posizione non disponibile: tocca la mappa.'); } };
  const search = async () => {
    const q = $('#dupq').value.trim(); if (!q) return;
    try {
      const r = await (await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=it&q=${encodeURIComponent(q)}`)).json();
      if (!r.length) return msg($('#dupm'), 'Posto non trovato: prova con un altro nome o tocca la mappa.');
      $('#dupm').innerHTML = ''; map.setView([+r[0].lat, +r[0].lon], 16);
    } catch { msg($('#dupm'), 'Ricerca non disponibile: sposta la mappa a mano.'); }
  };
  $('#dupgo').onclick = search; $('#dupq').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); search(); } };
  $('#dupok').onclick = async () => {
    if (!shift) return;
    const b = $('#dupok'); b.disabled = true; b.textContent = 'Copio le tappe…';
    try {
      const nh = await B.duplicateHunt(h.id, { title: $('#dupt').value.trim() || h.title, ...shift });
      location.hash = `#/caccia/${nh.id}`;
    } catch (err) { b.disabled = false; b.textContent = '📑 Duplica qui'; msg($('#dupm'), errText(err)); }
  };
}

// Clona un pin singolo: scegli sulla mappa dove va la copia. Si può rifare più volte (una copia per ogni posto).
async function pinClonePanel(t, slug) {
  const box = $('#clonebox'); $('#clonepin').hidden = true; box.hidden = false;
  box.innerHTML = `<div class="card" style="margin:6px 0"><h2 style="margin-top:0">📑 ${T2('Clona questo pin', 'Clone this pin')}</h2>
    <p class="muted small">${T2('Stessi contenuto, indizio e raggio, in un altro punto. Puoi rifarlo quante volte vuoi: una copia per ogni posto.', 'Same content, hint and radius, somewhere else. You can repeat it as many times as you like: one copy per place.')}</p>
    <label for="clt">${T2('Nome della copia', 'Name of the copy')}</label><input id="clt" maxlength="80" value="${esc(t.title || '')}">
    <p class="small" style="margin:12px 0 6px"><b>${T2('Dove la metti?', 'Where do you put it?')}</b> ${T2('Tocca la mappa nel punto della copia.', 'Tap the map where the copy goes.')}</p>
    <div class="row" style="margin-bottom:8px"><input id="clq" placeholder="${T2('Cerca un posto (es. piazza Unità, Trieste)', 'Search a place (e.g. a square)')}"><button type="button" class="ghost" id="clgo" style="flex:0 0 auto">${T2('Cerca', 'Search')}</button></div>
    <button type="button" class="ghost full" id="clme">📍 ${T2('Usa la mia posizione', 'Use my location')}</button>
    <div class="map" id="clmap" style="height:300px;margin-top:8px"></div>
    <p class="muted small" id="clinfo">${T2('Nessun punto scelto: tocca la mappa.', 'No point chosen: tap the map.')}</p>
    <button type="button" class="full accent" id="clok" disabled>📑 ${T2('Clona qui', 'Clone here')}</button><div id="clm"></div><div id="cldone"></div></div>`;
  await waitLeaflet();
  const map = makeMap($('#clmap'), t.lat, t.lng, 15); if (!map) return;
  L.marker([t.lat, t.lng]).addTo(map).bindPopup(T2('Pin originale', 'Original pin'));
  let pt = null, mk = null;
  const place = (lat, lng) => {
    pt = { lat, lng };
    if (mk) mk.setLatLng([lat, lng]); else mk = L.marker([lat, lng]).addTo(map);
    map.setView([lat, lng], Math.max(map.getZoom(), 15));
    $('#clinfo').textContent = T2(`La copia sarà a ${fmtDist(distanceM(t.lat, t.lng, lat, lng))} dal pin originale.`, `The copy will be ${fmtDist(distanceM(t.lat, t.lng, lat, lng))} from the original.`);
    $('#clok').disabled = false;
  };
  map.on('click', (e) => place(e.latlng.lat, e.latlng.lng));
  $('#clme').onclick = async () => { try { const p = await getPos(); place(p.lat, p.lng); } catch { msg($('#clm'), T2('Posizione non disponibile: tocca la mappa.', 'Location not available: tap the map.')); } };
  const search = async () => {
    const q = $('#clq').value.trim(); if (!q) return;
    try {
      const r = await (await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&accept-language=it&q=${encodeURIComponent(q)}`)).json();
      if (!r.length) return msg($('#clm'), T2('Posto non trovato: prova con un altro nome o tocca la mappa.', 'Place not found: try another name or tap the map.'));
      $('#clm').innerHTML = ''; map.setView([+r[0].lat, +r[0].lon], 16);
    } catch { msg($('#clm'), T2('Ricerca non disponibile: sposta la mappa a mano.', 'Search not available: move the map by hand.')); }
  };
  $('#clgo').onclick = search; $('#clq').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); search(); } };
  let n = 0;
  $('#clok').onclick = async () => {
    if (!pt) return;
    const b = $('#clok'); b.disabled = true; b.textContent = T2('Copio…', 'Copying…'); msg($('#clm'), '');
    try {
      const r = await B.clonePin(slug, { title: $('#clt').value.trim() || t.title, lat: pt.lat, lng: pt.lng });
      n += 1;
      $('#cldone').insertAdjacentHTML('beforeend', `<div class="msg ok small">✓ ${T2('Copia', 'Copy')} ${n}: <a href="#/c/${esc(r.slug)}"><b>${esc($('#clt').value.trim() || t.title)}</b></a></div>`);
      pt = null;   // il segnaposto resta sulla mappa e si sposta al prossimo tocco
      $('#clinfo').textContent = T2('Fatto. Per un\'altra copia tocca un nuovo punto sulla mappa.', 'Done. For another copy tap a new point on the map.');
      b.textContent = `📑 ${T2('Clona qui', 'Clone here')}`;
    } catch (err) { b.disabled = false; b.textContent = `📑 ${T2('Clona qui', 'Clone here')}`; msg($('#clm'), errText(err)); }
  };
}

// ======================= DONI (regali da sbloccare in un negozio) =======================
// Un dono appartiene a una persona alla volta, si apre sul posto tra due date e si può regalare.
// Nasce da una campagna (garden: tanti alberi) o dalla Cassa di un negozio (pub: «regala una birra»).
const THEMES = {
  natale: { e: '🎄', n: 'Natale', en: 'Christmas', c: '#1e7d45' },
  capodanno: { e: '🎆', n: 'Capodanno', en: "New Year's Eve", c: '#3b2a7a' },
  sanvalentino: { e: '💝', n: 'San Valentino', en: "Valentine's Day", c: '#c2185b' },
  pasqua: { e: '🥚', n: 'Pasqua', en: 'Easter', c: '#7cb342' },
  festamamma: { e: '💐', n: 'Festa della mamma', en: "Mother's Day", c: '#d81b60' },
  compleanno: { e: '🎂', n: 'Compleanno', en: 'Birthday', c: '#f57c00' },
  regalo: { e: '🎁', n: 'Regalo', en: 'Gift', c: '#c0392b' },
};
const themeOf = (k) => THEMES[k] || THEMES.regalo;
const TREE_SVG = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.2l.8 1.6 1.7.2-1.3 1.2.3 1.7-1.5-.8-1.5.8.3-1.7-1.3-1.2 1.7-.2z" fill="#ffd54a"/>'
  + '<polygon points="12,4 16.5,9.5 14.3,9.5 18.6,14.5 16,14.5 20.5,19.6 3.5,19.6 8,14.5 5.4,14.5 9.7,9.5 7.5,9.5" fill="#1e7d45"/>'
  + '<rect x="10.6" y="19.6" width="2.8" height="3" fill="#8a4b12"/>'
  + '<circle class="l1" cx="11" cy="9" r="1" fill="#ffd54a"/><circle class="l2" cx="14.2" cy="12.6" r="1" fill="#ff5252"/>'
  + '<circle class="l3" cx="9.3" cy="13.4" r="1" fill="#4fc3f7"/><circle class="l1" cx="15.6" cy="17.4" r="1" fill="#ffd54a"/>'
  + '<circle class="l2" cx="8" cy="17.6" r="1" fill="#ff5252"/><circle class="l3" cx="12" cy="16" r="1" fill="#fff"/></svg>';
const BOX_SVG = '<svg viewBox="0 0 64 64" aria-hidden="true"><rect x="9" y="27" width="46" height="31" rx="3" fill="#c0392b"/>'
  + '<rect x="6" y="19" width="52" height="11" rx="3" fill="#e74c3c"/><rect x="29" y="19" width="6" height="39" fill="#ffd54a"/>'
  + '<path d="M32 19c-5-11-18-10-14-2 2 3 8 3 14 2zm0 0c5-11 18-10 14-2-2 3-8 3-14 2z" fill="#ffd54a"/></svg>';
// icona sulla mappa: albero per Natale, emoji per gli altri temi; il mio è più grande e si illumina
const giftIcon = (theme, mine) => theme === 'natale'
  ? `<span class="gtree${mine ? ' gmine' : ''}">${TREE_SVG}</span>`
  : `<span class="gtree gemo${mine ? ' gmine' : ''}" style="--gc:${themeOf(theme).c}">${theme === 'regalo' ? BOX_SVG : themeOf(theme).e}</span>`;
const giftArt = (theme) => `<div class="giftart th-${esc(theme)}">${theme === 'natale' ? TREE_SVG : BOX_SVG}${theme !== 'natale' && theme !== 'regalo' ? `<span class="gae">${themeOf(theme).e}</span>` : ''}</div>`;
const dLong = (d) => new Date(d).toLocaleDateString(LOC, { day: 'numeric', month: 'long', year: 'numeric' });
// i link dei regali passano da regalo.html: su WhatsApp e social mostrano l'anteprima con il pacco regalo, poi aprono l'app
const giftUrl = (kind, token) => `${location.origin}${location.pathname.replace(/[^/]*$/, '')}regalo.html#/${kind}/${token}`;

// Più cose una sopra l'altra sulla mappa (pin, il mio regalo…): al tocco Ubi chiede quale aprire
const mapHits = (map) => map._ubiHits || (map._ubiHits = new Map());   // gruppo -> [{ ll, label, html, go }]
const LLc = (a, b) => (L.latLng ? L.latLng(a, b) : { lat: a, lng: b });
let giftLayerN = 0;
function pickOverlap(map, ll, self) {
  let near = [];
  try {
    const p = map.latLngToContainerPoint(ll);
    near = [...mapHits(map).values()].flat().filter((h) => h !== self && map.latLngToContainerPoint(h.ll).distanceTo(p) < 28);
  } catch { /* mappa semplificata: apro e basta */ }
  const all = self.go ? [self, ...near] : near;
  if (all.length <= 1) { if (all[0]) all[0].go(); else if (self.fallback) self.fallback(); return; }
  document.querySelectorAll('.ovpick').forEach((e) => e.remove());
  const box = document.createElement('div'); box.className = 'ovpick';
  box.innerHTML = `<div class="ovcard"><b>${T2('Qui ci sono più cose: quale apri?', 'Several things here: which one?')}</b>
    ${all.map((h, i) => `<button type="button" class="ghost ovit" data-i="${i}"><span class="ovic">${h.html}</span><span>${esc(h.label)}</span></button>`).join('')}
    <button type="button" class="ghost" data-x="1">${T2('Chiudi', 'Close')}</button></div>`;
  box.onclick = (e) => {
    const b = e.target.closest('button');
    if (e.target === box || (b && b.dataset.x)) { box.remove(); return; }
    if (b) { box.remove(); all[+b.dataset.i].go(); }
  };
  document.body.appendChild(box);
}

// Disegna alberi/pacchi su una mappa Leaflet; fall = animazione «cadono dal cielo»
function drawGiftTrees(map, trees, { fall = false, onMine = null, layer = null } = {}) {
  const g = layer || L.layerGroup().addTo(map);
  if (layer) layer.clearLayers();
  const hits = []; mapHits(map).set('gifts' + (g._ubiN || (g._ubiN = ++giftLayerN)), hits);
  trees.slice(0, 600).forEach((t, i) => {
    const size = t.mine ? 48 : 28;
    const html = `<span class="gwrap${fall ? ' gfall' : ''}" style="animation-delay:${fall ? Math.min(1.6, i * 0.035 + Math.random() * 0.3).toFixed(2) : 0}s">${giftIcon(t.theme, t.mine)}</span>`;
    const m = L.marker([t.lat, t.lng], { icon: L.divIcon({ className: '', iconSize: [size, size], iconAnchor: [size / 2, size / 2], html }),
      zIndexOffset: t.mine ? 2000 : 0, keyboard: !!t.mine, title: t.mine ? T2('Il tuo regalo', 'Your gift') : '' });
    const toast = () => huntToast(T2('Questo è il regalo di qualcun altro 🎁', "This is someone else's gift 🎁"));
    const hit = t.mine && t.gift_id ? { ll: LLc(t.lat, t.lng), label: T2('Il tuo regalo 🎁', 'Your gift 🎁'), html: giftIcon(t.theme, false), go: () => { if (onMine) onMine(t); else location.hash = `#/doni/${t.gift_id}`; } } : null;
    if (hit) hits.push(hit);
    m.on('click', () => pickOverlap(map, LLc(t.lat, t.lng), hit || { fallback: toast }));
    m.addTo(g);
  });
  return g;
}

// ---------- Il biglietto: QR scansionato (#/dono/<token>) ----------
async function viewGiftClaim(token) {
  app.innerHTML = '<div class="card center muted">Apro il tuo regalo…</div>';
  let r;
  try { r = await B.giftClaim(token); } catch (err) { app.innerHTML = `<div class="card">${errText(err)}</div>`; return; }
  if (r.status === 'ok') { history.replaceState(null, '', `#/doni/${r.gift.id}`); return viewGift(r.gift.id, { fresh: true }); }
  const M = {
    taken: T2('Questo regalo è già stato preso da un\'altra persona. Se è tuo, chiedi al negozio un nuovo biglietto.', 'This gift has already been taken by someone else. If it is yours, ask the shop for a new card.'),
    not_found: T2('Biglietto non trovato: controlla il codice.', 'Card not found: check the code.'),
  };
  app.innerHTML = `<div class="card center">${giftArt('regalo')}<h2>${T2('Ops!', 'Oops!')}</h2><p>${M[r.status] || esc(r.status)}</p><a class="btn" href="#/doni">${T2('I miei regali', 'My gifts')}</a></div>`;
}

// ---------- Il link «Regalalo» (#/regalo/<token>) ----------
async function viewGiftReceive(token, user) {
  app.innerHTML = '<div class="card center muted">…</div>';
  let p = null; try { p = await B.giftPeek(token); } catch { /* sotto */ }
  if (!p) {
    app.innerHTML = `<div class="card center">${giftArt('regalo')}<h2>${T2('Questo regalo non è più disponibile', 'This gift is no longer available')}</h2>
      <p class="muted">${T2('Il link vale una volta sola: forse è già stato accettato, annullato o è scaduto.', 'The link works only once: it may have been accepted, cancelled or expired.')}</p><a class="btn" href="#/">Ubi</a></div>`;
    return;
  }
  const from = p.from ? esc(p.from) : T2('qualcuno che ti vuole bene', 'someone who cares about you');
  app.innerHTML = `<div class="giftpage th-${esc(p.theme)}">
    ${giftArt(p.theme)}
    <h1>${T2('Hai ricevuto un regalo!', 'You received a gift!')}</h1>
    <p class="gfrom">${T2('Da', 'From')}: <b>${from}</b></p>
    ${p.prize ? `<p class="gprize">🎁 <b>${esc(p.prize)}</b></p>` : ''}
    <div class="card"><p>📍 ${T2('Ti aspetta da', 'Waiting for you at')} <b translate="no">${esc(p.business)}</b>${p.address ? `<br><span class="muted small">${esc(p.address)}</span>` : ''}</p>
      <p class="small">🗓️ ${new Date(p.opens_at) > new Date() ? `${T2('Si apre dal', 'Opens from')} <b>${dLong(p.opens_at)}</b> · ` : ''}${T2('Valido fino al', 'Valid until')} <b>${dLong(p.expires_at)}</b></p>
      ${p.has_message ? `<p class="small">💌 ${T2('Dentro c\'è anche un messaggio per te: lo leggi quando lo apri sul posto.', 'There is also a message for you inside: you can read it when you open it there.')}</p>` : ''}</div>
    ${user ? `<button class="full accent" id="acc" type="button">🎁 ${T2('Accetta il regalo', 'Accept the gift')}</button>`
      : `<a class="btn full accent" href="#/" id="acc2">🎁 ${T2('Accedi o registrati per accettarlo', 'Log in or sign up to accept it')}</a>
         <p class="muted small center">${T2('Ubi è gratis: ti serve solo per aprire il regalo quando arrivi lì.', 'Ubi is free: you only need it to open the gift when you get there.')}</p>`}
    <div id="am"></div></div>`;
  if (!user) { $('#acc2').onclick = (e) => { e.preventDefault(); viewLogin(); }; return; }
  $('#acc').onclick = async () => {
    $('#acc').disabled = true;
    try {
      const r = await B.giftAccept(token);
      if (r.status === 'ok') { history.replaceState(null, '', `#/doni/${r.gift.id}`); return viewGift(r.gift.id, { fresh: true }); }
      const M = { own: T2('È un regalo che hai creato tu: mandalo a un\'altra persona.', 'You created this gift: send it to someone else.'),
        used: T2('Questo link è già stato usato.', 'This link has already been used.'), expired: T2('Questo regalo è scaduto.', 'This gift has expired.') };
      msg($('#am'), M[r.status] || esc(r.status)); $('#acc').disabled = false;
    } catch (err) { msg($('#am'), errText(err)); $('#acc').disabled = false; }
  };
}

// ---------- I miei regali ----------
async function viewGifts() {
  app.innerHTML = `<h1>🎁 ${T2('I miei regali', 'My gifts')}</h1><div id="gl"><p class="muted center">…</p></div>
    <div class="card"><h2>${T2('Hai un biglietto?', 'Got a card?')}</h2><p class="muted small">${T2('Inquadra il QR con la fotocamera oppure scrivi qui il codice stampato.', 'Scan the QR with your camera or type the printed code here.')}</p>
      <div class="row"><input id="gcode" placeholder="ABCD-EFGH" autocapitalize="characters" autocomplete="off"><button type="button" id="gok" style="flex:0 0 auto">${T2('Apri', 'Open')}</button></div><div id="gm"></div></div>
    <p class="center"><a href="#/">${T2('Torna alla mappa', 'Back to the map')}</a></p>`;
  $('#gok').onclick = () => { const v = $('#gcode').value.trim(); if (v) location.hash = `#/dono/${encodeURIComponent(v)}`; };
  let list = [];
  try { list = await B.myGifts(); } catch (err) { msg($('#gl'), errText(err)); return; }
  const ST = { open: T2('da aprire', 'to open'), not_yet: T2('non ancora', 'not yet'), unlocked: T2('aperto: ritiralo', 'opened: collect it'),
    redeemed: T2('ritirato ✓', 'collected ✓'), expired: T2('scaduto', 'expired'), hidden: '' };
  $('#gl').innerHTML = list.length ? list.map((g) => `<a class="card item glink" href="#/doni/${esc(g.id)}">
      <div class="ico">${giftIcon(g.theme, true)}</div>
      <div><div class="t">${g.prize ? esc(g.prize) : T2('Regalo a sorpresa', 'Surprise gift')} · <span translate="no">${esc(g.business)}</span></div>
      <div class="meta">${g.gifted ? T2('🎁 in regalo (link inviato)', '🎁 being gifted (link sent)') : ST[g.state] || ''} · ${T2('fino al', 'until')} ${dLong(g.expires_at)}</div></div></a>`).join('')
    : `<div class="card center muted">${T2('Non hai ancora regali. Quando un negozio ti dà un biglietto, inquadra il QR.', "You don't have gifts yet. When a shop gives you a card, scan its QR.")}</div>`;
}

// Tracce per scrivere il pensiero
const GIFT_STARTERS = () => ({
  it: ['Ti regalo questo perché…', 'Mi ricordo quella volta che…', 'Quando lo apri, pensa a…'],
  en: ['I am giving you this because…', 'I remember that time when…', 'When you open it, think about…'],
  es: ['Te regalo esto porque…', 'Me acuerdo de aquella vez que…', 'Cuando lo abras, piensa en…'],
  de: ['Ich schenke dir das, weil …', 'Ich erinnere mich an das eine Mal, als …', 'Wenn du es öffnest, denk daran, dass …'],
  fr: ['Je t\'offre ça parce que…', 'Je me souviens de la fois où…', 'Quand tu l\'ouvres, pense à…'],
})[LANG];
const GIFT_IDEAS = () => ({
  it: {
    natale: ['Un piccolo regalo per un grande anno insieme. Quando lo apri, brinda anche per me 🎄', 'Buon Natale! Questo è per ricordarti quanto sei speciale ✨'],
    piante: ['Questa pianta cresce con te: ogni volta che la annaffi, pensa a me 🌱', 'Un fiore per dirti grazie, che a voce non riesco mai', 'Per la tua nuova casa: che porti radici e tanta luce 🏡', 'Ti regalo una pianta perché i fiori appassiscono, noi no'],
    amici: ['Questa birra ti aspetta. Scusa se non ci vediamo abbastanza: la prossima la offri tu 🍺', 'Il primo caffè di oggi lo bevi pensando a me ☕'],
    amore: ['Per te, semplicemente perché ti amo ❤️', 'Aprilo pensando a noi 💝'],
    grazie: ['Per tutte le volte che ci sei stato. Grazie, davvero.', 'Per la mamma, che fa fiorire tutto quello che tocca 💐'],
  },
  en: {
    natale: ['A small gift for a great year together. When you open it, raise a glass for me too 🎄', 'Merry Christmas! This is to remind you how special you are ✨'],
    piante: ['This plant grows with you: every time you water it, think of me 🌱', 'A flower to say thank you, since I never manage to say it out loud', 'For your new home: may it bring roots and lots of light 🏡'],
    amici: ['This beer is waiting for you. Sorry we don’t see each other enough: next round is on you 🍺', 'The first coffee of the day is on me ☕'],
    amore: ['For you, simply because I love you ❤️', 'Open it thinking of us 💝'],
    grazie: ['For all the times you were there. Thank you, really.'],
  },
  es: {
    natale: ['Un pequeño regalo para un gran año juntos. Cuando lo abras, brinda también por mí 🎄', '¡Feliz Navidad! Esto es para recordarte lo especial que eres ✨'],
    piante: ['Esta planta crece contigo: cada vez que la riegues, piensa en mí 🌱', 'Una flor para darte las gracias, porque en persona nunca me sale', 'Para tu nueva casa: que traiga raíces y mucha luz 🏡', 'Te regalo una planta porque las flores se marchitan, nosotros no'],
    amici: ['Esta cerveza te está esperando. Perdona que no nos veamos lo suficiente: la próxima la invitas tú 🍺', 'El primer café de hoy te lo tomas pensando en mí ☕'],
    amore: ['Para ti, simplemente porque te quiero ❤️', 'Ábrelo pensando en nosotros 💝'],
    grazie: ['Por todas las veces que has estado ahí. Gracias, de verdad.', 'Para mamá, que hace florecer todo lo que toca 💐'],
  },
  de: {
    natale: ['Ein kleines Geschenk für ein großartiges gemeinsames Jahr. Wenn du es öffnest, stoß auch für mich an 🎄', 'Frohe Weihnachten! Das soll dich daran erinnern, wie besonders du bist ✨'],
    piante: ['Diese Pflanze wächst mit dir: Jedes Mal, wenn du sie gießt, denk an mich 🌱', 'Eine Blume, um Danke zu sagen, weil ich es mündlich nie schaffe', 'Für dein neues Zuhause: Möge es Wurzeln und viel Licht bringen 🏡', 'Ich schenke dir eine Pflanze, weil Blumen verwelken, wir nicht'],
    amici: ['Dieses Bier wartet auf dich. Tut mir leid, dass wir uns zu selten sehen: Die nächste Runde gibst du aus 🍺', 'Den ersten Kaffee heute trinkst du mit einem Gedanken an mich ☕'],
    amore: ['Für dich, einfach weil ich dich liebe ❤️', 'Öffne es und denk an uns 💝'],
    grazie: ['Für all die Male, in denen du für mich da warst. Danke, wirklich.', 'Für Mama, bei der alles erblüht, was sie berührt 💐'],
  },
  fr: {
    natale: ['Un petit cadeau pour une belle année ensemble. Quand tu l\'ouvres, trinque aussi pour moi 🎄', 'Joyeux Noël ! C\'est pour te rappeler à quel point tu es spécial(e) ✨'],
    piante: ['Cette plante grandit avec toi : chaque fois que tu l\'arroses, pense à moi 🌱', 'Une fleur pour te dire merci, parce que de vive voix je n\'y arrive jamais', 'Pour ta nouvelle maison : qu\'elle apporte des racines et beaucoup de lumière 🏡', 'Je t\'offre une plante parce que les fleurs se fanent, pas nous'],
    amici: ['Cette bière t\'attend. Excuse-moi si on ne se voit pas assez : la prochaine, c\'est toi qui l\'offres 🍺', 'Le premier café d\'aujourd\'hui, tu le bois en pensant à moi ☕'],
    amore: ['Pour toi, simplement parce que je t\'aime ❤️', 'Ouvre-le en pensant à nous 💝'],
    grazie: ['Pour toutes les fois où tu as été là. Merci, vraiment.', 'Pour maman, qui fait fleurir tout ce qu\'elle touche 💐'],
  },
})[LANG];

// ---------- La pagina del mio regalo ----------
async function viewGift(id, { fresh = false } = {}) {
  let g;
  try { g = await B.giftGet(id); } catch (err) { app.innerHTML = `<div class="card">${errText(err)}</div>`; return; }
  if (!g) { app.innerHTML = `<div class="card center"><h2>${T2('Regalo non trovato', 'Gift not found')}</h2><p class="muted">${T2('Forse l\'hai regalato a qualcun altro.', 'Maybe you gave it to someone else.')}</p><a class="btn" href="#/doni">${T2('I miei regali', 'My gifts')}</a></div>`; return; }
  const th = themeOf(g.theme), from = g.from != null ? (g.from ? esc(g.from) : T2('qualcuno che ti vuole bene', 'someone who cares about you')) : '';
  const open = g.state === 'open', notYet = g.state === 'not_yet';
  const intro = g.intro ? esc(g.intro) : T2('Vieni a sbloccare il tuo regalo', 'Come and unlock your gift');
  const head = `${giftArt(g.theme)}
    ${g.state === 'unlocked' || g.state === 'redeemed' ? '' : `<h1>${intro}</h1>`}
    <p class="gwhere">📍 <b translate="no">${esc(g.business)}</b>${g.address ? ` · ${esc(g.address)}` : ''}</p>
    ${from && g.state !== 'unlocked' && g.state !== 'redeemed' ? `<p class="gfrom">💌 ${T2('Un regalo da', 'A gift from')} <b>${from}</b>${g.has_message ? T2(': dentro c\'è un messaggio per te', ': there is a message for you inside') : ''}</p>` : ''}`;
  let body = '';
  if (g.state === 'unlocked' || g.state === 'redeemed') {
    body = `<h1>🎉 ${T2('Hai trovato', 'You found')}: <span class="gprizebig">${esc(g.prize || '')}</span></h1>
      ${g.prize_image ? `<img class="gimg" src="${esc(g.prize_image)}" alt="">` : ''}
      ${g.prize_meaning ? `<p class="gmeaning">🌿 ${esc(g.prize_meaning)}</p>` : ''}
      ${g.message ? `<div class="card gmsg"><p>${esc(g.message).replace(/\n/g, '<br>')}</p><p class="gsign">— ${from || T2('qualcuno che ti vuole bene', 'someone who cares about you')}</p></div>` : ''}
      ${g.state === 'redeemed' ? `<div class="msg ok">✓ ${T2('Ritirato il', 'Collected on')} ${dLong(g.redeemed_at)}</div>`
        : `<div class="card center gcodebox"><p class="small">${T2('Mostra questo codice in cassa', 'Show this code at the till')}</p><div class="gcode">${esc(g.redeem_code || '')}</div>
          <p class="small muted">${T2('Ritiralo entro il', 'Collect it by')} <b>${dLong(g.expires_at)}</b></p></div>`}`;
  } else if (g.state === 'expired') {
    body = `<div class="msg warn">⏰ ${T2('Questo regalo è scaduto il', 'This gift expired on')} ${dLong(g.expires_at)}.</div>`;
  } else if (g.state === 'hidden') {
    body = `<div class="msg info">${T2('Questo regalo non è più disponibile.', 'This gift is no longer available.')}</div>`;
  } else {
    body = `${g.prize ? `<p class="gprize">🎁 <b>${esc(g.prize)}</b></p>` : `<p class="gprize">🎁 ${T2('Cosa c\'è dentro? Lo scopri solo lì.', "What's inside? You'll only find out there.")}</p>`}
      <p class="gdates">🗓️ ${notYet ? `${T2('Si apre dal', 'Opens from')} <b>${dLong(g.opens_at)}</b> · ` : ''}${T2('fino al', 'until')} <b>${dLong(g.expires_at)}</b></p>
      <div id="gmap" class="map" style="height:260px"></div>
      <p class="center" id="gdist"></p>
      ${g.gifted ? '' : `<button class="full accent" id="gunlock" type="button" ${notYet ? 'disabled' : ''}>🔓 ${notYet ? T2('Si apre dal', 'Opens from') + ' ' + dLong(g.opens_at) : T2('Sblocca qui', 'Unlock here')}</button>`}
      <div id="gum"></div>
      <div class="card" id="gsend"></div>`;
  }
  app.innerHTML = `<div class="giftpage th-${esc(g.theme)}" style="--gc:${th.c}">${head}${body}
    <p class="center small" style="margin-top:16px"><a href="#/doni">${T2('I miei regali', 'My gifts')}</a> · <a href="#/">${T2('Mappa', 'Map')}</a></p></div>`;
  if (fresh && (open || notYet)) huntToast(T2('🎁 Il regalo è tuo!', '🎁 The gift is yours!'));
  if (!(open || notYet)) return;
  let lastPos = null;
  giftSendPanel(g);
  // mappa dell'area: cadono gli alberi, il mio si illumina
  waitLeaflet().then(async () => {
    const el = $('#gmap'); if (!el) return;
    const map = makeMap(el, g.area_lat, g.area_lng, 17); if (!map) return;
    L.circle([g.area_lat, g.area_lng], { radius: g.radius_m, color: th.c, weight: 2, fillOpacity: 0.06, dashArray: '6 6' }).addTo(map);
    const d = 0.004;
    let trees = [];
    try { trees = await B.giftTrees({ s: g.area_lat - d, w: g.area_lng - d * 1.4, n: g.area_lat + d, e: g.area_lng + d * 1.4 }); } catch { /* solo il mio */ }
    if (!trees.some((t) => t.gift_id === g.id)) trees.push({ lat: g.lat, lng: g.lng, theme: g.theme, mine: true, gift_id: g.id });
    trees.sort((a, b) => a.mine - b.mine);   // il mio cade per ultimo
    drawGiftTrees(map, trees, { fall: true, onMine: () => $('#gunlock') && $('#gunlock').scrollIntoView({ behavior: 'smooth', block: 'center' }) });
    let meM = null;
    const upd = (p) => {
      if (!document.body.contains(el)) { stopWatch(); return; }
      lastPos = { ...p, at: Date.now() };
      if (!meM) meM = L.circleMarker([p.lat, p.lng], { radius: 7, color: '#1f3a5f', fillOpacity: 0.9 }).addTo(map); else meM.setLatLng([p.lat, p.lng]);
      const dm = distanceM(p.lat, p.lng, g.area_lat, g.area_lng);
      $('#gdist').innerHTML = dm <= g.radius_m ? `<b class="ok">✓ ${T2('Sei nell\'area: puoi sbloccare!', "You're in the area: you can unlock!")}</b>`
        : `📍 ${T2('Ti mancano', 'You are')} <b>${fmtDist(dm - g.radius_m)}</b>${LANG === 'en' ? ' away' : ''}`;
    };
    if (navigator.geolocation) { stopWatch(); watchId = navigator.geolocation.watchPosition((p) => upd({ lat: p.coords.latitude, lng: p.coords.longitude }), () => {}, { enableHighAccuracy: true, maximumAge: 5000, timeout: 30000 }); }
  });
  const ub = $('#gunlock');
  if (ub) ub.onclick = async () => {
    ub.disabled = true; msg($('#gum'), T2('Controllo dove sei…', 'Checking where you are…'), 'info');
    let pos = lastPos && Date.now() - lastPos.at < 15000 ? lastPos : null;   // posizione appena letta dalla mappa: niente attesa
    if (!pos) { try { pos = await getPos(); } catch (err) { msg($('#gum'), errText(err)); ub.disabled = false; return; } }
    try {
      const r = await B.giftUnlock(g.id, pos);
      if (r.status === 'ok') {
        stopWatch();
        huntOverlay({ kind: 'ok', icon: '🎁', title: T2('Regalo sbloccato!', 'Gift unlocked!'), sub: g.has_message ? T2('Dentro c\'è anche un messaggio per te 💌', 'There is a message for you inside 💌') : '',
          button: T2('🎉 Guarda cosa hai trovato', '🎉 See what you found'), onClose: () => { const c = $('.gcodebox'); if (c) c.classList.add('flash'); } });
        return viewGift(g.id);
      }
      const M = { too_far: T2(`📍 Ti mancano ${fmtDist(Math.max(1, (r.distance_m || 0) - (r.radius_m || 0)))}: entra nell'area del negozio.`, `📍 ${fmtDist(Math.max(1, (r.distance_m || 0) - (r.radius_m || 0)))} to go: get into the shop's area.`),
        not_yet: T2('Non è ancora il giorno giusto: si apre dal', 'Not the right day yet: it opens from') + ' ' + dLong(g.opens_at) + '.',
        expired: T2('Questo regalo è scaduto.', 'This gift has expired.'), gifting: T2('Hai creato un link per regalarlo: annullalo qui sotto se vuoi aprirlo tu.', 'You created a link to give it away: cancel it below if you want to open it yourself.'),
        no_position: T2('Posizione non disponibile.', 'Location not available.') };
      msg($('#gum'), M[r.status] || esc(r.status), r.status === 'too_far' ? 'warn' : 'err');
    } catch (err) { msg($('#gum'), errText(err)); }
    ub.disabled = false;
  };
}

// «Regalalo a chi vuoi tu»: pensiero guidato + link da mandare (vale una volta)
function giftSendPanel(g) {
  const box = $('#gsend'); if (!box) return;
  const draw = () => {
    box.innerHTML = g.gifted
      ? `<h2>🎁 ${T2('Link del regalo inviato', 'Gift link sent')}</h2><p class="small">${T2('Quando la persona lo accetta, il regalo passa a lei e sparisce da qui. Il link vale una volta sola.', 'When the person accepts it, the gift moves to them and disappears from here. The link works only once.')}</p>
         <div class="row"><button class="ghost" type="button" id="gnew">${T2('Crea un nuovo link', 'Create a new link')}</button><button class="danger" type="button" id="gcancel">${T2('Annulla: lo tengo io', 'Cancel: I keep it')}</button></div><div id="gsm"></div>`
      : `<button class="full giftbtn" type="button" id="gopen">🎁 ${T2('Regalalo a chi vuoi tu', 'Give it to someone you love')}</button>
         <p class="muted small center" style="margin:6px 0 0">${T2('Un\'amica, tuo figlio, la nonna: il regalo passa a loro, con un tuo pensiero.', 'A friend, your child, your grandma: the gift goes to them, with a note from you.')}</p>`;
    if ($('#gopen')) $('#gopen').onclick = compose;
    if ($('#gnew')) $('#gnew').onclick = compose;
    if ($('#gcancel')) $('#gcancel').onclick = async () => { try { await B.giftSendCancel(g.id); g.gifted = false; draw(); viewGift(g.id); } catch (err) { msg($('#gsm'), errText(err)); } };
  };
  const compose = async () => {
    const ideas = GIFT_IDEAS();
    const groups = [...(g.theme === 'natale' ? ['natale'] : []), 'piante', 'amici', 'amore', 'grazie'];
    const prof = await B.profile().catch(() => null);
    const ph = (ideas[groups[0]] || [])[0] || '';
    box.innerHTML = `<h2>✍️ ${T2('Scrivi un pensiero per chi lo riceverà', 'Write a note for whoever receives it')}</h2>
      <p class="muted small">${T2('Lo leggerà solo quando aprirà il regalo, sul posto.', 'They will read it only when they open the gift, on the spot.')}</p>
      <div class="chips" id="gst">${GIFT_STARTERS().map((x) => `<button type="button" class="chip" data-s="${esc(x)}">${esc(x)}</button>`).join('')}</div>
      <textarea id="gtxt" rows="5" maxlength="500" placeholder="${esc(ph)}"></textarea>
      <p class="muted small"><span id="gtn">0</span>/500</p>
      <details class="gideas"><summary>💡 ${T2('Non sai cosa scrivere? Prendi un\'idea', "Don't know what to write? Take an idea")}</summary>
        ${groups.map((k) => `<p class="small gk">${{ natale: T2('Natale', 'Christmas'), piante: T2('Piante e fiori', 'Plants and flowers'), amici: T2('Amici', 'Friends'), amore: T2('Amore', 'Love'), grazie: T2('Grazie', 'Thank you') }[k]}</p>
          ${(ideas[k] || []).map((x) => `<button type="button" class="gidea" data-i="${esc(x)}">${esc(x)}</button>`).join('')}`).join('')}</details>
      <label for="gfrom">${T2('Firma', 'Signature')}</label><input id="gfrom" maxlength="60" value="${esc(prof?.display_name || '')}">
      <label class="inline"><input type="checkbox" id="ganon"> ${T2('Resta anonimo: «da qualcuno che ti vuole bene»', 'Stay anonymous: «from someone who cares about you»')}</label>
      <button class="full giftbtn" type="button" id="gmake">🎁 ${T2('Crea il link del regalo', 'Create the gift link')}</button><div id="gsm"></div>`;
    const ta = $('#gtxt');
    ta.oninput = () => { $('#gtn').textContent = ta.value.length; };
    $('#gst').onclick = (e) => { const b = e.target.closest('[data-s]'); if (!b) return; const s0 = b.dataset.s.replace(/…$/, ' ');
      ta.value = ta.value ? `${ta.value.trim()}\n${s0}` : s0; ta.focus(); ta.setSelectionRange(ta.value.length, ta.value.length); ta.oninput(); };
    box.querySelectorAll('.gidea').forEach((b) => { b.onclick = () => { ta.value = b.dataset.i; ta.oninput(); ta.scrollIntoView({ behavior: 'smooth', block: 'center' }); }; });
    $('#ganon').onchange = () => { $('#gfrom').disabled = $('#ganon').checked; };
    $('#gmake').onclick = async () => {
      const b = $('#gmake'); b.disabled = true;
      try {
        const r = await B.giftSend(g.id, ta.value, $('#ganon').checked ? '' : $('#gfrom').value);
        if (r.status !== 'ok') { msg($('#gsm'), esc(r.status)); b.disabled = false; return; }
        g.gifted = true;
        const url = giftUrl('regalo', r.token);
        const text = T2(`🎁 Ti ho fatto un regalo${g.prize ? `: «${g.prize}»` : ' a sorpresa'} da ${g.business}!${ta.value.trim() ? ' Dentro c\'è anche un mio messaggio 💌' : ''}\nTocca il link, accettalo e vai a ritirarlo nel negozio entro il ${dLong(g.expires_at)}.\n👉`, `🎁 I got you a gift at ${g.business}! Tap the link, accept it and collect it by ${dLong(g.expires_at)}.\n👉`);
        box.innerHTML = `<h2>🎁 ${T2('Ecco il link del regalo', 'Here is the gift link')}</h2>
          <p class="small">${T2('Mandalo alla persona a cui vuoi regalarlo. Vale una volta sola: quando lo accetta, il regalo passa a lei.', 'Send it to the person you want to give it to. It works only once: when they accept it, the gift moves to them.')}</p>
          <p class="linkbox">${esc(url)}</p>
          <div class="row"><a class="btn" style="background:#25d366" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}">WhatsApp</a>
          <button type="button" id="gshare">${T2('Condividi…', 'Share…')}</button><button type="button" class="ghost" id="gcopy">${T2('Copia', 'Copy')}</button></div>
          <div id="gsm"></div><p class="small center"><a href="#" id="gback">${T2('Ci ho ripensato: annulla', 'Changed my mind: cancel')}</a></p>`;
        $('#gcopy').onclick = async () => { try { await navigator.clipboard.writeText(`${text} ${url}`); $('#gcopy').textContent = T2('Copiato ✓', 'Copied ✓'); } catch { /* copia a mano */ } };
        $('#gshare').onclick = async () => { try { if (navigator.share) await navigator.share({ text: `${text} ${url}` }); else $('#gcopy').click(); } catch { /* annullato */ } };
        $('#gback').onclick = async (e) => { e.preventDefault(); await B.giftSendCancel(g.id); g.gifted = false; viewGift(g.id); };
        const u = $('#gunlock'); if (u) u.remove();
      } catch (err) { msg($('#gsm'), errText(err)); b.disabled = false; }
    };
  };
  draw();
}

// ======================= PAGINA «PER LE ATTIVITÀ» (#/business) =======================
// Presentazioni da scaricare e stampare (file in /pdf). Quelle senza file non compaiono finché non sono pronte.
const PDFS = [
  { k: 'tutto', t: 'Ubi · Presentazione completa (tutti i servizi, banner e vetrina)', f: 'pdf/Ubi-presentazione-completa.pdf' },
  { k: 'attivita', t: 'Ubi per le attività (servizi per i negozi)', f: 'pdf/Ubi-per-le-attivita.pdf' },
  { k: 'campagne', t: 'Campagne regalo (garden e negozi)', f: 'pdf/Ubi-campagne-regalo.pdf' },
  { k: 'consumazione', t: 'Regala una consumazione (bar e pub)', f: 'pdf/Ubi-regala-una-consumazione.pdf' },
  { k: 'caccia', t: 'Caccia al tesoro', f: 'pdf/Ubi-caccia-al-tesoro.pdf' },
  { k: 'scuola', t: 'Scuola · caccia al tesoro culturale (guida, istruzioni e cartoncini da stampare)', f: 'pdf/Ubi-scuola-caccia-al-tesoro.pdf' },
  { k: 'capsula', t: 'Capsula del tempo', f: 'pdf/Ubi-capsula-del-tempo.pdf' },
  { k: 'banner', t: 'Banner pubblicitario', f: 'pdf/Ubi-banner-pubblicitario.pdf' },
  { k: 'profilo', t: 'Ubi · Company profile (presentazione aziendale, 32 pagine)', f: 'pdf/Ubi-Company-Profile.pdf' },
  { k: 'kit', t: 'Ubi · Kit stampa (presentazione, team, locandina, volantino, cartello vetrina, cartoncini QR, biglietti da visita)', f: 'pdf/Ubi-Kit-stampa-completo.pdf' },
];
// Contatti per le attività (numero di lavoro di Andrea, pubblico per sua scelta)
const BIZ_PHONE = '351 666 1495', BIZ_WA = 'https://wa.me/393516661495';
const bizContacts = (topic = 'Ubi per la mia attività') => `<div class="bizcontacts">
  <a class="btn full" style="background:#25d366;color:#fff" href="${BIZ_WA}?text=${encodeURIComponent(`Ciao Andrea, vorrei informazioni su ${topic}.`)}" target="_blank" rel="noopener">💬 Scrivici su WhatsApp</a>
  <div class="row"><a class="btn ghost" href="tel:+39${BIZ_PHONE.replace(/ /g, '')}">📞 ${BIZ_PHONE}</a><a class="btn ghost" href="mailto:info@ubipin.it?subject=${encodeURIComponent(topic)}">✉️ Email</a></div></div>`;
const PDF_ICON = '<svg class="pdfi" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 2h9l5 5v15H6z" fill="#e53935"/><path d="M15 2v5h5" fill="#ffcdd2"/><text x="13" y="18" text-anchor="middle" font-size="6.5" font-weight="900" fill="#fff" font-family="sans-serif">PDF</text></svg>';
// Video tutorial (cartella /video): un pulsante «▶️ Guarda come funziona» per servizio
const ADMIN_LINKS = `<div class="card adminbox"><b>🛠️ Area amministratore</b> <span class="muted small">(la vedi solo tu)</span>
  <div style="margin-top:8px"><a class="btn ghost full" href="#/sciame">🐝 Sciame · lo stesso pin su molti luoghi</a></div>
  <div class="admtabs" style="margin-top:8px"><a class="btn ghost" href="#/admin/guida">📘 Guida</a><a class="btn ghost" href="#/admin/negozi">🏪 Negozi</a><a class="btn ghost" href="#/admin/nfc">🏷️ NFC</a><a class="btn ghost" href="#/admin/arte">🎨 Arte</a><a class="btn ghost" href="#/admin/sport">🏋️ Sport</a><a class="btn ghost" href="#/admin/creator">⭐ Creator</a><a class="btn ghost" href="#/admin/fonti">🔗 Fonti</a><a class="btn ghost" href="#/admin/banner">📣 Banner</a><a class="btn ghost" href="#/admin/iscritti">👥 Iscritti</a><a class="btn ghost" href="#/admin/pin">📊 Pin</a><a class="btn ghost" href="#/admin/curiosita">🗺️ Curiosità</a><a class="btn ghost" href="#/admin/segnalazioni">🚩 Segnalazioni</a></div></div>`;
const VIDEOS = {
  pin: { f: 'video/Ubi-tutorial-come-si-apre-un-pin.mp4', s: 20 },
  campagne: { f: 'video/Ubi-tutorial-campagne-regalo.mp4', s: 42 },
  consumazione: { f: 'video/Ubi-tutorial-regala-una-consumazione.mp4', s: 36 },
  caccia: { f: 'video/Ubi-tutorial-caccia-al-tesoro-v2.mp4', s: 39 },
  nfc: { f: 'video/Ubi-tutorial-nfc.mp4', s: 15 },
  icona: { f: 'video/Ubi-tutorial-icona-del-pin.mp4', s: 16, n: "Scegli l'icona del pin" },
  pinnegozi: { f: 'video/Ubi-tutorial-pin-dei-negozi.mp4', s: 22, n: 'I pin dei negozi' },
  a_clienti: { f: 'video/Ubi-admin-pin-negozio-clienti.mp4', s: 17, n: 'Pin del negozio e clienti' },
  capsula: { f: 'video/Ubi-tutorial-capsula-del-tempo.mp4', s: 31 },
  museo: { f: 'video/Ubi-tutorial-museo.mp4', s: 31, n: 'Ubi pin in un museo' },
  fiera: { f: 'video/Ubi-tutorial-fiera.mp4', s: 37, n: 'Ubi alla fiera: ente e espositori' },
  lascia: { f: 'video/Ubi-tutorial-lascia.mp4', s: 21 },
  condividi: { f: 'video/Ubi-tutorial-condividi.mp4', s: 18 },
  gestisci: { f: 'video/Ubi-tutorial-gestisci.mp4', s: 18 },
  rispondi: { f: 'video/Ubi-tutorial-rispondi.mp4', s: 19 },
  gruppi: { f: 'video/Ubi-tutorial-gruppi.mp4', s: 21 },
  whatsapp: { f: 'video/Ubi-tutorial-whatsapp.mp4', s: 16 },
  a_negozio: { f: 'video/Ubi-admin-negozio-v3.mp4', s: 25 },
  cassa: { f: 'video/Ubi-tutorial-cassa-negozio.mp4', s: 25, n: 'Come si usa la Cassa' },
  a_campagna: { f: 'video/Ubi-admin-campagna.mp4', s: 19 },
  a_banner: { f: 'video/Ubi-admin-banner-v2.mp4', s: 22 },
  a_nfc: { f: 'video/Ubi-admin-nfc.mp4', s: 21 },
  a_caccia: { f: 'video/Ubi-admin-caccia-v2.mp4', s: 20 },
  social: { f: 'video/Ubi-tutorial-social-in-un-pin.mp4', s: 26 },
  trainer: { f: 'video/Ubi-tutorial-trainer.mp4', s: 53, n: 'Trainer: crea il tuo percorso' },
  scuola: { f: 'video/Ubi-tutorial-scuola.mp4', s: 45, n: 'Scuola: crea la caccia al tesoro' },
  creatorsciame: { f: 'video/Ubi-tutorial-creator-sciame.mp4', fe: 'video/Ubi-tutorial-creator-sciame-EN.mp4', s: 42, n: 'Creator e Sciame' },
  dating: { f: 'video/Ubi-tutorial-dating-entra.mp4', s: 30, n: 'Entra e lascia un biglietto' },
  dating2: { f: 'video/Ubi-tutorial-dating-conoscersi.mp4', s: 33, n: 'Rispondi e conoscetevi' },
  radio: { f: 'video/Ubi-tutorial-radioamatori.mp4', s: 21, n: 'Firma la cima con Ubi' },
  sosmontagna: { f: 'video/Ubi-tutorial-sos-montagna.mp4', s: 31, n: 'S.O.S. Montagna · emergenza LoRa' },
  wedding: { f: 'video/Ubi-tutorial-wedding.mp4', s: 23, n: 'Pin matrimonio per gli ospiti' },
  montagna: { f: 'video/Ubi-tutorial-montagna.mp4', s: 16, n: 'La sezione Montagna' },
  eventi: { f: 'video/Ubi-tutorial-eventi.mp4', s: 20, n: 'La sezione Eventi' },
};
const videoBtn = (k, short = false) => { const v = VIDEOS[k]; return v ? `<a class="btn full vidbtn" href="${LANG === 'en' && v.fe ? v.fe : v.f}" target="_blank" rel="noopener">▶️ ${short ? 'Video' : v.n ? 'Video: ' + v.n : 'Guarda come funziona'} <span class="small">(${v.s} s)</span></a>` : ''; };
const pdfShort = (k) => { const x = PDFS.find((y) => y.k === k); return x && x.f ? `<a class="btn ghost full pdfbtn" href="${x.f}" target="_blank" rel="noopener" download>${PDF_ICON}<span>Scarica PDF</span></a>` : ''; };
const pdfBtn = (k) => { const x = PDFS.find((y) => y.k === k); return x && x.f ? `<a class="btn ghost full pdfbtn" href="${x.f}" target="_blank" rel="noopener" download>${PDF_ICON}<span>Scarica il PDF: ${esc(x.t)}</span></a>` : ''; };
const PARTNER_CATS = {
  garden: { e: '🌿', n: 'Garden' }, fiorista: { e: '💐', n: 'Fiorista' }, bar: { e: '☕', n: 'Bar' }, pub: { e: '🍺', n: 'Pub' },
  ristorante: { e: '🍽️', n: 'Ristorante' }, pasticceria: { e: '🧁', n: 'Pasticceria' }, negozio: { e: '🛍️', n: 'Negozio' }, altro: { e: '⭐', n: 'Attività' },
};
// ======================= CONTATTI E STAMPA (#/contatti) =======================
// Pagina pubblica per giornalisti e partner: contatti diretti e documenti da scaricare.
function viewContatti() {
  const doc = (f, t, d) => `<a class="btn ghost full pdfbtn" href="pdf/${f}" target="_blank" rel="noopener" download>${PDF_ICON}<span><b>${t}</b><br><span class="muted small">${d}</span></span></a>`;
  app.innerHTML = `<div class="card center"><h1>${T2('Contatti e stampa', 'Contacts and press')}</h1>
    <p class="muted">${T2('Ubi è un\'app italiana, gratuita. Scrivici: rispondiamo noi, di persona.', 'Ubi is a free Italian app. Write to us: we answer in person.')}</p></div>
  <div class="card"><h2>${T2('Scrivici', 'Get in touch')}</h2>
    <a class="btn full" style="background:#25d366;color:#fff" href="${BIZ_WA}?text=${encodeURIComponent(T2('Ciao Andrea, vorrei informazioni su Ubi.', 'Hi Andrea, I would like information about Ubi.'))}" target="_blank" rel="noopener">💬 WhatsApp ${BIZ_PHONE}</a>
    <div style="height:8px"></div>
    <a class="btn full ghost" href="tel:+39${BIZ_PHONE.replace(/ /g, '')}">📞 ${BIZ_PHONE}</a>
    <div style="height:8px"></div>
    <a class="btn full ghost" href="mailto:info@ubipin.it">✉️ info@ubipin.it<br><span class="muted small">${T2('Informazioni', 'Information')}</span></a>
    <div style="height:8px"></div>
    <a class="btn full ghost" href="mailto:segreteria@ubipin.it">✉️ segreteria@ubipin.it<br><span class="muted small">${T2('Scuole, stampa, partner', 'Schools, press, partners')}</span></a>
    <div style="height:8px"></div>
    <a class="btn full ghost" href="https://ubipin.it">🌐 ubipin.it</a></div>
  <div class="card"><h2>📰 ${T2('Per la stampa', 'For the press')}</h2>
    <p class="muted small">${T2('Documenti da scaricare, pronti da stampare o da inoltrare.', 'Documents to download, ready to print or forward.')}</p>
    <div class="pdfs">
    ${doc('Ubi-Kit-stampa-completo.pdf', T2('Kit stampa completo', 'Complete press kit'), T2('Tutto in un solo PDF (9 pagine)', 'Everything in one PDF (9 pages)'))}
    ${doc('Ubi-Company-Profile.pdf', 'Company profile', T2('Presentazione aziendale, 32 pagine', 'Company presentation, 32 pages'))}
    ${doc('Ubi-Presentazione.pdf', T2('Presentazione di Ubi', 'Ubi presentation'), T2('Cos\'è e come funziona, 1 pagina', 'What it is and how it works, 1 page'))}
    ${doc('Ubi-Team.pdf', T2('Il team', 'The team'), T2('Chi c\'è dietro Ubi', 'Who is behind Ubi'))}
    ${doc('Ubi-Locandina-generale.pdf', T2('Locandina A4', 'A4 poster'), T2('Con QR code', 'With QR code'))}
    ${doc('Ubi-Volantino-A5.pdf', T2('Volantino A5', 'A5 flyer'), T2('Fronte e retro', 'Front and back'))}
    ${doc('Ubi-Cartello-vetrina.pdf', T2('Cartello da vetrina', 'Shop window sign'), T2('«Siamo anche su Ubi»', '«We are also on Ubi»'))}
    ${doc('Ubi-Cartoncini-QR.pdf', T2('Cartoncini con QR', 'QR cards'), T2('8 per foglio', '8 per sheet'))}
    ${doc('Ubi-Biglietti-da-visita.pdf', T2('Biglietti da visita', 'Business cards'), T2('10 per foglio, con segni di taglio', '10 per sheet, with crop marks'))}
    </div></div>
  <div class="card"><h2>${T2('Chi siamo', 'Who we are')}</h2>
    <p>${T2('Ubi è stata ideata da Andrea Pernarcic, con Cristian Pernarcic e Daniele Moisei. È un progetto italiano, in crescita.', 'Ubi was created by Andrea Pernarcic, with Cristian Pernarcic and Daniele Moisei. It is a growing Italian project.')}</p></div>
  <p class="center"><a href="#/">${T2('Torna alla mappa', 'Back to the map')}</a></p>`;
}

async function viewBusiness() {
  const mail = 'mailto:info@ubipin.it?subject=Voglio%20diventare%20partner%20di%20Ubi';
  app.innerHTML = `<div class="biz" translate="no">
    <section class="bizhero">${TREE_SVG}<p class="bizk">UBI PER LE ATTIVITÀ</p>
      <h1>Porta i clienti nel tuo negozio.<br><em>Con un regalo.</em></h1>
      <p>Regali da sbloccare solo da te: il cliente torna, scopre il premio e ne parla agli amici.</p>
      <a class="btn full accent" style="background:var(--accent);color:#fff" href="${mail}">✉️ Diventa partner</a>
      <a class="btn full ghost" style="margin-top:8px" href="#/guida">📘 Guida per il tuo settore</a>
      ${pdfBtn('tutto').replace('class="btn ghost full pdfbtn"', 'class="btn full pdfbtn pdflight"')}</section>
    <h2>Come funziona</h2>
    <div class="bizsteps">
      <div><b>1</b><p><strong>Dai un biglietto</strong> con un QR ai tuoi clienti, alla cassa.</p></div>
      <div><b>2</b><p><strong>Sulla mappa</strong> cadono gli alberi: il suo si illumina e lo aspetta nel tuo negozio.</p></div>
      <div><b>3</b><p><strong>Torna da te</strong>, lo sblocca nell'area che scegli, scopre il premio e lo ritira in cassa.</p></div></div>
    <h2>Cosa puoi fare</h2>
    <div class="bizcards">
      <div class="card"><span class="bize">🎄</span><h3>Campagne regalo</h3><p>Natale, San Valentino, Festa della mamma, Pasqua: tanti regali a sorpresa, uno per cliente, con scadenza.</p>${videoBtn('campagne', true)}${pdfShort('campagne')}</div>
      <div class="card"><span class="bize">🍺</span><h3>Regala una consumazione</h3><p>Un caffè, una birra, un hamburger: il cliente paga al banco e lo regala a chi vuole, con un messaggio.</p>${videoBtn('consumazione', true)}${pdfShort('consumazione')}</div>
      <div class="card"><span class="bize">🗺️</span><h3>Caccia al tesoro</h3><p>Indovinelli e tappe nel paese, con il premio da ritirare da te.</p>${videoBtn('caccia', true)}${pdfShort('caccia')}</div>
      <div class="card"><span class="bize">⏳</span><h3>Capsula del tempo</h3><p>Messaggi e video che si aprono in una data scelta: matrimoni, scuole, sagre, anniversari.</p>${videoBtn('capsula', true)}${pdfShort('capsula')}</div>
      <div class="card"><span class="bize">📣</span><h3>Banner</h3><p>Il tuo logo nella pagina principale di Ubi, con il link al tuo sito o ai social.</p>${pdfShort('banner')}</div></div>
    <h2>Perché funziona</h2>
    <ul class="bizwhy">
      <li><b>Il cliente torna</b>: il regalo si apre solo nel tuo negozio, tra le date che scegli tu.</li>
      <li><b>Clienti nuovi</b>: chi riceve un biglietto può regalarlo a un amico, con un pensiero scritto.</li>
      <li><b>Numeri chiari</b>: dalla tua pagina Cassa vedi biglietti attivati, regalati e ritirati.</li>
      <li><b>Niente da installare</b>: Ubi funziona dal browser del telefono, per te e per i clienti.</li>
      <li><b>Lo prepariamo noi</b>: tu ci dici premi e date, noi creiamo la campagna e i biglietti da stampare.</li></ul>
    <h2>▶️ Guarda come funziona</h2>
    <div class="pdfs">${videoBtn('campagne').replace('Guarda come funziona', 'Campagne regalo')}${videoBtn('consumazione').replace('Guarda come funziona', 'Regala una consumazione')}${videoBtn('caccia').replace('Guarda come funziona', 'Caccia al tesoro')}${videoBtn('capsula').replace('Guarda come funziona', 'Capsula del tempo')}${videoBtn('pin').replace('Guarda come funziona', 'Come si apre un pin')}</div>
    <h2>📄 Presentazioni da scaricare</h2>
    <p class="muted small">Da stampare o da mandare via email e WhatsApp.</p>
    <div class="pdfs">${PDFS.filter((x) => x.f).map((x) => pdfBtn(x.k)).join('')}</div>
    <h2>⭐ I nostri partner</h2>
    <div id="partners"><p class="muted center">…</p></div>
    <div class="card center bizcta"><h2>Vuoi la tua campagna?</h2><p>Scrivici o chiamaci: nome dell'attività, paese e che tipo di regalo ti piacerebbe offrire.</p>
      ${bizContacts()}
      <p class="small muted">Guida completa: <a href="#/faq/negozi">come funziona per i negozi</a></p></div>
    <p class="center"><a href="#/">Ubi</a></p></div>`;
  let ps = [];
  try { ps = await B.publicPartners(); } catch { /* elenco non disponibile */ }
  const box = $('#partners'); if (!box) return;
  box.innerHTML = ps.length ? `<div class="partners">${ps.map((x) => { const c = PARTNER_CATS[x.category] || PARTNER_CATS.altro;
    return `<div class="card partner">${x.logo_url ? `<img src="${esc(x.logo_url)}" alt="" loading="lazy">` : `<span class="plogo">${c.e}</span>`}
      <div><h3 translate="no">${esc(x.name)}</h3><p class="small muted">${c.e} ${c.n}${x.city ? ` · ${esc(x.city)}` : ''}</p>
      ${x.blurb ? `<p class="small">${esc(x.blurb)}</p>` : ''}
      <p class="small">${x.website ? `<a href="${esc(x.website)}" target="_blank" rel="noopener">Sito</a>` : ''}${x.website && x.lat != null ? ' · ' : ''}${x.lat != null ? `<a href="https://www.google.com/maps/search/?api=1&query=${x.lat},${x.lng}" target="_blank" rel="noopener">📍 Dove si trova</a>` : ''}</p></div></div>`; }).join('')}</div>`
    : '<div class="card center"><p><b>Stiamo scegliendo i primi partner.</b></p><p class="muted">Diventa la prima attività della tua zona su Ubi.</p></div>';
}

// ======================= CASSA del negozio (#/cassa/<token>) =======================
// Tocco su un adesivo o una card NFC: si conta e si va dove ha deciso l'amministratore
async function viewNfc(code) {
  app.innerHTML = `<div class="card center" style="margin-top:30px"><div style="font-size:42px">📱</div><p>${T2('Un attimo…', 'One moment…')}</p></div>`;
  let target = null;
  try { target = await B.nfcResolve(code); } catch { /* rete o SQL mancante */ }
  if (target && /^#\//.test(target)) { location.replace(location.pathname + location.search + target); return; }
  if (target && /^https:\/\//.test(target)) { location.replace(target); return; }
  app.innerHTML = `<div class="card center" style="margin-top:30px"><div style="font-size:42px">📍</div><h2>${T2('Benvenuto su Ubi', 'Welcome to Ubi')}</h2>
    <p>${T2('Ricordi, regali e sorprese nascosti nei luoghi: si aprono solo quando ci arrivi.', 'Memories, gifts and surprises hidden in places: they open only when you get there.')}</p>
    <a class="btn full" href="#/">${T2('Scopri Ubi', 'Discover Ubi')}</a></div>`;
}
async function viewCashier(token) {
  const KEY = `ubi_cassa_${token}`;
  let pin = null; try { pin = sessionStorage.getItem(KEY); } catch { /* niente */ }
  // account collegato a questa Cassa: si entra senza PIN
  let user = null; try { user = await B.user(); } catch { /* non collegato */ }
  let linked = false;
  if (user) { try { linked = (await B.myCashiers()).some((x) => String(x.token).toUpperCase() === String(token).toUpperCase()); } catch { /* niente */ } }
  if (linked) pin = '';
  const askPin = (err = '') => {
    app.innerHTML = `<div class="card cassa"><h1>📊 ${T2('Cruscotto', 'Dashboard')}</h1><p class="muted">${T2('Scrivi il PIN per vedere i numeri e, se c\'è, la Cassa dei regali.', 'Enter the PIN to see the numbers and, if any, the gift till.')}</p>
      <input id="cpin" type="password" inputmode="numeric" autocomplete="off" maxlength="8" placeholder="PIN">
      <button class="full" id="cgo" type="button">${T2('Entra', 'Enter')}</button><div id="cm"></div>
      ${user ? '' : `<p class="muted small" style="margin-top:14px">💡 ${T2('Hai un account Ubi? <a href="#" id="clog">Accedi</a> e poi entra con il PIN: potrai collegare la Cassa al tuo account e la troverai nella tua home, senza PIN.', 'Have a Ubi account? <a href="#" id="clog">Log in</a>, then enter the PIN: you can link the till to your account.')}</p>`}</div>`;
    if (err) msg($('#cm'), esc(err));
    if ($('#clog')) $('#clog').onclick = (e) => { e.preventDefault(); setPending(location.hash); viewLogin(); };
    $('#cpin').focus();
    const go = () => { pin = $('#cpin').value.trim(); try { sessionStorage.setItem(KEY, pin); } catch { /* niente */ } load(); };
    $('#cgo').onclick = go; $('#cpin').onkeydown = (e) => { if (e.key === 'Enter') go(); };
  };
  const fail = (r) => { if (r && r.status === 'error') { try { sessionStorage.removeItem(KEY); } catch { /* niente */ } linked = false; pin = null; askPin(r.message); return true; } return false; };
  const load = async () => {
    if (!pin && !linked) return askPin();
    let info;
    try { info = await B.cashierInfo(token, pin); } catch (err) { return askPin(err.message); }
    if (fail(info)) return;
    const kd = await B.cashierKind(token, pin);   // tipo di realtà e sotto-realtà (null se l'SQL non è ancora lanciato)
    const showCassa = !kd || kd.status === 'error' || kd.kind === 'negozio' || info.items.length > 0 || info.campaigns.length > 0;
    const KL = { negozio: ['🛍️', 'Negozio', 'Shop'], museo: ['🏛️', 'Museo', 'Museum'], fiera: ['🎪', 'Fiera', 'Fair'], evento: ['🎟️', 'Evento', 'Event'], comune: ['🏙️', 'Comune', 'Town'], altro: ['📍', 'Realtà', 'Place'] };
    const kl = KL[(kd && kd.kind) || 'negozio'] || KL.altro;
    app.innerHTML = `<div class="cassa"><h1>📊 ${T2('Cruscotto', 'Dashboard')} · <span translate="no">${esc(info.business)}</span></h1>
      <p class="muted small" style="margin-top:-6px">${kl[0]} ${T2(kl[1], kl[2])}${kd && kd.is_org ? ' · ' + T2('somma delle sue sedi', 'sum of its sub-places') : ''}</p>
      ${user && !linked ? `<div class="card" id="clink" style="border:2px solid #e8743b"><h2 style="margin-top:0">🔗 ${T2('Collega il Cruscotto al tuo account', 'Link the dashboard to your account')}</h2>
        <p class="small">${T2('La prossima volta la trovi nella tua home di Ubi con il pulsante «📊 Cruscotto», senza PIN. Fallo solo se questo è il tuo account.', 'Next time you will find it in your Ubi home, without PIN. Do it only if this is your account.')}</p>
        <div class="row"><button type="button" class="accent" id="clinkok">🔗 ${T2('Collega', 'Link')}</button><button type="button" class="ghost" id="clinkno">${T2('Non ora', 'Not now')}</button></div></div>` : ''}
      <button class="full ghost" id="crep" type="button" style="margin:8px 0">📄 ${T2('Report mensile (PDF)', 'Monthly report (PDF)')}</button>
      <div id="cseries"></div>
      <div id="cshares"></div>
      <div id="csubs"></div>
      <div id="cstats"></div>
      ${showCassa ? `<h2>🧾 ${T2('Cassa', 'Till')}</h2>
      <div class="card"><h2>${T2('Controlla un regalo', 'Check a gift')}</h2>
        <p class="muted small">${T2('Scrivi il codice che il cliente ti mostra sul telefono (o quello del biglietto).', 'Type the code the customer shows on their phone (or the one on the card).')}</p>
        <div class="row"><input id="ccode" autocapitalize="characters" autocomplete="off" placeholder="ABC123"><button id="cchk" type="button" style="flex:0 0 auto">${T2('Verifica', 'Check')}</button></div>
        <div id="cres"></div></div>
      ${info.items.length ? `<div class="card"><h2>🎁 ${T2('Vendi un regalo', 'Sell a gift')}</h2>
        <p class="muted small">${T2('Il cliente paga qui, tu tocchi l\'articolo: nasce un regalo con il suo QR da mandare a chi vuole.', 'The customer pays here, you tap the item: a gift is created with a QR to send to anyone.')}</p>
        <div class="citems">${info.items.map((i) => `<button type="button" class="ghost" data-item="${esc(i.id)}">🎁 ${esc(i.name)}${i.value ? ` <span class="muted small">${esc(i.value)}</span>` : ''}</button>`).join('')}</div>
        <div id="cissue"></div></div>` : `<div class="card"><h2>🎁 ${T2('Vendi un regalo', 'Sell a gift')}</h2>
        <p class="muted small">${T2('Qui compariranno i tuoi articoli da regalare (es. ☕ Caffè, 🍺 Birra, 💐 Mazzo di fiori): il cliente paga, tu tocchi l\'articolo e nasce un regalo con il QR da mandare a chi vuole.', 'Your gift items will appear here: the customer pays, you tap the item and a gift with a QR is created.')}</p>
        <div class="msg info small">${T2('Il catalogo è ancora vuoto: chiedi a Ubi di aggiungere gli articoli.', 'The catalogue is still empty: ask Ubi to add the items.')}</div></div>`}` : ''}
      ${info.campaigns.length ? `<div class="card"><h2>📊 ${T2('Numeri', 'Numbers')}</h2>${info.campaigns.map((c) => `<p><b>${themeOf(c.theme).e} ${esc(c.title)}</b><br>
        <span class="small">${c.kind === 'omaggio' ? `${T2('Biglietti', 'Cards')}: ${c.total} · ${T2('attivati', 'activated')}: ${c.claimed} · ` : `${T2('Venduti', 'Sold')}: ${c.total} · `}${T2('regalati ad altri', 'given to others')}: ${c.gifted} · ${T2('aperti', 'opened')}: ${c.unlocked} · ${T2('ritirati', 'collected')}: <b>${c.redeemed}</b>${c.redeemed_gifted ? ` (${c.redeemed_gifted} ${T2('da chi l\'ha ricevuto in regalo', 'by gift recipients')})` : ''}</span></p>`).join('')}</div>` : ''}
      ${guideBtn({ fiera: 'fiera', museo: 'museo', evento: 'eventi' }[kd && kd.kind] || 'negozio', 'Guida per ' + ({ fiera: 'le fiere', museo: 'i musei', evento: 'gli eventi' }[kd && kd.kind] || 'negozi e locali'))}
      ${showCassa ? videoBtn('cassa') : (kd && kd.kind === 'fiera' ? videoBtn('fiera') : '')}
      <p class="center small">${linked ? `<a href="#/">← ${T2('Torna a Ubi', 'Back to Ubi')}</a> · <a href="#" id="cunlink">${T2('Scollega dal mio account', 'Unlink from my account')}</a>` : `<a href="#" id="cexit">${T2('Esci dalla cassa', 'Leave the till')}</a>`}</p></div>`;
    $('#crep').onclick = async () => { const b = $('#crep'); b.disabled = true; try { await cashierReport(token, pin, info.business); } catch (err) { alert(errText(err)); } b.disabled = false; };
    B.cashierShares(token, pin).then((r) => { const b = $('#cshares'); if (!b || !r || r.status !== 'ok') return; if (!(r.channels || []).length) return;
      b.innerHTML = `<h2>📣 ${T2('Da dove arrivano le persone', 'Where people come from')}</h2><div class="card">${shareBars(r.channels)}</div>`; }).catch(() => {});
    B.cashierSeries(token, pin).then((sr) => {
      const box = $('#cseries'); if (!box || !sr || sr.status !== 'ok') return;
      const days = sr.days || []; const any = days.some((d) => ['attivati', 'sbloccati', 'ritirati', 'pin_sblocchi', 'aperture', 'iscritti', 'nfc'].some((k) => +d[k]));
      if (!any && !(sr.campaigns || []).length) return;
      box.innerHTML = '<div id="cstrend"></div>' + ((sr.campaigns || []).length ? `<h2>🎁 ${T2('Confronto tra campagne', 'Campaign comparison')}</h2><div class="card" style="overflow-x:auto"><table class="tbl"><tr><th>${T2('Campagna', 'Campaign')}</th><th>${T2('Regali', 'Gifts')}</th><th>${T2('Sbloccati', 'Unlocked')}</th><th>${T2('Ritirati', 'Redeemed')}</th><th>${T2('Ritiro', 'Rate')}</th></tr>
        ${sr.campaigns.map((c) => `<tr><td>${esc(c.title)}</td><td>${c.totale}</td><td>${c.sbloccati}</td><td>${c.ritirati}</td><td>${c.totale ? Math.round((c.ritirati / c.totale) * 100) + '%' : '—'}</td></tr>`).join('')}</table><p class="small muted">${T2('«Ritiro» = regali ritirati in negozio su quelli emessi.', '«Rate» = gifts collected in store out of those issued.')}</p></div>` : '');
      trendChart($('#cstrend'), days, [['ritirati', 'Regali ritirati', 'Gifts collected', '#2f7d6d'], ['sbloccati', 'Regali sbloccati', 'Gifts unlocked', '#1f3a5f'], ['attivati', 'Regali attivati', 'Gifts activated', '#6b4fa0'], ['pin_sblocchi', 'Sblocchi dei pin', 'Pin unlocks', '#e8743b'], ['aperture', 'Aperture dei link', 'Link opens', '#8a6d00'], ['iscritti', 'Nuovi iscritti', 'New sign-ups', '#b4472f'], ['nfc', 'Tocchi NFC', 'NFC taps', '#4a6fa5']].filter((m) => showCassa || !['ritirati', 'sbloccati', 'attivati'].includes(m[0])));
    }).catch(() => {});
    if (kd && kd.is_org && (kd.subs || []).length) { const sb2 = $('#csubs'); if (sb2) sb2.innerHTML = `<h2>${T2('Per stand e sale', 'By stand / room')}</h2><div class="card" style="overflow-x:auto"><table class="tbl"><tr><th></th><th>${T2('Sblocchi', 'Unlocks')}</th><th>${T2('Aperture', 'Opens')}</th>${showCassa ? `<th>${T2('Regali', 'Gifts')}</th>` : ''}</tr>
      ${kd.subs.map((x) => `<tr><td>${esc(x.name)}</td><td>${x.sblocchi}</td><td>${x.aperture}</td>${showCassa ? `<td>${x.ritirati}</td>` : ''}</tr>`).join('')}</table><p class="small muted">${T2('Ultimi 30 giorni. Ogni stand o sala vede solo i propri numeri.', 'Last 30 days. Each stand or room only sees its own numbers.')}</p></div>`; }
    // I numeri del negozio su Ubi: pin, nuovi iscritti, «Sei già cliente?», NFC (solo totali)
    B.cashierStats(token, pin).then((st) => {
      const box = $('#cstats'); if (!box || !st || st.status === 'error') return;
      const c = st.customers || {}, tot = ['abituali', 'occasionali', 'nuovi', 'non_detto'].reduce((n, k) => n + (+c[k] || 0), 0);
      if (!(st.pins || []).length && !tot && !(st.nfc && st.nfc.total)) return;
      box.innerHTML = `<div class="card"><h2>👥 ${T2('I vostri clienti su Ubi', 'Your customers on Ubi')}</h2>
        ${tot ? `<p><b>${tot}</b> ${T2('risposte a «Sei già cliente?»', 'answers to «Already a customer?»')}:<br><span class="small">${c.abituali} ${T2('abituali', 'regular')} · ${c.occasionali} ${T2('occasionali', 'occasional')} · <b>${c.nuovi} ${T2('nuovi', 'new')}</b> · ${c.non_detto} ${T2('non detto', 'not said')}</span></p>` : ''}
        ${(st.pins || []).length ? `<p class="small" style="margin-bottom:4px"><b>📍 ${T2('I vostri pin', 'Your pins')}</b></p>${st.pins.map((x) => `<div class="row small" style="align-items:center"><span style="flex:1">${esc(x.title)}</span><span>${x.unlocks} ${T2('sblocchi', 'unlocks')} · ${x.signups} ${T2('nuovi iscritti', 'sign-ups')}</span></div>`).join('')}` : ''}
        ${st.nfc && st.nfc.total ? `<p class="small">📱 ${T2('Tocchi NFC', 'NFC taps')}: <b>${st.nfc.total}</b> (${st.nfc.last30} ${T2('negli ultimi 30 giorni', 'in the last 30 days')})</p>` : ''}
        <p class="muted small">${T2('Solo numeri: Ubi non vi passa nomi né email dei clienti.', 'Numbers only: Ubi never shares customer names or emails.')}</p></div>`;
    }).catch(() => {});
    if ($('#cexit')) $('#cexit').onclick = (e) => { e.preventDefault(); try { sessionStorage.removeItem(KEY); } catch { /* niente */ } pin = null; askPin(); };
    if ($('#cunlink')) $('#cunlink').onclick = async (e) => { e.preventDefault(); const a = e.target;
      if (a.dataset.c !== '1') { a.dataset.c = '1'; a.textContent = T2('Conferma: scollega (servirà di nuovo il PIN)', 'Confirm: unlink (PIN needed again)'); return; }
      try { await B.cashierUnlink(token); linked = false; pin = null; askPin(); } catch (err) { msg($('#cres'), errText(err)); } };
    if ($('#clinkok')) {
      $('#clinkno').onclick = () => { $('#clink').remove(); };
      $('#clinkok').onclick = async () => {
        try { const r = await B.cashierLink(token, pin); if (fail(r)) return;
          linked = true; $('#clink').innerHTML = `<div class="msg ok">✓ ${T2('Collegata! Da ora trovi il pulsante «📊 Cruscotto» nella tua home di Ubi.', 'Linked! You will find the «🧾 Till» button in your Ubi home.')} <a href="#/">${T2('Vai alla home', 'Go home')}</a></div>`;
        } catch (err) { msg($('#clink'), errText(err)); }
      };
    }
    const check = async (redeem = false) => {
      const code = $('#ccode').value.trim(); if (!code) return;
      const out = $('#cres');
      try {
        const r = await B.cashierCheck(token, pin, code, redeem);
        if (fail(r)) return;
        const prize = esc(r.prize || '');
        if (r.status === 'valid') {
          out.innerHTML = `<div class="cbig ok">✓ ${T2('Valido', 'Valid')}<br><b>${prize}</b>${r.gifted ? `<br><span class="small">🎁 ${T2('ricevuto in regalo', 'received as a gift')}</span>` : ''}</div>
            <button class="full accent" type="button" id="cred">✓ ${T2('Segna come ritirato', 'Mark as collected')}</button>`;
          $('#cred').onclick = () => { const b = $('#cred'); if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = T2('Tocca ancora per confermare', 'Tap again to confirm'); return; } check(true); };
        } else if (r.status === 'redeemed') {
          out.innerHTML = `<div class="cbig ok">✓ ${T2('Ritirato', 'Collected')}: <b>${prize}</b></div>`; buzz([60, 40, 120]); $('#ccode').value = '';
        } else if (r.status === 'already') {
          out.innerHTML = `<div class="cbig bad">⚠️ ${T2('Già ritirato il', 'Already collected on')} ${new Date(r.redeemed_at).toLocaleString(LOC)}<br><b>${prize}</b></div>`;
        } else if (r.status === 'locked') {
          out.innerHTML = `<div class="cbig warn">🔒 ${T2('Non ancora aperto', 'Not opened yet')}<br><span class="small">${T2('Il cliente deve aprirlo sul telefono stando qui nel negozio.', 'The customer has to open it on the phone while here in the shop.')}</span></div>`;
        } else if (r.status === 'expired') {
          out.innerHTML = `<div class="cbig warn">⏰ ${T2('Scaduto il', 'Expired on')} ${dLong(r.expires_at)}<br><b>${prize}</b></div>
            <button class="ghost full" type="button" id="cext">${T2('Proroga di 7 giorni', 'Extend by 7 days')}</button>`;
          $('#cext').onclick = async () => { const x = await B.cashierExtend(token, pin, code, 7); if (fail(x)) return; out.innerHTML = `<div class="cbig ok">${T2('Prorogato fino al', 'Extended until')} ${dLong(x.expires_at)}</div>`; };
        } else out.innerHTML = `<div class="cbig bad">✗ ${T2('Codice non trovato', 'Code not found')}</div>`;
      } catch (err) { msg(out, errText(err)); }
    };
    if ($('#cchk')) $('#cchk').onclick = () => check(false);
    if ($('#ccode')) $('#ccode').onkeydown = (e) => { if (e.key === 'Enter') check(false); };
    app.querySelectorAll('[data-item]').forEach((b) => {
      b.onclick = async () => {
        if (b.dataset.c !== '1') { app.querySelectorAll('[data-item]').forEach((x) => { x.dataset.c = ''; x.classList.remove('accent'); }); b.dataset.c = '1'; b.classList.add('accent'); msg($('#cissue'), T2('Tocca ancora per creare il regalo (dopo che il cliente ha pagato).', 'Tap again to create the gift (after the customer has paid).'), 'info'); return; }
        b.dataset.c = ''; b.classList.remove('accent');
        try {
          const r = await B.cashierIssue(token, pin, b.dataset.item);
          if (fail(r)) return;
          const url = giftUrl('dono', r.token);
          $('#cissue').innerHTML = `<div class="card center cqr"><p><b>🎁 ${esc(r.prize)}</b> · ${T2('valido fino al', 'valid until')} ${dLong(r.expires_at)}</p>
            ${qrSvg(url, 220)}<p class="small">${T2('Il cliente inquadra il QR con la fotocamera: il regalo diventa suo e poi può regalarlo a chi vuole.', 'The customer scans the QR with the camera: the gift becomes theirs and then they can give it to anyone.')}</p>
            <p class="small muted">${T2('Codice', 'Code')}: <b>${esc(r.code)}</b></p>
            <a class="btn" style="background:#25d366" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(T2(`🎁 Hai ricevuto un regalo: «${r.prize}» da ${info.business}!\nTocca il link, accettalo e vai a ritirarlo nel negozio entro il ${dLong(r.expires_at)}. Puoi anche regalarlo a qualcun altro.\n👉 ${url}`, `🎁 You got a gift: «${r.prize}» from ${info.business}!\nTap the link, accept it and collect it in the shop by ${dLong(r.expires_at)}.\n👉 ${url}`))}">${T2('Manda su WhatsApp', 'Send on WhatsApp')}</a></div>`;
        } catch (err) { msg($('#cissue'), errText(err)); }
      };
    });
  };
  load();
}
const qrSvg = (text, size = 200) => {
  const m = qrMatrix(text), n = m.length, q = 2;
  let d = ''; m.forEach((row, y) => row.forEach((v, x) => { if (v) d += `M${x + q} ${y + q}h1v1h-1z`; }));
  return `<svg class="qr" width="${size}" height="${size}" viewBox="0 0 ${n + 2 * q} ${n + 2 * q}" shape-rendering="crispEdges" role="img" aria-label="QR"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
};

// ======================= ADMIN: negozi, campagne, biglietti =======================
async function adminShopsTab(box) {
  let list;
  try { list = await B.adminBusinesses(); } catch (err) { box.innerHTML = `<div class="card">${errText(err)}</div>`; return; }
  try { const pd = await B.adminPartnerData(); list.forEach((b) => { b.p = pd.find((x) => x.id === b.id) || null; }); } catch { /* SQL partner non ancora lanciato */ }
  const members = B.adminCashierMembers ? await B.adminCashierMembers() : [];
  list.forEach((b) => { b.members = members.filter((m) => m.business_id === b.id); });
  const cstats = B.adminCustomerStats ? await B.adminCustomerStats() : [];
  list.forEach((b) => { b.cs = cstats.find((x) => x.business_id === b.id) || null; });
  const KINDS = [['negozio', '🛍️ Negozio'], ['museo', '🏛️ Museo'], ['fiera', '🎪 Fiera'], ['evento', '🎟️ Evento'], ['comune', '🏙️ Comune'], ['altro', '📍 Altro']];
  try { const kd = await B.adminBusinessKinds(); list.forEach((b) => { const k = kd.find((x) => x.id === b.id); b.kind = (k && k.kind) || 'negozio'; b.parent_id = (k && k.parent_id) || ''; }); } catch { /* SQL realtà non ancora lanciato */ }
  const today = new Date().toISOString().slice(0, 10);
  box.innerHTML = `<details id="ovw" class="card"><summary><b>📈 Cruscotto generale</b> <span class="muted small">(tutte le realtà, ultimi 30 giorni)</span></summary><div id="ovwb"><p class="muted small">Carico…</p></div></details>
    <p class="muted small">${T2('Ogni negozio ha la sua spunta: togliendola sparisce il pannello e la Cassa, ma non si cancella niente. «Nascondi anche i doni» li toglie pure dalla mappa dei clienti.', '')}</p>
    <button type="button" class="full" id="bnew">＋ Nuovo negozio</button><div id="bform"></div>
    ${list.map((b, i) => `<div class="card shop" data-i="${i}">
      <div class="row" style="align-items:center"><h2 style="margin:0;flex:1">${esc(b.name)}</h2>
        <span class="pill ${b.active ? 'on' : 'off'}">${b.active ? 'attivo' : 'sospeso'}</span></div>
      <p class="small muted">${esc(b.address || '')}</p>
      <div class="row" style="align-items:center"><select data-a="kind" style="flex:1">${KINDS.map((k) => `<option value="${k[0]}" ${b.kind === k[0] ? 'selected' : ''}>${k[1]}</option>`).join('')}</select>
        <select data-a="parent" style="flex:1"><option value="">Livello principale</option>${list.filter((x) => x.id !== b.id).map((x) => `<option value="${esc(x.id)}" ${b.parent_id === x.id ? 'selected' : ''}>dentro: ${esc(x.name)}</option>`).join('')}</select>
        <button type="button" class="ghost" data-a="meta" style="flex:0 0 auto">Salva</button></div>
      <p class="muted small" style="margin:2px 0 6px">Tipo di realtà e, se è uno stand o una sala, a quale organizzatore appartiene: l'organizzatore vede nel Cruscotto la somma dei suoi.</p>
      <label class="inline"><input type="checkbox" data-a="en" ${b.enabled ? 'checked' : ''}> <b>Area riservata attiva</b></label>
      <label class="inline"><input type="checkbox" data-a="hide" ${b.hide_campaigns ? 'checked' : ''}> Nascondi anche i doni dalla mappa (casi gravi)</label>
      <div class="row" style="align-items:center"><label style="flex:0 0 auto;margin:0">Attivo fino al</label><input type="date" data-a="until" value="${esc(b.active_until || '')}" min="${today}"><button type="button" class="ghost" data-a="nountil" style="flex:0 0 auto">✕</button></div>
      ${b.active_until && b.active_until < today ? '<div class="msg warn small">Scaduto: il servizio è sospeso da solo.</div>' : ''}
      <details><summary>📊 Cruscotto e Cassa ${b.has_pin ? '' : '<span class="pill off">manca il PIN</span>'}</summary>
        <p class="linkbox small">${esc(`${location.origin}${location.pathname}#/cassa/${b.cashier_token}`)}</p>
        <div class="row"><button type="button" class="ghost" data-a="copycassa">Copia link</button><input data-a="pin" inputmode="numeric" maxlength="8" placeholder="Nuovo PIN (4-8 cifre)"><button type="button" data-a="savepin" style="flex:0 0 auto">Salva PIN</button></div><div class="cmembers"><p class="small" style="margin:10px 0 4px"><b>🔗 Account collegati</b> (entrano senza PIN dalla loro home)</p>
          ${b.members.length ? b.members.map((m) => `<div class="row small" style="align-items:center"><span style="flex:1">👤 ${esc(m.name || '')}${m.email ? ` · ${esc(m.email)}` : ''}<br><span class="muted">dal ${new Date(m.since).toLocaleDateString(LOC)}</span></span><button type="button" class="ghost" data-a="munlink" data-u="${esc(m.user_id)}" style="flex:0 0 auto">✕ Scollega</button></div>`).join('')
            : '<p class="muted small">Nessuno. Quando il titolare entra con il PIN dal suo account Ubi, può collegarsi.</p>'}</div></details>
      <details data-a="pinsbox"><summary>📍 Pin del negozio e clienti</summary>
        <p class="small muted">I pin collegati mostrano il logo del negozio; chi li apre risponde a «Sei già cliente?». Qui vedi solo numeri.</p>
        ${!b.p || !b.p.category || !b.p.logo_url ? `<div class="msg warn small">⚠️ ${!b.p || !b.p.category ? 'Manca la <b>categoria</b>: i pin restano con i colori normali di Ubi.' : ''} ${!b.p || !b.p.logo_url ? 'Manca il <b>logo</b>: al suo posto compare 🌿.' : ''} Compilali nella sezione <b>⭐ Partner</b> qui sotto e tocca «Salva dati partner» (non serve spuntare «Mostra tra i partner»).</div>` : ''}
        <div class="msg info small">👥 ${b.cs ? `<b>${+b.cs.abituali + +b.cs.occasionali + +b.cs.nuovi + +b.cs.non_detto}</b> risposte · ${b.cs.abituali} clienti abituali · ${b.cs.occasionali} occasionali · <b>${b.cs.nuovi} nuovi</b> · ${b.cs.non_detto} non detto` : 'Ancora nessuna risposta.'}</div>
        <div data-a="pinlist"><p class="muted small">…</p></div>
        <div class="row"><input data-a="pinslug" placeholder="Link o codice del pin (es. ubipin.it/#/c/abc123)"><button type="button" data-a="pinlink" style="flex:0 0 auto">Collega</button></div>
      </details>
      <details><summary>🛍️ Catalogo (${b.items.length})</summary>
        ${b.items.map((it) => `<div class="citem" data-id="${esc(it.id)}"><div class="row small" style="align-items:center">${it.image_url ? `<img class="citthumb" src="${esc(it.image_url)}" alt="">` : ''}<span style="flex:1">${it.active ? '' : '🚫 '}<b>${esc(it.name)}</b> ${esc(it.value_label || '')}${it.meaning ? `<br><span class="muted">${esc(it.meaning)}</span>` : ''}</span></div>
          <div class="row small citacts"><button type="button" class="ghost" data-a="itemtoggle" data-id="${esc(it.id)}" data-on="${it.active ? 1 : 0}">${it.active ? 'Togli' : 'Rimetti'}</button><button type="button" class="ghost" data-a="itemdup" data-id="${esc(it.id)}">⧉ Duplica</button><label class="btn ghost" style="margin:0">📷 Foto<input type="file" accept="image/*" data-a="itemphoto" data-id="${esc(it.id)}" hidden></label></div>
          <div class="itemdupbox"></div></div>`).join('')}
        <input data-a="iname" placeholder="Nome (es. Birra media, Stella di Natale mignon)"><input data-a="ivalue" placeholder="Valore indicativo (es. 5 €)">
        <input data-a="imeaning" placeholder="Significato / descrizione (facoltativo)"><label class="small" style="margin-top:6px">Foto dell'articolo (facoltativa)</label><input data-a="iimage" type="file" accept="image/*"><div data-a="iprev" class="adprev"></div>
        <button type="button" data-a="additem">＋ Aggiungi al catalogo</button></details>
      <details ${b.campaigns.length ? 'open' : ''}><summary>🎄 Campagne (${b.campaigns.length})</summary>
        ${b.campaigns.map((c) => `<div class="camp"><b>${themeOf(c.theme).e} ${esc(c.title)}</b> <span class="small muted">${c.kind === 'vendita' ? 'vendite dalla cassa' : `${dLong(c.opens_at)} → ${dLong(c.expires_at)}`}</span><br>
          <span class="small">Doni ${c.total} · attivati ${c.claimed} · regalati ${c.gifted} · aperti ${c.unlocked} · ritirati <b>${c.redeemed}</b></span>
          ${c.kind === 'omaggio' ? `<div class="row"><a class="btn ghost" href="#/admin/biglietti/${esc(c.id)}">🖨️ Biglietti</a><button type="button" class="ghost" data-a="prolong" data-id="${esc(c.id)}" data-exp="${esc(c.expires_at)}">⏰ Cambia scadenza</button></div>` : ''}</div>`).join('')}
        <button type="button" class="full" data-a="newcamp">＋ Nuova campagna</button><div class="campform"></div></details>
      <details><summary>⭐ Partner (pagina «Per le attività») ${b.p && b.p.show_as_partner ? '<span class="pill on">visibile</span>' : ''}</summary>
        <label class="inline"><input type="checkbox" data-a="pshow" ${b.p && b.p.show_as_partner ? 'checked' : ''}> <b>Mostra tra i partner</b> (solo con il loro consenso)</label>
        <select data-a="pcat"><option value="">Categoria…</option>${Object.entries(PARTNER_CATS).map(([k, x]) => `<option value="${k}" ${b.p && b.p.category === k ? 'selected' : ''}>${x.e} ${x.n}</option>`).join('')}</select>
        <input data-a="pcity" maxlength="60" placeholder="Paese / città" value="${esc(b.p?.city || '')}">
        <input data-a="pblurb" maxlength="200" placeholder="Una frase sul negozio (max 200)" value="${esc(b.p?.blurb || '')}">
        <label class="small" style="margin-top:6px">Logo (facoltativo)</label><div data-a="plprev" class="adprev">${b.p?.logo_url ? `<img class="adthumb" src="${esc(b.p.logo_url)}" alt=""><button type="button" class="ghost small-btn" data-a="plx">✕ Togli</button>` : ''}</div><input data-a="plogo" type="file" accept="image/*">
        <input data-a="pweb" placeholder="Sito o pagina social: https://…" value="${esc(b.p?.website || '')}">
        <button type="button" data-a="psave">Salva dati partner</button></details>
      <div class="row" style="margin-top:8px"><button type="button" class="ghost" data-a="edit">✏️ Modifica dati</button></div>
      <div class="bm"></div></div>`).join('')}`;
  $('#bnew').onclick = () => shopForm($('#bform'), {});
  const ovw = box.querySelector('#ovw');
  if (ovw) ovw.addEventListener('toggle', async () => {
    if (!ovw.open || ovw.dataset.l) return; ovw.dataset.l = '1';
    const rows = await B.adminRealtaOverview(), ob = box.querySelector('#ovwb');
    if (!rows.length) { ob.innerHTML = '<p class="muted small">Nessun dato (hai lanciato lo SQL «realtà»?).</p>'; return; }
    const sum = (arr, k) => arr.reduce((n, r) => n + (+r[k] || 0), 0), kn = (k) => (KINDS.find((x) => x[0] === k) || ['', k])[1];
    const kinds = [...new Set(rows.map((r) => r.kind))];
    const line = (r, ind) => `<tr><td style="padding-left:${ind ? 14 : 0}px">${ind ? '↳ ' : ''}${esc(r.name)}</td><td>${r.sblocchi}</td><td>${r.aperture}</td><td>${r.iscritti}</td><td>${r.ritirati}</td></tr>`;
    const top = rows.filter((r) => !r.parent_id);
    ob.innerHTML = `<table class="tbl"><tr><th></th><th>Sblocchi</th><th>Aperture</th><th>Iscritti</th><th>Ritirati</th></tr>
      <tr><td><b>TOTALE (${rows.length})</b></td><td><b>${sum(rows, 'sblocchi')}</b></td><td><b>${sum(rows, 'aperture')}</b></td><td><b>${sum(rows, 'iscritti')}</b></td><td><b>${sum(rows, 'ritirati')}</b></td></tr>
      ${kinds.map((k) => { const g = rows.filter((r) => r.kind === k); return `<tr style="background:#f4efe6"><td><b>${kn(k)}</b> (${g.length})</td><td>${sum(g, 'sblocchi')}</td><td>${sum(g, 'aperture')}</td><td>${sum(g, 'iscritti')}</td><td>${sum(g, 'ritirati')}</td></tr>`; }).join('')}
      ${top.map((r) => line(r, 0) + rows.filter((x) => x.parent_id === r.id).map((x) => line(x, 1)).join('')).join('')}</table>
      <p class="muted small">Ultimi 30 giorni, solo conteggi. «Iscritti» = nuovi iscritti arrivati dai pin di quella realtà.</p>`;
  });
  box.querySelectorAll('.shop').forEach((card) => {
    const b = list[+card.dataset.i], q = (a) => card.querySelector(`[data-a="${a}"]`), out = card.querySelector('.bm');
    q('meta').onclick = async () => { try { await B.adminBusinessMeta(b.id, q('kind').value, q('parent').value || null); msg(out, 'Salvato ✓', 'ok'); } catch (err) { msg(out, errText(err)); } };
    // pin collegati al negozio
    const drawPins = async () => {
      let pins = []; try { pins = await B.adminBusinessPins(b.id); } catch (err) { q('pinlist').innerHTML = `<div class="msg err small">${esc(errText(err))}<br>Hai lanciato il codice SQL «clienti negozio»?</div>`; return; }
      q('pinlist').innerHTML = pins.length ? pins.map((x) => `<div class="row small" style="align-items:center"><a style="flex:1" href="#/c/${esc(x.slug)}">📍 ${esc(x.titolo)}</a><span class="muted">${x.sblocchi} sblocchi</span><button type="button" class="ghost" data-unpin="${esc(x.slug)}" style="flex:0 0 auto">✕</button></div>`).join('')
        : '<p class="muted small">Nessun pin collegato.</p>';
      q('pinlist').querySelectorAll('[data-unpin]').forEach((x) => { x.onclick = async () => { try { await B.adminSetPinBusiness(x.dataset.unpin, null); drawPins(); } catch (err) { msg(out, errText(err)); } }; });
    };
    q('pinsbox').addEventListener('toggle', () => { if (q('pinsbox').open) drawPins(); });
    q('pinlink').onclick = async () => {
      const v = q('pinslug').value.trim(); const m = v.match(/(?:#\/c\/)?([A-Za-z0-9_-]{2,40})\s*$/);
      if (!m) return msg(out, 'Incolla il link del pin (quello di «Condividi questo pin»).');
      try { await B.adminSetPinBusiness(m[1], b.id); q('pinslug').value = ''; drawPins(); } catch (err) { msg(out, errText(err)); }
    };
    const reload = () => adminShopsTab(box);
    q('en').onchange = async () => { try { await B.adminBusinessToggle(b.id, q('en').checked, q('hide').checked); reload(); } catch (err) { msg(out, errText(err)); } };
    q('hide').onchange = q('en').onchange;
    q('until').onchange = async () => { try { await B.adminBusinessSave({ ...b, pin: '', active_until: q('until').value }); reload(); } catch (err) { msg(out, errText(err)); } };
    q('nountil').onclick = async () => { q('until').value = ''; q('until').onchange(); };
    card.querySelectorAll('[data-a="munlink"]').forEach((x) => { x.onclick = async () => {
      if (x.dataset.c !== '1') { x.dataset.c = '1'; x.textContent = 'Conferma'; return; }
      try { await B.adminCashierUnlink(b.id, x.dataset.u); reload(); } catch (err) { msg(out, errText(err)); } }; });
    q('copycassa').onclick = async () => { try { await navigator.clipboard.writeText(`${location.origin}${location.pathname}#/cassa/${b.cashier_token}`); q('copycassa').textContent = 'Copiato ✓'; } catch { /* a mano */ } };
    q('savepin').onclick = async () => { const p = q('pin').value.trim(); if (!/^[0-9]{4,8}$/.test(p)) return msg(out, 'Il PIN deve avere da 4 a 8 cifre.'); try { await B.adminBusinessSave({ ...b, pin: p }); msg(out, 'PIN salvato ✓ Comunicalo al negozio a voce, non per email.', 'ok'); q('pin').value = ''; } catch (err) { msg(out, errText(err)); } };
    // foto caricate dal telefono: ridotte e salvate nell'archivio pubblico dei banner
    let itemImg = null, logoImg, logoGone = false;
    const preview = (inp, prev, max, set) => { inp.onchange = async () => { const f = inp.files[0]; if (!f) return;
      try { const blob = await fitImage(f, max); set(blob); prev.innerHTML = `<img class="adthumb" src="${URL.createObjectURL(blob)}" alt=""><button type="button" class="ghost small-btn">✕ Togli</button>`;
        prev.querySelector('button').onclick = () => { set(null); inp.value = ''; prev.innerHTML = ''; }; } catch (err) { inp.value = ''; msg(out, errText(err)); } }; };
    preview(q('iimage'), q('iprev'), 800, (x) => { itemImg = x; });
    preview(q('plogo'), q('plprev'), 400, (x) => { logoImg = x; logoGone = !x; });
    if (q('plx')) q('plx').onclick = () => { logoGone = true; logoImg = undefined; q('plprev').innerHTML = ''; };
    q('additem').onclick = async () => {
      if (!q('iname').value.trim()) return msg(out, 'Scrivi il nome dell\'articolo.');
      const btn = q('additem'); btn.disabled = true;
      try {
        const image_url = itemImg ? await B.uploadAdMedia(itemImg) : '';
        await B.adminItemSave({ business_id: b.id, name: q('iname').value.trim(), value_label: q('ivalue').value.trim(), meaning: q('imeaning').value.trim(), image_url }); reload();
      } catch (err) { msg(out, errText(err)); btn.disabled = false; }
    };
    // il salvataggio riscrive tutti i campi: si manda sempre l'articolo completo
    const itemOf = (id) => b.items.find((x) => x.id === id);
    const fullItem = (it, extra) => ({ id: it.id, business_id: it.business_id || b.id, name: it.name, value_label: it.value_label || '', meaning: it.meaning || '', image_url: it.image_url || '', active: it.active, ...extra });
    card.querySelectorAll('[data-a="itemtoggle"]').forEach((x) => { x.onclick = async () => { try { await B.adminItemSave(fullItem(itemOf(x.dataset.id), { active: x.dataset.on !== '1' })); reload(); } catch (err) { msg(out, errText(err)); } }; });
    card.querySelectorAll('[data-a="itemphoto"]').forEach((x) => { x.onchange = async () => { const f = x.files[0]; if (!f) return;
      try { const url = await B.uploadAdMedia(await fitImage(f, 800)); await B.adminItemSave(fullItem(itemOf(x.dataset.id), { image_url: url })); reload(); } catch (err) { msg(out, errText(err)); } }; });
    card.querySelectorAll('[data-a="itemdup"]').forEach((x) => { x.onclick = () => {
      const it = itemOf(x.dataset.id), dbox = x.closest('.citem').querySelector('.itemdupbox');
      dbox.innerHTML = `<div class="card" style="margin:6px 0"><label>Duplica «${esc(it.name)}» nel negozio</label>
        <select data-k="to">${list.map((o) => `<option value="${esc(o.id)}" ${o.id === b.id ? 'selected' : ''}>${esc(o.name)}</option>`).join('')}</select>
        <label>Nome della copia</label><input data-k="nm" maxlength="80" value="${esc(it.name)}${list.length > 1 ? '' : ' (copia)'}">
        <div class="row"><button type="button" data-k="ok">⧉ Crea la copia</button><button type="button" class="ghost" data-k="no">Annulla</button></div></div>`;
      dbox.querySelector('[data-k="no"]').onclick = () => { dbox.innerHTML = ''; };
      dbox.querySelector('[data-k="ok"]').onclick = async () => {
        try { await B.adminItemSave({ ...fullItem(it, { active: true }), id: '', business_id: dbox.querySelector('[data-k="to"]').value, name: dbox.querySelector('[data-k="nm"]').value.trim() || it.name }); reload(); }
        catch (err) { msg(out, errText(err)); }
      };
    }; });
    card.querySelectorAll('[data-a="prolong"]').forEach((x) => { x.onclick = async () => {
      const v = prompt('Nuova scadenza (AAAA-MM-GG): dopo questa data i doni spariscono', x.dataset.exp.slice(0, 10)); if (!v || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return;
      try { await B.adminCampaignDates(x.dataset.id, null, new Date(`${v}T23:59:00`).toISOString()); reload(); } catch (err) { msg(out, errText(err)); } }; });
    q('newcamp').onclick = () => campaignForm(card.querySelector('.campform'), b, reload);
    q('psave').onclick = async () => {
      try { await B.adminPartnerSave(b.id, { show_as_partner: q('pshow').checked, category: q('pcat').value, city: q('pcity').value.trim(), blurb: q('pblurb').value.trim(), logo_url: logoImg ? await B.uploadAdMedia(logoImg) : logoGone ? '' : b.p?.logo_url || '', website: q('pweb').value.trim() }); reload(); }
      catch (err) { msg(out, errText(err)); }
    };
    q('edit').onclick = () => shopForm(out, b);
  });
}

function shopForm(box, b) {
  box.innerHTML = `<div class="card"><h2>${b.id ? 'Modifica negozio' : 'Nuovo negozio'}</h2>
    <label>Nome</label><input id="sname" maxlength="80" value="${esc(b.name || '')}">
    <label>Indirizzo</label><input id="saddr" maxlength="200" value="${esc(b.address || '')}">
    <label>Posizione (per i regali venduti in cassa)</label><div class="row"><input id="slat" placeholder="lat" value="${b.lat ?? ''}"><input id="slng" placeholder="lng" value="${b.lng ?? ''}"><button type="button" class="ghost" id="shere" style="flex:0 0 auto">📍 Qui</button></div>
    <label>Telefono</label><input id="sphone" maxlength="40" value="${esc(b.phone || '')}">
    <label>Come acquistare (link e-commerce, facoltativo)</label><input id="sbuy" placeholder="https://…" value="${esc(b.buy_url || '')}">
    <label>Note (solo per te)</label><textarea id="snotes" rows="2" maxlength="1000">${esc(b.notes || '')}</textarea>
    ${b.id ? '' : '<label>PIN della Cassa (4-8 cifre)</label><input id="spin" inputmode="numeric" maxlength="8">'}
    <button type="button" class="full" id="ssave">Salva</button><div id="sm"></div></div>`;
  $('#shere').onclick = async () => { try { const p = await getPos(); $('#slat').value = p.lat.toFixed(6); $('#slng').value = p.lng.toFixed(6); } catch (err) { msg($('#sm'), errText(err)); } };
  $('#ssave').onclick = async () => {
    if (!$('#sname').value.trim()) return msg($('#sm'), 'Scrivi il nome del negozio.');
    try {
      await B.adminBusinessSave({ ...b, id: b.id || '', name: $('#sname').value.trim(), address: $('#saddr').value.trim(), lat: $('#slat').value.trim(), lng: $('#slng').value.trim(),
        phone: $('#sphone').value.trim(), buy_url: $('#sbuy').value.trim(), notes: $('#snotes').value.trim(), pin: $('#spin') ? $('#spin').value.trim() : '',
        enabled: b.id ? b.enabled : true, hide_campaigns: b.hide_campaigns || false, active_until: b.active_until || '' });
      viewAdmin('negozi');
    } catch (err) { msg($('#sm'), errText(err)); }
  };
  box.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

async function campaignForm(box, b, done) {
  const y = new Date().getFullYear();
  box.innerHTML = `<div class="card"><h3>Nuova campagna · ${esc(b.name)}</h3>
    <label>Titolo</label><input id="ctit" maxlength="80" value="Natale ${y} · ${esc(b.name)}">
    <label>Tema</label><select id="cthm">${Object.entries(THEMES).map(([k, t]) => `<option value="${k}">${t.e} ${t.n}</option>`).join('')}</select>
    <label>Frase sul regalo</label><input id="cintro" maxlength="300" value="Vieni a sbloccare il tuo regalo">
    <div class="row"><div><label>Si apre dal</label><input id="copen" type="date"></div><div><label>Scade (incluso)</label><input id="cexp" type="date" value="${y + 1}-01-08"></div></div>
    <label>Area: tocca la mappa nel punto dove andranno i clienti (es. zona decorazioni)</label>
    <div id="cmap" class="map" style="height:260px"></div>
    <div class="row"><div><label>Raggio di sblocco (m)</label><input id="crad" type="number" min="10" max="2000" value="50"></div><div><label>Alberi sparsi in (m)</label><input id="cspr" type="number" min="5" max="2000" value="30"></div></div>
    <p class="muted small">Dentro le serre il GPS è impreciso: un raggio di 40–60 m copre tutto il garden.</p>
    <label>Premi e quantità</label><div id="cpr"></div><button type="button" class="ghost" id="cadd">＋ Altro premio</button>
    <p id="ctot" class="small"></p>
    <button type="button" class="full accent" id="cgo">🎄 Crea la campagna</button><div id="cm2"></div></div>`;
  const today = new Date(); $('#copen').value = today.toISOString().slice(0, 10);
  const row = (p = {}) => {
    const d = document.createElement('div'); d.className = 'prow';
    d.innerHTML = `<select class="pitem"><option value="">— scrivi il premio qui sotto, o scegli dal catalogo —</option>${b.items.filter((i) => i.active).map((i) => `<option value="${esc(i.id)}">${esc(i.name)}</option>`).join('')}</select>
      <div class="row"><input class="plabel" placeholder="Premio (es. Sconto 10% decorazioni)" value="${esc(p.label || '')}"><input class="pqty" type="number" min="1" max="2000" value="${p.qty || 10}" style="flex:0 0 80px" aria-label="Quantità"></div>`;
    d.querySelector('.pitem').onchange = (e) => { const it = b.items.find((i) => i.id === e.target.value); if (it) d.querySelector('.plabel').value = it.name; tot(); };
    d.querySelector('.pqty').oninput = tot;
    $('#cpr').appendChild(d);
  };
  const prizes = () => [...box.querySelectorAll('.prow')].map((d) => { const it = b.items.find((i) => i.id === d.querySelector('.pitem').value);
    return { item_id: it ? it.id : '', label: d.querySelector('.plabel').value.trim(), qty: +d.querySelector('.pqty').value || 0, image: it?.image_url || '', meaning: it?.meaning || '' }; })
    .filter((p) => p.label && p.qty > 0);
  function tot() { const n = prizes().reduce((a, p) => a + p.qty, 0); $('#ctot').textContent = `Totale: ${n} doni (${n} biglietti da stampare)`; }
  row({ label: 'Sconto 10% sulle decorazioni', qty: 150 }); row({ label: 'Stella di Natale mignon', qty: 40 }); tot();
  $('#cadd').onclick = () => { row(); tot(); };
  let center = b.lat != null ? { lat: b.lat, lng: b.lng } : null, mk = null, circ = null;
  await waitLeaflet();
  const map = makeMap($('#cmap'), center ? center.lat : 45.69, center ? center.lng : 9.8, center ? 17 : 12);
  const place = (ll) => {
    center = ll; if (!map) return;
    if (mk) { mk.setLatLng([ll.lat, ll.lng]); circ.setLatLng([ll.lat, ll.lng]); } else {
      mk = L.marker([ll.lat, ll.lng], { icon: L.divIcon({ className: '', iconSize: [40, 40], iconAnchor: [20, 20], html: giftIcon($('#cthm').value, true) }) }).addTo(map);
      circ = L.circle([ll.lat, ll.lng], { radius: +$('#crad').value || 50, dashArray: '6 6', weight: 2, fillOpacity: 0.06 }).addTo(map);
    }
  };
  if (map) { map.on('click', (e) => place(e.latlng)); if (center) place(center); }
  $('#crad').oninput = () => circ && circ.setRadius(+$('#crad').value || 50);
  $('#cgo').onclick = async () => {
    const pr = prizes(), o = $('#copen').value, x = $('#cexp').value;
    if (!center) return msg($('#cm2'), 'Tocca la mappa per scegliere l\'area.');
    if (!pr.length) return msg($('#cm2'), 'Aggiungi almeno un premio.');
    if (!o || !x || x < o) return msg($('#cm2'), 'Controlla le date.');
    const b2 = $('#cgo'); b2.disabled = true; b2.textContent = 'Creo i doni…';
    try {
      const id = await B.adminCampaignCreate({ business_id: b.id, title: $('#ctit').value.trim() || 'Campagna', theme: $('#cthm').value, intro: $('#cintro').value.trim(),
        opens_at: new Date(`${o}T00:00:00`).toISOString(), expires_at: new Date(`${x}T23:59:00`).toISOString(),
        lat: center.lat, lng: center.lng, radius_m: +$('#crad').value || 50, spread_m: +$('#cspr').value || 30, prizes: pr });
      location.hash = `#/admin/biglietti/${id}`;
    } catch (err) { b2.disabled = false; b2.textContent = '🎄 Crea la campagna'; msg($('#cm2'), errText(err)); }
  };
}

// Biglietti da stampare: 8 per foglio A4 (Stampa → Salva come PDF)
async function adminCardsPrint(campaignId) {
  let list, shops;
  try { [list, shops] = await Promise.all([B.adminCampaignCards(campaignId), B.adminBusinesses()]); } catch (err) { app.innerHTML = `<div class="card">${errText(err)}</div>`; return; }
  let camp = null, shop = null;
  shops.forEach((s) => s.campaigns.forEach((c) => { if (c.id === campaignId) { camp = c; shop = s; } }));
  if (!camp) { app.innerHTML = '<div class="card">Campagna non trovata.</div>'; return; }
  const th = themeOf(camp.theme);
  const fmt = (c) => `${c.slice(0, 4)}-${c.slice(4)}`;
  app.innerHTML = `<div class="noprint"><h1>🖨️ Biglietti · ${esc(camp.title)}</h1>
      <p class="muted">${list.length} biglietti, 8 per foglio A4. Premi <b>Stampa</b> e scegli «Salva come PDF» per mandarli in tipografia, oppure stampali direttamente. Il premio non è scritto: è una sorpresa.</p>
      <div class="row"><button type="button" id="pp">🖨️ Stampa / Salva PDF</button><a class="btn ghost" href="#/admin/negozi">Torna ai negozi</a></div></div>
    <div class="cards">${list.map((c) => `<div class="gcard th-${esc(camp.theme)}" style="--gc:${th.c}">
      <div class="gch">${camp.theme === 'natale' ? TREE_SVG : `<span class="gce">${th.e}</span>`}<div><b>${T2('Un regalo per te', 'A gift for you')}</b><br><span translate="no">${esc(shop.name)}</span></div></div>
      ${qrSvg(giftUrl('dono', c.claim_token), 150)}
      <p class="gcc">${esc(fmt(c.card_code))}</p>
      <p class="gct">${T2('Inquadra il QR con la fotocamera', 'Scan the QR with your camera')}<br>${T2('Aprilo da', 'Open it at')} ${esc(shop.name)} ${T2('dal', 'from')} ${new Date(camp.opens_at).toLocaleDateString(LOC)} ${T2('al', 'to')} ${new Date(camp.expires_at).toLocaleDateString(LOC)}</p>
      <p class="gcu">🎁 ${T2('Puoi anche regalarlo a chi vuoi', 'You can also give it to anyone')} · ubipin.it</p></div>`).join('')}</div>`;
  $('#pp').onclick = () => window.print();
}

// ---------- Doni in modalità demo: la stessa logica del database, salvata sul telefono ----------
function demoGifts(getDb, save) {
  const ALPHA = 'ACDEFGHJKMNPQRTUVWXY34679';
  const code = (n) => Array.from({ length: n }, () => ALPHA[Math.floor(Math.random() * ALPHA.length)]).join('');
  const D = () => { const db = getDb(); db.biz = db.biz || []; db.camps = db.camps || []; db.gifts = db.gifts || []; db.items = db.items || []; db.members = db.members || []; return db; };
  const uid = () => getDb().user?.id;
  const ctx = (g) => { const db = D(); const c = db.camps.find((x) => x.id === g.campaign_id); const b = db.biz.find((x) => x.id === c.business_id); return { c, b }; };
  const exp = (g, c) => g.expires_at || c.expires_at;
  const state = (g) => { const { c, b } = ctx(g); const now = Date.now();
    return g.redeemed_at ? 'redeemed' : b.hide_campaigns ? 'hidden' : now > Date.parse(exp(g, c)) ? 'expired' : g.unlocked_at ? 'unlocked' : now < Date.parse(c.opens_at) ? 'not_yet' : 'open'; };
  const json = (g) => { const { c, b } = ctx(g); const u = g.unlocked_at;
    return { id: g.id, state: state(g), mine: g.holder_id === uid(), business: b.name, address: b.address, campaign: c.title, theme: c.theme, kind: c.kind, intro: c.intro,
      opens_at: c.opens_at, expires_at: exp(g, c), lat: g.lat, lng: g.lng, area_lat: c.lat, area_lng: c.lng, radius_m: c.radius_m,
      has_message: !!g.message, from: g.giver_id ? (g.giver_name || '') : null, gifted: !!g.transfer_token,
      prize: u || c.kind === 'vendita' ? g.prize_label : null, prize_image: u ? g.prize_image : null, prize_meaning: u ? g.prize_meaning : null,
      message: u ? g.message : null, redeem_code: u ? g.redeem_code : null, redeemed_at: g.redeemed_at, unlocked_at: g.unlocked_at }; };
  const active = (b) => b.enabled && (!b.active_until || b.active_until >= new Date().toISOString().slice(0, 10));
  const auth = (t, pin) => { const b = D().biz.find((x) => x.cashier_token === String(t).toUpperCase());
    if (!b) return { err: 'Cassa non trovata: controlla il link.' }; const mem = uid() && D().members.some((m) => m.business_id === b.id && m.user_id === uid());
    if (!mem && b.pin !== pin) return { err: 'PIN sbagliato.' }; if (!active(b)) return { err: 'Il servizio per questo negozio è sospeso.' }; return { b }; };
  const byCode = (b, k) => { k = String(k).toUpperCase().replace(/[^A-Z0-9]/g, ''); const ids = D().camps.filter((c) => c.business_id === b.id).map((c) => c.id);
    return D().gifts.find((g) => ids.includes(g.campaign_id) && (g.redeem_code === k || g.card_code === k)); };
  const stats = (c) => { const gs = D().gifts.filter((g) => g.campaign_id === c.id);
    return { id: c.id, title: c.title, theme: c.theme, kind: c.kind, opens_at: c.opens_at, expires_at: c.expires_at, lat: c.lat, lng: c.lng, radius_m: c.radius_m,
      total: gs.length, claimed: gs.filter((g) => g.holder_id).length, gifted: gs.filter((g) => g.gifted_at).length, unlocked: gs.filter((g) => g.unlocked_at).length,
      redeemed: gs.filter((g) => g.redeemed_at).length, redeemed_gifted: gs.filter((g) => g.redeemed_at && g.gifted_at).length }; };
  const newGift = (c, p, lat, lng, expires = null) => { const g = { id: crypto.randomUUID(), campaign_id: c.id, item_id: p.item_id || null, prize_label: p.label, prize_image: p.image || null,
    prize_meaning: p.meaning || null, card_code: code(8), claim_token: code(16), lat, lng, holder_id: null, expires_at: expires, created_at: new Date().toISOString() }; D().gifts.push(g); return g; };
  return {
    async myGifts() { return D().gifts.filter((g) => g.holder_id === uid() && state(g) !== 'hidden').map(json); },
    async giftClaim(t) { if (!uid()) return { status: 'login' }; const k = String(t).toUpperCase().replace(/[^A-Z0-9]/g, '');
      const g = D().gifts.find((x) => x.claim_token === k || x.card_code === k); if (!g) return { status: 'not_found' };
      if (!g.holder_id) { g.holder_id = uid(); g.claimed_at = new Date().toISOString(); save(); } else if (g.holder_id !== uid()) return { status: 'taken' };
      return { status: 'ok', gift: json(g) }; },
    async giftGet(id) { const g = D().gifts.find((x) => x.id === id && x.holder_id === uid()); return g ? json(g) : null; },
    async giftUnlock(id, pos) { const g = D().gifts.find((x) => x.id === id && x.holder_id === uid()); if (!g) return { status: 'not_found' };
      const st = state(g); if (st === 'unlocked' || st === 'redeemed') return { status: 'ok', gift: json(g) }; if (st !== 'open') return { status: st };
      if (g.transfer_token) return { status: 'gifting' }; if (!pos) return { status: 'no_position' };
      const { c } = ctx(g); const d = distanceM(pos.lat, pos.lng, c.lat, c.lng);
      if (d > c.radius_m) return { status: 'too_far', distance_m: Math.round(d), radius_m: c.radius_m };
      g.unlocked_at = new Date().toISOString(); g.redeem_code = code(6); save(); return { status: 'ok', gift: json(g) }; },
    async giftSend(id, message, from) { const g = D().gifts.find((x) => x.id === id && x.holder_id === uid()); if (!g) return { status: 'not_found' };
      if (!['open', 'not_yet'].includes(state(g))) return { status: state(g) };
      g.transfer_token = code(16); g.message = (message || '').trim().slice(0, 500) || null; g.giver_name = (from || '').trim().slice(0, 60) || null; save();
      return { status: 'ok', token: g.transfer_token }; },
    async giftSendCancel(id) { const g = D().gifts.find((x) => x.id === id && x.holder_id === uid() && !x.unlocked_at); if (g) { g.transfer_token = null; save(); } },
    async giftPeek(t) { const g = D().gifts.find((x) => x.transfer_token === String(t).toUpperCase()); if (!g || g.unlocked_at) return null; const { c, b } = ctx(g);
      if (b.hide_campaigns || Date.now() > Date.parse(exp(g, c))) return null;
      return { business: b.name, address: b.address, theme: c.theme, kind: c.kind, campaign: c.title, opens_at: c.opens_at, expires_at: exp(g, c), from: g.giver_name, prize: c.kind === 'vendita' ? g.prize_label : null, has_message: !!g.message }; },
    async giftAccept(t) { if (!uid()) return { status: 'login' }; const g = D().gifts.find((x) => x.transfer_token === String(t).toUpperCase()); if (!g) return { status: 'used' };
      if (!['open', 'not_yet'].includes(state(g))) return { status: 'expired' }; if (g.holder_id === uid()) return { status: 'own' };
      Object.assign(g, { giver_id: g.holder_id, holder_id: uid(), claimed_at: new Date().toISOString(), gifted_at: new Date().toISOString(), transfer_token: null }); save();
      return { status: 'ok', gift: json(g) }; },
    async giftTrees(bb) { return D().gifts.filter((g) => { const { c, b } = ctx(g); return !b.hide_campaigns && !g.redeemed_at && Date.now() <= Date.parse(exp(g, c))
        && (c.kind === 'omaggio' ? g.lat >= bb.s && g.lat <= bb.n && g.lng >= bb.w && g.lng <= bb.e : g.holder_id === uid()); })
      .map((g) => ({ lat: g.lat, lng: g.lng, theme: ctx(g).c.theme, mine: g.holder_id === uid() && !!uid(), gift_id: g.holder_id === uid() ? g.id : null })); },
    async cashierLink(t, pin) { if (!uid()) return { status: 'login' }; const a = auth(t, pin); if (a.err) return { status: 'error', message: a.err };
      if (!D().members.some((m) => m.business_id === a.b.id && m.user_id === uid())) D().members.push({ business_id: a.b.id, user_id: uid(), since: new Date().toISOString() }); save();
      return { status: 'ok', business: a.b.name }; },
    async cashierUnlink(t) { const b = D().biz.find((x) => x.cashier_token === String(t).toUpperCase()); if (!b) return; getDb().members = D().members.filter((m) => !(m.business_id === b.id && m.user_id === uid())); save(); },
    async myCashiers() { return D().members.filter((m) => m.user_id === uid()).map((m) => D().biz.find((b) => b.id === m.business_id)).filter((b) => b && active(b)).map((b) => ({ name: b.name, token: b.cashier_token })); },
    async adminCashierMembers() { const db = getDb(); return D().members.map((m) => ({ ...m, email: m.user_id === db.user?.id ? db.user.email : '', name: db.profiles?.[m.user_id]?.display_name || '' })); },
    async adminCashierUnlink(bid, u) { getDb().members = D().members.filter((m) => !(m.business_id === bid && m.user_id === u)); save(); },
    async nfcResolve(code) { const db = getDb(); db.nfc = db.nfc || {}; const t = db.nfc[String(code).toUpperCase()]; if (!t) return null; (t.hits = t.hits || []).push(Date.now()); save(); return t.target || null; },
    async adminNfcList() { const db = getDb(); db.nfc = db.nfc || {};
      if (!Object.keys(db.nfc).length) { for (let i = 1; i <= 60; i++) db.nfc['P' + String(i).padStart(2, '0')] = { label: 'Adesivo ' + i }; for (let i = 1; i <= 20; i++) db.nfc['C' + String(i).padStart(2, '0')] = { label: 'Card gestore ' + i }; save(); }
      const m30 = Date.now() - 30 * 864e5;
      return Object.entries(db.nfc).sort().map(([code, t]) => ({ code, label: t.label, target: t.target || null, business_id: t.business_id || null, taps: (t.hits || []).length, taps30: (t.hits || []).filter((x) => x > m30).length, last_tap: (t.hits || []).length ? new Date(Math.max(...t.hits)).toISOString() : null })); },
    async adminNfcSave(t) { const db = getDb(); db.nfc = db.nfc || {}; const c = String(t.code).toUpperCase(); db.nfc[c] = { ...(db.nfc[c] || {}), label: t.label, target: t.target || null, business_id: t.business_id || null }; save(); },
    async adminNfcDelete(code) { const db = getDb(); delete (db.nfc || {})[code]; save(); },
    async cashierKind(t, pin) { const a = auth(t, pin); if (a.err) return { status: 'error', message: a.err }; const subs = D().biz.filter((x) => x.parent_id === a.b.id);
      return { status: 'ok', kind: a.b.kind || 'negozio', is_org: subs.length > 0, subs: subs.map((x) => ({ name: x.name, kind: x.kind || 'negozio', sblocchi: 12, aperture: 40, ritirati: 3 })) }; },
    async adminBusinessKinds() { return D().biz.map((b) => ({ id: b.id, kind: b.kind || 'negozio', parent_id: b.parent_id || null })); },
    async adminBusinessMeta(id, kind, parent) { const b = D().biz.find((x) => x.id === id); if (b) { b.kind = kind; b.parent_id = parent || null; save(); } },
    async adminRealtaOverview() { return D().biz.map((b, i) => ({ id: b.id, name: b.name, kind: b.kind || 'negozio', parent_id: b.parent_id || null, enabled: b.enabled !== false, pins: (getDb().contents || []).filter((c) => c.business_id === b.id).length, sblocchi: 20 + i * 7, aperture: 90 + i * 15, iscritti: 3 + i, ritirati: 5 + i })); },
    async cashierSeries(t, pin) { const a = auth(t, pin); if (a.err) return { status: 'error', message: a.err }; const days = [];
      for (let i = 29; i >= 0; i--) { const k = 29 - i; days.push({ d: new Date(Date.now() - i * 864e5).toISOString().slice(0, 10), attivati: k % 4 === 0 ? 2 : 1, sbloccati: (k * 3) % 4, ritirati: (k * 5) % 3 + (k > 20 ? 1 : 0), pin_sblocchi: (k * 7) % 5, aperture: 5 + (k * 5) % 8, iscritti: k % 5 === 0 ? 1 : 0, nfc: (k * 2) % 6 }); }
      return { status: 'ok', days, campaigns: D().camps.filter((c) => c.business_id === a.b.id).map((c) => { const st = stats(c); return { title: c.title, kind: c.kind, totale: st.total, attivati: st.claimed || 0, sbloccati: st.unlocked || 0, ritirati: st.redeemed || 0 }; }) }; },
    async cashierStats(t, pin) { const a = auth(t, pin); if (a.err) return { status: 'error', message: a.err }; const db = getDb();
      const cs = { abituali: 0, occasionali: 0, nuovi: 0, non_detto: 0 };
      Object.values(db.cust || {}).forEach((m) => { const x = m[a.b.id]; if (x) cs[{ abituale: 'abituali', occasionale: 'occasionali', nuovo: 'nuovi', nd: 'non_detto' }[x]]++; });
      const taps = Object.values(db.nfc || {}).filter((n) => n.business_id === a.b.id).flatMap((n) => n.hits || []);
      return { pins: (db.contents || []).filter((c) => c.business_id === a.b.id).map((c) => ({ title: c.title, unlocks: (db.unlocks || []).filter((u) => u.c === c.id).length,
        signups: Object.values(db.profiles || {}).filter((p) => p.signup_slug === c.share_slug).length })), customers: cs, nfc: { total: taps.length, last30: taps.filter((x) => x > Date.now() - 30 * 864e5).length } }; },
    async cashierInfo(t, pin) { const a = auth(t, pin); if (a.err) return { status: 'error', message: a.err };
      return { business: a.b.name, items: D().items.filter((i) => i.business_id === a.b.id && i.active).map((i) => ({ id: i.id, name: i.name, value: i.value_label })),
        campaigns: D().camps.filter((c) => c.business_id === a.b.id).map(stats) }; },
    async cashierCheck(t, pin, k, redeem = false) { const a = auth(t, pin); if (a.err) return { status: 'error', message: a.err };
      const g = byCode(a.b, k); if (!g) return { status: 'not_found' }; const { c } = ctx(g);
      if (g.redeemed_at) return { status: 'already', prize: g.prize_label, redeemed_at: g.redeemed_at };
      if (!g.unlocked_at) return { status: 'locked', prize: g.prize_label };
      if (Date.now() > Date.parse(exp(g, c))) return { status: 'expired', prize: g.prize_label, expires_at: exp(g, c) };
      if (redeem) { g.redeemed_at = new Date().toISOString(); save(); return { status: 'redeemed', prize: g.prize_label, gifted: !!g.gifted_at }; }
      return { status: 'valid', prize: g.prize_label, gifted: !!g.gifted_at, expires_at: exp(g, c) }; },
    async cashierExtend(t, pin, k, days) { const a = auth(t, pin); if (a.err) return { status: 'error', message: a.err }; const g = byCode(a.b, k); if (!g) return { status: 'not_found' };
      const { c } = ctx(g); g.expires_at = new Date(Math.max(Date.now(), Date.parse(exp(g, c))) + days * 864e5).toISOString(); save(); return { status: 'ok', expires_at: g.expires_at }; },
    async cashierIssue(t, pin, itemId, days = 180) { const a = auth(t, pin); if (a.err) return { status: 'error', message: a.err };
      const it = D().items.find((i) => i.id === itemId && i.business_id === a.b.id); if (!it) throw new Error('Articolo non trovato.');
      if (a.b.lat == null) throw new Error('Manca la posizione del negozio.');
      let c = D().camps.find((x) => x.business_id === a.b.id && x.kind === 'vendita');
      if (!c) { c = { id: crypto.randomUUID(), business_id: a.b.id, title: a.b.name, theme: 'regalo', kind: 'vendita', opens_at: new Date().toISOString(), expires_at: new Date(Date.now() + 20 * 365 * 864e5).toISOString(), lat: a.b.lat, lng: a.b.lng, radius_m: 60, created_at: new Date().toISOString() }; D().camps.push(c); }
      const g = newGift(c, { item_id: it.id, label: it.name, image: it.image_url, meaning: it.meaning }, a.b.lat, a.b.lng, new Date(Date.now() + days * 864e5).toISOString()); save();
      return { status: 'ok', token: g.claim_token, code: g.card_code, prize: g.prize_label, expires_at: g.expires_at }; },
    async adminBusinesses() { return D().biz.map((b) => ({ ...b, active: active(b), has_pin: !!b.pin, items: D().items.filter((i) => i.business_id === b.id),
      campaigns: D().camps.filter((c) => c.business_id === b.id).map(stats) })); },
    async adminBusinessSave(p) { const db = D(); let b = db.biz.find((x) => x.id === p.id);
      if (!b) { b = { id: crypto.randomUUID(), cashier_token: code(14), enabled: true, hide_campaigns: false, created_at: new Date().toISOString() }; db.biz.unshift(b); }
      Object.assign(b, { name: p.name || b.name, address: p.address || null, lat: p.lat === '' || p.lat == null ? null : +p.lat, lng: p.lng === '' || p.lng == null ? null : +p.lng,
        phone: p.phone || null, buy_url: p.buy_url || null, notes: p.notes || null, active_until: p.active_until || null,
        enabled: p.enabled ?? b.enabled, hide_campaigns: p.hide_campaigns ?? b.hide_campaigns });
      if (/^[0-9]{4,8}$/.test(p.pin || '')) b.pin = p.pin; save(); return b.id; },
    async adminBusinessToggle(id, en, hide) { const b = D().biz.find((x) => x.id === id); if (b) { b.enabled = en; b.hide_campaigns = hide; save(); } },
    async adminItemSave(p) { const db = D(); let i = db.items.find((x) => x.id === p.id);
      if (!i) { i = { id: crypto.randomUUID(), business_id: p.business_id, active: true, sort: 0 }; db.items.push(i); }
      Object.assign(i, { name: p.name || i.name, meaning: p.meaning ?? i.meaning ?? null, value_label: p.value_label ?? i.value_label ?? null, image_url: p.image_url ?? i.image_url ?? null, active: p.active ?? i.active }); save(); return i.id; },
    async adminCampaignCreate(o) { const db = D(); const c = { id: crypto.randomUUID(), business_id: o.business_id, title: o.title, theme: o.theme, kind: 'omaggio', opens_at: o.opens_at, expires_at: o.expires_at,
        lat: o.lat, lng: o.lng, radius_m: o.radius_m, intro: o.intro || null, created_at: new Date().toISOString() }; db.camps.unshift(c);
      o.prizes.forEach((p) => { for (let k = 0; k < p.qty; k++) { const r = o.spread_m * Math.sqrt(Math.random()), a = 2 * Math.PI * Math.random();
        newGift(c, p, o.lat + r * Math.cos(a) / 111320, o.lng + r * Math.sin(a) / (111320 * Math.cos(o.lat * Math.PI / 180))); } });
      save(); return c.id; },
    async adminCampaignCards(id) { return D().gifts.filter((g) => g.campaign_id === id).map((g) => ({ card_code: g.card_code, claim_token: g.claim_token, claimed: !!g.holder_id })); },
    async adminCampaignDates(id, o, x) { const c = D().camps.find((y) => y.id === id); if (c) { if (o) c.opens_at = o; if (x) c.expires_at = x; save(); } },
    async publicPartners() { return D().biz.filter((b) => b.show_as_partner && active(b)).map((b) => ({ name: b.name, category: b.category, city: b.city, logo_url: b.logo_url, blurb: b.blurb, website: b.website, lat: b.lat, lng: b.lng, partner_since: b.partner_since })); },
    async adminPartnerData() { return D().biz.map((b) => ({ id: b.id, show_as_partner: !!b.show_as_partner, category: b.category, city: b.city, logo_url: b.logo_url, blurb: b.blurb, website: b.website, partner_since: b.partner_since })); },
    async adminPartnerSave(id, p) { const b = D().biz.find((x) => x.id === id); if (!b) return;
      Object.assign(b, { show_as_partner: !!p.show_as_partner, category: p.category || null, city: p.city || null, logo_url: p.logo_url || null, blurb: p.blurb || null, website: p.website || null });
      if (p.show_as_partner && !b.partner_since) b.partner_since = new Date().toISOString().slice(0, 10); save(); },
  };
}

// ======================= BANNER PUBBLICITARI =======================
let adTimer = null;
const ADPLANS = { base: { n: 'Base', copies: 1, seconds: 9 }, plus: { n: 'Plus', copies: 2, seconds: 15 }, top: { n: 'Top', copies: 3, seconds: 20 } };
const adCopies = (a) => Math.max(1, Math.min(5, +a.copies || 1));
const adSecs = (a) => Math.max(5, Math.min(30, +a.seconds || 9));
const adLive = (a) => a.active && (!a.ends_on || a.ends_on >= new Date().toISOString().slice(0, 10));
const isVidUrl = (u) => /^data:video\//.test(u || '') || /\.(mp4|webm|mov)(\?|#|$)/i.test(u || '');
const adMedia = (u, cls) => (!u ? '' : isVidUrl(u) ? `<video class="${cls}" src="${esc(u)}" autoplay muted loop playsinline preload="auto"></video>` : `<img class="${cls}" src="${esc(u)}" alt="">`);
const vetrinaSlug = (v) => { const x = String(v || '').trim(); const m = x.match(/#\/c\/([A-Za-z0-9_-]{4,40})/); return m ? m[1] : /^[A-Za-z0-9_-]{4,40}$/.test(x) ? x : ''; };
// Un banner: logo (foto o video) + testo; se ha l'immagine grande, sta sopra a tutta larghezza.
// Con la vetrina il tocco apre il pin del negozio (offerta che si sblocca sul posto), altrimenti il link.
function adCard(a, tag = 'Sponsor', live = true) {
  const href = !live ? '' : a.vetrina_slug ? `href="#/c/${esc(a.vetrina_slug)}"` : a.link_url ? `href="${esc(a.link_url)}" target="_blank" rel="noopener sponsored"` : '';
  const el = live ? 'a' : 'div';
  return `<${el} class="adbanner${a.media_url ? ' wide' : ''}" style="background:${esc(a.color)}" ${href}>${a.media_url ? adMedia(a.media_url, 'admedia') : ''}
    <span class="adrow">${adMedia(a.image_url, 'adlogo')}<span class="adtxt"><b>${esc(a.title)}</b>${a.body ? `<span>${esc(a.body)}</span>` : ''}${a.vetrina_slug ? '<span class="advet">📍 Vetrina · scopri l\'offerta sul posto</span>' : ''}</span></span>
    <span class="adtag">${tag}</span></${el}>`;
}
async function drawAdSlot(box) {
  if (!box) return;
  let ads = [];
  try { ads = (await B.listAds()).filter(adLive); } catch { return; }
  if (!ads.length || !document.body.contains(box)) return;
  // Banner raggruppati per sito del link (es. tutti i libri su amazon.it = un gruppo): i gruppi si alternano.
  // Ogni giro: ogni gruppo compare tante volte quante le copie del suo pacchetto (Plus 2, Top 3), sparse nel giro.
  const grpOf = (a) => { if (a.vetrina_slug) return 'vet:' + a.id; try { return new URL(a.link_url).hostname.replace(/^www\./, ''); } catch { return 'nolink:' + a.id; } };
  const groups = {}; ads.forEach((a) => { (groups[grpOf(a)] = groups[grpOf(a)] || []).push(a); });
  const keys = Object.keys(groups);
  const weight = {}; keys.forEach((k) => { weight[k] = Math.max(...groups[k].map(adCopies)); });
  const shuffle = (arr) => { const b = arr.slice(); for (let k = b.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [b[k], b[j]] = [b[j], b[k]]; } return b; };
  const bags = {}; let queue = [], last = null;
  // copie distribuite in modo uniforme nel giro (non una dopo l'altra), con un inizio casuale per ognuno
  const round = () => {
    const slots = []; keys.forEach((k) => { const w = weight[k], r = Math.random() / w; for (let c = 0; c < w; c++) slots.push([r + c / w, k]); });
    const out = slots.sort((x, y) => x[0] - y[0]).map((x) => x[1]);
    for (let i = 1; i < out.length; i++) if (out[i] === out[i - 1]) { const j = out.findIndex((k, n) => n > i && k !== out[i] && out[n - 1] !== k && out[n + 1] !== out[i]); if (j > 0) [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  };
  const next = () => {
    if (!queue.length) { queue = round(); if (queue.length > 1 && queue[0] === last) queue.push(queue.shift()); }
    const key = queue.shift(); last = key;
    if (!bags[key] || !bags[key].length) bags[key] = shuffle(groups[key]);
    return bags[key].pop();
  };
  clearTimeout(adTimer);
  const show = (a, fade) => {
    const put = () => { if (!document.body.contains(box)) return; box.innerHTML = adCard(a); if (ads.length > 1) adTimer = setTimeout(step, adSecs(a) * 1000); };
    if (fade && box.firstElementChild) { box.firstElementChild.classList.add('fade'); setTimeout(put, 600); } else put();
  };
  const step = () => { if (!document.body.contains(box)) return; show(next(), true); };
  show(next(), false);
}

// ======================= AMMINISTRATORE =======================
async function viewAdmin(tab) {
  if (!(await B.isAdmin())) { app.innerHTML = '<div class="card center">Pagina riservata all\'amministratore. <a href="#/">Torna a Ubi</a></div>'; return; }
  if (tab === 'biglietti') return adminCardsPrint(location.hash.split('/')[3]);
  if (tab === 'segnalazioni') return adminReportsPage();
  const t = ['iscritti', 'curiosita', 'pin', 'negozi', 'guida', 'nfc', 'arte', 'sport', 'creator', 'fonti'].includes(tab) ? tab : 'banner';
  app.innerHTML = `<h1>⚙️ Amministrazione</h1>
    <div class="admtabs"><a class="btn ${t === 'banner' ? 'on' : 'ghost'}" href="#/admin/banner">📣 Banner</a><a class="btn ${t === 'iscritti' ? 'on' : 'ghost'}" href="#/admin/iscritti">👥 Iscritti</a><a class="btn ${t === 'pin' ? 'on' : 'ghost'}" href="#/admin/pin">📊 Pin</a><a class="btn ${t === 'curiosita' ? 'on' : 'ghost'}" href="#/admin/curiosita">🗺️ Curiosità</a><a class="btn ${t === 'negozi' ? 'on' : 'ghost'}" href="#/admin/negozi">🏪 Negozi</a><a class="btn ${t === 'guida' ? 'on' : 'ghost'}" href="#/admin/guida">📘 Guida</a><a class="btn ${t === 'nfc' ? 'on' : 'ghost'}" href="#/admin/nfc">🏷️ NFC</a><a class="btn ${t === 'arte' ? 'on' : 'ghost'}" href="#/admin/arte">🎨 Arte</a><a class="btn ${t === 'sport' ? 'on' : 'ghost'}" href="#/admin/sport">🏋️ Sport</a><a class="btn ${t === 'creator' ? 'on' : 'ghost'}" href="#/admin/creator">⭐ Creator</a><a class="btn ${t === 'fonti' ? 'on' : 'ghost'}" href="#/admin/fonti">🔗 Fonti</a></div>
    <div id="adm" style="margin-top:12px"><p class="muted center">Carico…</p></div>
    <p class="center"><a href="#/">Torna a Ubi</a></p>`;
  if (t === 'iscritti') return adminUsersTab($('#adm'));
  if (t === 'pin') return adminPinTab($('#adm'));
  if (t === 'curiosita') return adminSeedTab($('#adm'));
  if (t === 'negozi') return adminShopsTab($('#adm'));
  if (t === 'guida') { $('#adm').innerHTML = ADMIN_GUIDE; return; }
  if (t === 'nfc') return adminNfcTab($('#adm'));
  if (t === 'arte') return adminArtTab($('#adm'));
  if (t === 'sport') return adminArtTab($('#adm'), true);
  if (t === 'creator') return adminCreatorTab($('#adm'));
  if (t === 'fonti') return adminFontiTab($('#adm'));
  return adminAdsTab($('#adm'));
}
// ---------- NFC: adesivi (P..) e card (C..) con destinazione modificabile e tocchi contati ----------
const NFC_BASE = 'https://ubipin.it/#/nfc/';
async function adminNfcTab(box) {
  let list = [], shops = [];
  try { list = await B.adminNfcList(); } catch (err) { box.innerHTML = `<div class="msg err">${esc(errText(err))}<br>Hai lanciato il codice SQL degli NFC?</div>`; return; }
  try { shops = await B.adminBusinesses(); } catch { /* nessun negozio */ }
  const shopName = (id) => shops.find((b) => b.id === id)?.name || '';
  const dest = (t) => {
    if (!t.target) return '<span class="muted">⚪ Non ancora attivo</span>';
    const m = t.target.match(/^#\/cassa\/(.+)$/);
    if (m) return `🧾 Cassa · ${esc(shops.find((b) => String(b.cashier_token).toUpperCase() === m[1].toUpperCase())?.name || m[1])}`;
    const c = t.target.match(/^#\/c\/(.+)$/);
    if (c) return `📍 Pin ${esc(c[1])}`;
    return `🔗 ${esc(t.target.replace(/^https:\/\//, '').slice(0, 40))}`;
  };
  const row = (t) => `<div class="nfcrow" data-code="${esc(t.code)}"><div class="row" style="align-items:center">
      <b class="nfccode">${esc(t.code)}</b><span style="flex:1"><b>${esc(t.label || '')}</b>${t.business_id ? ` · ${esc(shopName(t.business_id))}` : ''}<br><span class="small">${dest(t)}</span></span>
      <span class="nfctaps" title="tocchi ultimi 30 giorni / totali"><b>${t.taps30}</b><small>30 gg</small><span class="muted small">${t.taps} tot.</span></span></div>
      <div class="row small" style="margin-top:6px"><button type="button" class="ghost" data-a="edit">✏️ Destinazione</button><button type="button" class="ghost" data-a="copy">📋 Copia link da scrivere</button></div><div class="nfcedit"></div></div>`;
  const sum30 = list.reduce((n, t) => n + t.taps30, 0);
  box.innerHTML = `<div class="card"><h2 style="margin-top:0">🏷️ NFC</h2>
      <p class="small">Su ogni adesivo o card scrivi <b>una volta sola</b> il suo link (es. <code>${NFC_BASE}P01</code>). Dove porta lo decidi qui e lo cambi quando vuoi. Ogni tocco viene contato.</p>
      <p class="small"><b>Come si scrive</b>: app <b>NFC Tools</b> → Scrivi → Aggiungi un record → URL → incolla il link → Scrivi → appoggia l'NFC. Poi <b>Altro → Imposta password</b> (così nessuno può riscriverlo). Non usare «Blocca»: è per sempre.</p>
      <p class="msg info small">Ultimi 30 giorni: <b>${sum30}</b> tocchi su ${list.filter((t) => t.target).length} NFC attivi.</p></div>
    <details class="card" open><summary><b>📱 Adesivi da bancone (P)</b> · ${list.filter((t) => t.code[0] === 'P').length}</summary>${list.filter((t) => t.code[0] === 'P').map(row).join('')}</details>
    <details class="card"><summary><b>💳 Card dei gestori (C)</b> · ${list.filter((t) => t.code[0] === 'C').length}</summary>${list.filter((t) => t.code[0] === 'C').map(row).join('')}</details>
    ${list.some((t) => !/^[PC]/.test(t.code)) ? `<details class="card"><summary><b>Altri</b></summary>${list.filter((t) => !/^[PC]/.test(t.code)).map(row).join('')}</details>` : ''}`;
  box.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const r = b.closest('.nfcrow'); if (!r) return;
    const t = list.find((x) => x.code === r.dataset.code);
    if (b.dataset.a === 'copy') { try { await navigator.clipboard.writeText(NFC_BASE + t.code); b.textContent = '✓ Copiato'; } catch { b.textContent = NFC_BASE + t.code; } return; }
    if (b.dataset.a !== 'edit') return;
    const ed = r.querySelector('.nfcedit');
    if (ed.innerHTML) { ed.innerHTML = ''; return; }
    const isCassa = /^#\/cassa\//.test(t.target || ''), isPin = /^#\/c\//.test(t.target || '');
    const kind = !t.target ? (t.code[0] === 'C' ? 'cassa' : 'pin') : isCassa ? 'cassa' : isPin ? 'pin' : 'link';
    ed.innerHTML = `<div class="card" style="margin:8px 0">
      <label>Nome (per te)</label><input data-k="label" maxlength="60" value="${esc(t.label || '')}" placeholder="Es. Pub La Lanterna · bancone">
      <label>Negozio (per sapere di chi sono i tocchi)</label><select data-k="biz"><option value="">—</option>${shops.map((s2) => `<option value="${esc(s2.id)}" ${s2.id === t.business_id ? 'selected' : ''}>${esc(s2.name)}</option>`).join('')}</select>
      <label>Dove porta</label><div class="seg" data-k="kind"><button type="button" data-v="pin">📍 Pin / vetrina</button><button type="button" data-v="cassa">🧾 Cassa</button><button type="button" data-v="link">🔗 Link</button><button type="button" data-v="off">⚪ Spento</button></div>
      <div data-k="pinbox"><label>Link del pin (es. la vetrina del negozio)</label><input data-k="pin" placeholder="https://ubipin.it/#/c/…" value="${isPin ? 'https://ubipin.it/' + esc(t.target) : ''}"></div>
      <div data-k="cassabox"><label>Cassa del negozio</label><select data-k="cassa">${shops.map((s2) => `<option value="${esc(s2.cashier_token)}" ${isCassa && t.target.toUpperCase().endsWith(String(s2.cashier_token).toUpperCase()) ? 'selected' : ''}>${esc(s2.name)}</option>`).join('')}</select></div>
      <div data-k="linkbox"><label>Link (https)</label><input data-k="link" placeholder="https://…" value="${kind === 'link' ? esc(t.target) : ''}"></div>
      <div class="row"><button type="button" data-k="save">Salva</button><button type="button" class="ghost" data-k="test">↗ Prova</button></div><div data-k="m"></div></div>`;
    const q = (k) => ed.querySelector(`[data-k="${k}"]`);
    let k2 = kind;
    const show = () => { [...q('kind').children].forEach((x) => x.classList.toggle('on', x.dataset.v === k2)); q('pinbox').hidden = k2 !== 'pin'; q('cassabox').hidden = k2 !== 'cassa'; q('linkbox').hidden = k2 !== 'link'; };
    q('kind').onclick = (ev) => { const x = ev.target.closest('button'); if (x) { k2 = x.dataset.v; show(); } };
    show();
    const targetOf = () => {
      if (k2 === 'off') return '';
      if (k2 === 'cassa') { if (!q('cassa').value) throw new Error('Prima crea il negozio in 🏪 Negozi.'); return '#/cassa/' + q('cassa').value; }
      if (k2 === 'pin') { const m = q('pin').value.trim().match(/#\/c\/([A-Za-z0-9_-]{4,40})/) || q('pin').value.trim().match(/^([A-Za-z0-9_-]{4,40})$/); if (!m) throw new Error('Incolla il link del pin (https://ubipin.it/#/c/…).'); return '#/c/' + m[1]; }
      const u = q('link').value.trim(); if (!/^https:\/\//.test(u)) throw new Error('Il link deve iniziare con https://'); return u;
    };
    q('test').onclick = () => { try { const tg = targetOf(); if (tg) window.open(tg.startsWith('#') ? location.pathname + tg : tg, '_blank', 'noopener'); } catch (err) { msg(q('m'), errText(err)); } };
    q('save').onclick = async () => {
      try {
        let biz = q('biz').value;
        if (k2 === 'cassa' && !biz) biz = shops.find((s2) => s2.cashier_token === q('cassa').value)?.id || '';
        await B.adminNfcSave({ code: t.code, label: q('label').value.trim(), target: targetOf(), business_id: biz });
        adminNfcTab(box);
      } catch (err) { msg(q('m'), errText(err)); }
    };
  };
}

// ---------- Curiosità: pin pronti (testo nostro + foto libere da Wikimedia Commons) ----------
const WIKI = 'https://it.wikipedia.org/w/api.php', COMMONS = 'https://commons.wikimedia.org/w/api.php';
const wget = async (base, params) => {
  const u = new URL(base); Object.entries({ format: 'json', origin: '*', ...params }).forEach(([k, v]) => u.searchParams.set(k, v));
  const r = await fetch(u); if (!r.ok) throw new Error('Wikipedia non risponde'); return r.json();
};
const metres = (a, b, c, d) => { const R = 6371000, r = Math.PI / 180, x = (d - b) * r * Math.cos(((a + c) / 2) * r), y = (c - a) * r; return Math.round(Math.hypot(x, y) * R); };
const stripHtml = (h) => { const d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').replace(/\s+/g, ' ').trim(); };
async function wikiPage(item) {
  const props = { action: 'query', prop: 'coordinates|pageimages', piprop: 'name', redirects: 1 };
  let j = await wget(WIKI, { ...props, titles: item.wiki });
  let pg = Object.values(j.query?.pages || {})[0];
  let viaSearch = false;
  if ((!pg || pg.missing !== undefined) && item.search) {
    j = await wget(WIKI, { ...props, generator: 'search', gsrsearch: item.search, gsrlimit: 1 });
    pg = Object.values(j.query?.pages || {})[0]; viaSearch = true;
  }
  if (!pg || pg.missing !== undefined) return { page: null };
  return { page: pg.title, viaSearch, coord: pg.coordinates?.[0] || null, image: pg.pageimage || null };
}
async function commonsPhoto(name) {
  const j = await wget(COMMONS, { action: 'query', titles: 'File:' + name, prop: 'imageinfo', iiprop: 'url|extmetadata', iiurlwidth: 1600 });
  const ii = Object.values(j.query?.pages || {})[0]?.imageinfo?.[0];
  if (!ii) return null;   // foto non presente su Commons: non la uso
  const m = ii.extmetadata || {};
  const lic = stripHtml(m.LicenseShortName?.value);
  if (!/^(cc|public domain|pd|pubblico dominio)/i.test(lic)) return null;   // solo licenze libere
  return { url: ii.thumburl || ii.url, page: ii.descriptionurl, credit: `Foto: ${stripHtml(m.Artist?.value) || 'autore su Wikimedia Commons'}, ${lic}, via Wikimedia Commons` };
}
// Posizione da OpenStreetMap (Nominatim): una richiesta al secondo, come chiede il servizio
let osmLast = 0;
async function osmFind(q) {
  let cache = {}; try { cache = JSON.parse(localStorage.getItem('ubi_osm_cache') || '{}'); } catch { /* niente cache */ }
  if (q in cache) return cache[q];
  const res = await osmFetch(q);
  cache[q] = res; try { localStorage.setItem('ubi_osm_cache', JSON.stringify(cache)); } catch { /* pazienza */ }
  return res;
}
async function osmFetch(q) {
  const wait = 1100 - (Date.now() - osmLast); if (wait > 0) await new Promise((r) => setTimeout(r, wait));
  osmLast = Date.now();
  const u = new URL('https://nominatim.openstreetmap.org/search'); u.searchParams.set('q', q); u.searchParams.set('format', 'json'); u.searchParams.set('limit', '1'); u.searchParams.set('countrycodes', 'it');
  const r = await fetch(u, { headers: { 'Accept-Language': 'it' } }); if (!r.ok) return null;
  const j = await r.json(); return j[0] ? { lat: +j[0].lat, lng: +j[0].lon } : null;
}
// Altre foto libere su Commons: prima per nome del luogo, poi geotaggate vicino al punto
async function commonsCandidates(r) {
  const props = { prop: 'imageinfo', iiprop: 'url|extmetadata|mime', iiurlwidth: 400 };
  const take = (j) => Object.values(j.query?.pages || {}).sort((x, y) => (x.index || 0) - (y.index || 0)).map((pg) => {
    const ii = pg.imageinfo?.[0]; if (!ii || !/^image\/(jpeg|png|webp)/.test(ii.mime || '')) return null;
    const lic = stripHtml(ii.extmetadata?.LicenseShortName?.value);
    if (!/^(cc|public domain|pd|pubblico dominio)/i.test(lic)) return null;
    return { name: pg.title.replace(/^File:/, ''), thumb: ii.thumburl || ii.url };
  }).filter(Boolean);
  const out = []; const add = (list) => list.forEach((c) => { if (!out.some((o) => o.name === c.name)) out.push(c); });
  const q = (r.osm || `${r.title} ${r.town}`).replace(/,/g, ' ');
  try { add(take(await wget(COMMONS, { action: 'query', generator: 'search', gsrnamespace: 6, gsrsearch: `${q} filetype:bitmap`, gsrlimit: 8, ...props }))); } catch { /* niente */ }
  if (out.length < 3 && r.posOk) {
    try { add(take(await wget(COMMONS, { action: 'query', generator: 'geosearch', ggsnamespace: 6, ggscoord: `${r.lat}|${r.lng}`, ggsradius: 300, ggslimit: 8, ...props }))); } catch { /* niente */ }
  }
  // prima le foto il cui nome contiene parole del luogo (es. «Duomo», «Cantù»)
  const words = `${q} ${r.town}`.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(/[^a-z0-9]+/).filter((w) => w.length > 3 && !/^(chiesa|della|delle|dello|degli|santa|santo|santi|villa|piazza|palazzo|parco|museo|torre|via)$/.test(w));
  out.forEach((c) => { const n = c.name.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); c.score = words.filter((w) => n.includes(w)).length; });
  out.sort((a, b) => b.score - a.score);
  return out.slice(0, 6);
}
// prepara una curiosità: posizione da Wikipedia e foto candidate (la prima è la migliore)
async function seedPrep(it) {
  const r = { ...it, lat0: it.lat, lng0: it.lng, cands: [], pick: -1 };
  try {
    const w = it.wiki ? await wikiPage(it) : { page: null };
    const townPage = w.page && w.page.toLowerCase() === it.town.toLowerCase();
    if (w.coord && !townPage) { const d = metres(it.lat, it.lng, w.coord.lat, w.coord.lon); if (d < 1500) { r.lat = w.coord.lat; r.lng = w.coord.lon; r.posOk = true; } }
    r.page = townPage ? null : w.page;
    if (w.image && !townPage) r.cands.push({ name: w.image, thumb: null, score: 9 });
  } catch { /* resta senza */ }
  for (const c of await commonsCandidates(r)) if (!r.cands.some((o) => o.name === c.name)) r.cands.push(c);
  if (r.cands[0] && !r.cands[0].thumb) {
    const p = await commonsPhoto(r.cands[0].name).catch(() => null); if (p) r.cands[0].thumb = p.url; else r.cands.shift();
  }
  r.pick = r.cands.length && r.cands[0].score > 0 ? 0 : -1;   // nessuna foto che somigli al luogo: meglio solo testo
  return r;
}
async function seedTryOsm(r) {
  if (r.posOk || !r.osm) return;
  try { const o = await osmFind(r.osm); if (o && metres(r.lat0, r.lng0, o.lat, o.lng) < 4000) { r.lat = o.lat; r.lng = o.lng; r.posOk = true; r.posOsm = true; } } catch { /* approssimativa */ }
}
// crea il pin, o aggiunge la foto a quello già creato solo testo
async function seedSave(r) {
  let file = null, photo = null;
  if (r.pick >= 0) {
    photo = await commonsPhoto(r.cands[r.pick].name);
    if (photo) {
      const res = await fetch(photo.url);
      if (res.ok) file = new File([await fitImage(await res.blob(), 1600)], 'foto.jpg', { type: 'image/jpeg' }); else photo = null;
    }
  }
  const text = (photo ? `${r.text}\n\n${photo.credit} – ${photo.page}` : r.text).slice(0, 2000);
  if (r.old?.id) { if (file) await B.addPhoto(r.old, file, text); return !!file; }
  await seedTryOsm(r);
  await B.create({
    title: r.title, hint: r.hint, media_type: file ? 'photo' : 'text', file, text_body: text,
    lat: r.lat, lng: r.lng, radius: 80, source: 'coordinates', visibility: 'public', recipients: [],
    tags: [r.kind === 'lit' ? 'letteratura' : 'curiosità', (r.tag || r.town).toLowerCase().replace(/[^a-zà-ù0-9' ]/g, '').slice(0, 24)], replies_enabled: true,
  });
  return !!file;
}
// Foto per i pin curiosità delle città europee (12/12/2026): elenco già scelto in seed/foto-europa.json
async function euroPhotos(mineList) {
  const files = await (await fetch('./seed/foto-europa.json?v=' + Date.now())).json().catch(() => ({}));
  const todo = mineList.filter((c) => c.media_type === 'text' && (c.tags || []).includes('curiosità') && files[c.title]);
  const box = $('#eurobox');
  if (!box || !todo.length) return;
  box.innerHTML = `<p class="small">🌍 <b>${todo.length}</b> curiosità delle città europee sono senza foto.</p>
    <button class="accent full" id="eurogo">📷 Metti le foto ai pin europei</button><div id="euromsg"></div>`;
  $('#eurogo').onclick = async () => {
    const btn = $('#eurogo'); btn.disabled = true;
    let ok = 0, n = 0; const bad = [];
    for (const c of todo.filter((x) => x.media_type === 'text')) {
      msg($('#euromsg'), `${++n} di ${todo.length}: «${esc(c.title)}»… Lascia la pagina aperta.`, 'info');
      try {
        const photo = await commonsPhoto(files[c.title]);
        if (!photo) throw new Error('foto non disponibile');
        const res = await fetch(photo.url);
        if (!res.ok) throw new Error('foto non scaricata');
        const file = new File([await fitImage(await res.blob(), 1600)], 'foto.jpg', { type: 'image/jpeg' });
        const credit = `${photo.credit} – ${photo.page}`;
        const old = await B.textOf(c.id);
        await B.addPhoto(c, file, `${old.slice(0, 1998 - credit.length)}\n\n${credit}`);
        c.media_type = 'photo'; ok++;
      } catch (e) { bad.push(`${c.title}: ${errText(e)}`); }
      await new Promise((r) => setTimeout(r, 1200));   // Wikimedia limita le richieste troppo fitte
    }
    btn.disabled = false;
    msg($('#euromsg'), `Finito: ${ok} foto messe.${bad.length ? `<br>${bad.length} non riuscite, tocca di nuovo il pulsante: ${bad.map(esc).join(' · ')}` : ''}`, bad.length ? 'err' : 'ok');
  };
}
async function adminSeedTab(box) {
  box.innerHTML = '<div class="card"><p class="muted">Carico le curiosità…</p></div>';
  const items = await (await fetch('./seed/curiosita.json?v=' + Date.now())).json();
  const mineList = await B.listMine(); const mine = new Map(mineList.map((c) => [c.title, c]));
  const towns = [...new Set(items.map((i) => i.town))];
  const stat = (t) => { const its = items.filter((i) => i.town === t); const d = its.filter((i) => mine.has(i.title)); const txt = d.filter((i) => mine.get(i.title).media_type === 'text').length;
    return `${t} · ${d.length}/${its.length} creati${txt ? ` · ${txt} senza foto` : ''}`; };
  const noPhoto = mineList.filter((c) => c.media_type === 'text' && ((c.tags || []).includes('curiosità') || (c.tags || []).includes('letteratura'))).length;
  const isSeed = (c) => (c.tags || []).includes('curiosità') || (c.tags || []).includes('letteratura');
  const byTitle = new Map(); mineList.filter(isSeed).forEach((c) => { if (!byTitle.has(c.title)) byTitle.set(c.title, []); byTitle.get(c.title).push(c); });
  // per ogni titolo tengo il più vecchio (o quello con la foto) e segno gli altri come doppioni
  const dupList = [];
  for (const arr of byTitle.values()) if (arr.length > 1) {
    arr.sort((a, b) => (a.media_type === 'text') - (b.media_type === 'text') || a.created_at.localeCompare(b.created_at));
    dupList.push(...arr.slice(1));
  }
  const dupTitles = [...new Set(dupList.map((c) => c.title))];
  const dupNames = dupTitles.slice(0, 8).map((t) => `«${esc(t)}»`).join(', ') + (dupTitles.length > 8 ? ` e altri ${dupTitles.length - 8}` : '');
  box.innerHTML = `<div class="card"><p><b>${items.length}</b> curiosità in ${towns.length} comuni. Scegli un comune: cerco le foto libere su Wikimedia Commons e tu scegli quella giusta.</p>
    ${dupList.length ? `<p class="small">⚠️ Ci sono <b>${dupList.length}</b> pin doppi (stesso titolo creato più volte): ${dupNames}.</p>
    <button class="ghost full" id="seeddup">🧹 Elimina i doppioni (tengo il più vecchio)</button><div id="dupmsg"></div>` : ''}
    ${noPhoto ? `<p class="small">📷 Hai <b>${noPhoto}</b> curiosità già create senza foto: apri il loro comune, scegli una foto e premi «Aggiungi foto».</p>` : ''}
    <div id="eurobox"></div>
    <button class="accent full" id="seedauto">⚡ Fai tutto in automatico</button>
    <p class="muted small">Crea tutte le curiosità mancanti e aggiunge una foto a quelle già create senza, scegliendo da solo la foto più adatta. Lascia la pagina aperta: puoi interrompere e riprendere quando vuoi, riparte da dove era rimasto.</p><div id="automsg"></div>
    <p class="small" style="margin-top:14px">Oppure scegli tu le foto, comune per comune:</p>
    <select id="seedtown" class="full"><option value="">— scegli un comune —</option>${towns.map((t) => `<option value="${esc(t)}">${esc(stat(t))}</option>`).join('')}</select></div><div id="seedbox"></div>`;
  if ($('#seeddup')) $('#seeddup').onclick = async () => {
    const b = $('#seeddup');
    if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = `Conferma: elimino ${dupList.length} doppioni`; return; }
    b.disabled = true; let ok = 0; const bad = [];
    for (const c of dupList) { try { await B.remove(c); ok++; msg($('#dupmsg'), `Eliminati ${ok} di ${dupList.length}…`, 'info'); } catch (e) { bad.push(`${c.title}: ${errText(e)}`); } }
    msg($('#dupmsg'), `Eliminati ${ok} doppioni.${bad.length ? `<br>Non riusciti: ${bad.map(esc).join(' · ')}` : ''}`, bad.length ? 'err' : 'ok');
    setTimeout(() => adminSeedTab(box), 1500);
  };
  euroPhotos(mineList);
  $('#seedtown').onchange = () => { const t = $('#seedtown').value; if (t) seedTown(t); };
  let stop = false;
  $('#seedauto').onclick = async () => {
    const btn = $('#seedauto');
    if (btn.dataset.run) { stop = true; btn.textContent = 'Mi fermo dopo questa…'; return; }
    const todo = items.filter((it) => { const o = mine.get(it.title); return !o || o.media_type === 'text'; });
    if (!todo.length) return msg($('#automsg'), 'Tutto fatto: non ci sono curiosità da creare né pin senza foto.', 'ok');
    btn.dataset.run = '1'; btn.textContent = '⏸ Ferma'; stop = false;
    let done = 0, photos = 0; const bad = [], approx = [];
    const pool = []; let next = 0;
    const take = () => { while (pool.length < 4 && next < todo.length) { const it = todo[next++]; pool.push(seedPrep(it).then((r) => ({ it, r }))); } };
    take();   // la ricerca foto parte in anticipo, 4 alla volta
    while (pool.length && !stop) {
      const { it, r } = await pool.shift(); take();
      r.old = mine.get(it.title) || null;
      msg($('#automsg'), `${done + bad.length + 1} di ${todo.length}: ${esc(it.town)} – «${esc(it.title)}»…<br>Foto messe: ${photos}`, 'info');
      try {
        const hadOld = !!r.old?.id;
        const withPhoto = await seedSave(r);
        if (withPhoto) photos++;
        if (!hadOld) { mine.set(it.title, { media_type: withPhoto ? 'photo' : 'new' }); if (!r.posOk) approx.push(`${it.town}: ${it.title}`); }
        else if (withPhoto) r.old.media_type = 'photo';
        done++;
      } catch (e) { bad.push(`${it.title}: ${errText(e)}`); }
    }
    delete btn.dataset.run; btn.textContent = '⚡ Fai tutto in automatico';
    msg($('#automsg'), `${stop ? 'Fermato. ' : 'Finito! '}Lavorate ${done} curiosità, ${photos} con foto.${bad.length ? `<br>Non riuscite: ${bad.map(esc).join(' · ')}` : ''}${approx.length ? `<br>Posizione approssimativa (aprile e spostale con «Modifica»): ${approx.map(esc).join(' · ')}` : ''}`, bad.length ? 'err' : 'ok');
  };

  async function seedTown(town) {
    const sbx = $('#seedbox'); sbx.innerHTML = '<div class="card"><p class="muted">Cerco foto e posizioni…</p></div>';
    const rows = await Promise.all(items.filter((i) => i.town === town).map(async (it) => {
      const old = mine.get(it.title);
      if (old && old.media_type !== 'text') return { ...it, old, done: true, cands: [], pick: -1 };   // già creato con foto
      const r = await seedPrep(it); r.old = old; r.done = !!old;
      return r;
    }));
    const tryOsm = async (r) => {
      if (r.posOk || !r.osm) return;
      try { const o = await osmFind(r.osm); if (o && metres(r.lat0, r.lng0, o.lat, o.lng) < 4000) { r.lat = o.lat; r.lng = o.lng; r.posOk = true; r.posOsm = true; } } catch { /* approssimativa */ }
    };
    const thumbs = (r, i) => r.cands.length ? `<div class="row" style="flex-wrap:wrap;gap:6px;margin-top:6px">${r.cands.map((c, k) => `<img src="${esc(c.thumb)}" alt="" loading="lazy" data-r="${i}" data-k="${k}" style="height:82px;width:110px;max-width:110px;object-fit:cover;flex:0 0 auto;border-radius:8px;cursor:pointer;outline:${k === r.pick ? '4px solid var(--accent, #e4572e)' : 'none'};opacity:${k === r.pick ? 1 : .6}">`).join('')}
        <button type="button" class="ghost small" data-r="${i}" data-k="-1" style="width:auto;flex:0 0 auto;opacity:${r.pick < 0 ? 1 : .6}">${r.pick < 0 ? '✓ ' : ''}Senza foto</button></div>` : '<p class="muted small">Nessuna foto libera trovata su Wikimedia Commons.</p>';
    const draw = () => {
      sbx.innerHTML = `<div class="card"><p class="small">Tocca la foto che corrisponde davvero al luogo (le prime sono le più probabili). Le foto sono tutte con licenza libera; il credito viene messo sotto il testo.</p>
        <button class="accent full" id="seedgo">Crea i pin selezionati e aggiungi le foto scelte</button><div id="seedmsg"></div></div>
        ${rows.map((r, i) => `<div class="card seedrow">
          <label class="inline"><input type="checkbox" data-i="${i}" ${r.done && r.old.media_type !== 'text' ? 'disabled' : 'checked'}><span><b>${esc(r.title)}</b>${r.done ? (r.old.media_type === 'text' ? ' · <span class="muted">già creato, senza foto: aggiungo quella scelta</span>' : (r.old.media_type === 'new' ? ' · <span class="muted">appena creato (per aggiungere la foto ricarica la pagina)</span>' : ' · <span class="muted">già creato con foto</span>')) : ''}</span></label>
          ${r.done && r.old.media_type !== 'text' ? '' : thumbs(r, i)}
          ${r.done ? '' : `<p class="small">${r.posOk ? '✓' : r.osm ? '📍' : '⚠️'} <a href="https://www.openstreetmap.org/?mlat=${r.lat}&mlon=${r.lng}#map=18/${r.lat}/${r.lng}" target="_blank" rel="noopener">${r.lat.toFixed(5)}, ${r.lng.toFixed(5)}</a>${r.page ? ` · Wikipedia: ${esc(r.page)}` : ''}</p>`}
          <p class="muted small">${esc(r.hint)}</p></div>`).join('')}`;
      sbx.querySelectorAll('[data-k]').forEach((el) => { el.onclick = () => { const r = rows[+el.dataset.r]; r.pick = +el.dataset.k; const keep = [...sbx.querySelectorAll('input[data-i]')].map((x) => x.checked); draw(); sbx.querySelectorAll('input[data-i]').forEach((x, j) => { if (!x.disabled) x.checked = keep[j]; }); }; });
      $('#seedgo').onclick = go;
    };
    async function go() {
      const pick = [...sbx.querySelectorAll('input[data-i]:checked')].map((x) => rows[+x.dataset.i]).filter((r) => !r.done || r.pick >= 0);
      if (!pick.length) return msg($('#seedmsg'), 'Niente da fare: seleziona una curiosità (per quelle già create scegli una foto).');
      $('#seedgo').disabled = true; let ok = 0; const bad = [], made = [];
      for (const r of pick) {
        msg($('#seedmsg'), `«${r.title}» (${ok + bad.length + 1} di ${pick.length})…`, 'info');
        try {
          let file = null, photo = null;
          if (r.pick >= 0) {
            photo = await commonsPhoto(r.cands[r.pick].name); if (!photo) throw new Error('foto non disponibile');
            const res = await fetch(photo.url); if (!res.ok) throw new Error('foto non scaricabile');
            file = new File([await fitImage(await res.blob(), 1600)], 'foto.jpg', { type: 'image/jpeg' });
          }
          const text = (photo ? `${r.text}\n\n${photo.credit} – ${photo.page}` : r.text).slice(0, 2000);
          if (r.done) { await B.addPhoto(r.old, file, text); r.old.media_type = 'photo'; }
          else {
            await tryOsm(r);
            await B.create({
              title: r.title, hint: r.hint, media_type: file ? 'photo' : 'text', file, text_body: text,
              lat: r.lat, lng: r.lng, radius: 80, source: 'coordinates', visibility: 'public', recipients: [],
              tags: [r.kind === 'lit' ? 'letteratura' : 'curiosità', (r.tag || r.town).toLowerCase().replace(/[^a-zà-ù0-9' ]/g, '').slice(0, 24)], replies_enabled: true,
            });
            r.done = true; r.old = { media_type: file ? 'photo' : 'new' }; mine.set(r.title, r.old); made.push(r);
          }
          ok++;
        } catch (e) { bad.push(`${r.title}: ${errText(e)}`); }
      }
      const approx = made.filter((r) => !r.posOk).map((r) => r.title);
      draw();
      msg($('#seedmsg'), `Fatto: ${ok}.${bad.length ? ' Non riusciti: ' + bad.map(esc).join(' · ') : ''}${approx.length ? `<br>Posizione approssimativa, da spostare con «Modifica»: ${approx.map(esc).join(' · ')}` : ''}`, bad.length ? 'err' : 'ok');
      const opt = $('#seedtown').querySelector(`option[value="${CSS.escape(town)}"]`); if (opt) opt.textContent = stat(town);
    }
    draw();
  }
}
// File CSV con «;» (Excel italiano lo apre a colonne) e BOM per gli accenti
function downloadCsv(name, head, rows) {
  const q = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const lines = [head.map(q).join(';'), ...rows.map((r) => r.map(q).join(';'))];
  const blob = new Blob(['\ufeff' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.append(a); a.click(); a.remove();
}
async function adminPinTab(box) {
  let rows;
  try { rows = await B.adminPinStats(); }
  catch (e) { box.innerHTML = `<div class="card"><p class="msg err">Statistiche non disponibili: lancia su Supabase il file <b>supabase/migrations/20261119100000_statistiche_pin.sql</b>.</p></div>`; return; }
  const d = (x) => (x ? new Date(x).toLocaleDateString(LOC) : '');
  const tot = rows.reduce((a, r) => a + Number(r.sblocchi || 0), 0), nuovi = rows.reduce((a, r) => a + Number(r.nuovi_iscritti || 0), 0), aper = rows.reduce((a, r) => a + Number(r.aperture || 0), 0);
  let sortK = 'aperture';
  box.innerHTML = `<div class="card"><p><b>${rows.length}</b> pin pubblici o di cacce · <b>${aper}</b> aperture del link · <b>${tot}</b> sblocchi da altre persone · <b>${nuovi}</b> nuovi iscritti arrivati da un pin${aper ? ` (<b>${(nuovi / aper * 100).toFixed(1)}%</b> delle aperture)` : ''}</p>
    <button class="accent full" id="pxls">📥 Scarica per Excel</button>
    <p class="muted small">Sono numeri vostri, per il marketing: a un locale potete dire quante persone hanno sbloccato il suo pin e quante si sono iscritte arrivando da lì, senza dare nomi né email. «Nuovi iscritti» conta chi ha aperto il link del pin prima di registrarsi (dal 19/11/2026).</p></div>
    <div id="pshare"></div>
    <h3 style="margin-bottom:6px">🏆 Classifica dei pin</h3>
    <div class="chips" id="psort" style="margin-bottom:8px"><button class="chip on" data-k="aperture" type="button">👁 Più visti</button><button class="chip" data-k="sblocchi" type="button">🔓 Più sbloccati</button><button class="chip" data-k="nuovi_iscritti" type="button">➕ Più iscritti</button></div>
    <div class="card" style="overflow-x:auto" id="ptab"></div>`;
  const drawTab = () => {
    const sorted = [...rows].sort((a, b) => Number(b[sortK] || 0) - Number(a[sortK] || 0) || Number(b.aperture || 0) - Number(a.aperture || 0));
    const medal = (i) => (i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : i + 1);
    $('#ptab').innerHTML = `<table class="tbl"><tr><th>#</th><th>Pin</th><th>Autore</th><th>Aperture</th><th>Sblocchi</th><th>Nuovi iscritti</th><th>Codici dati / ritirati</th><th>Ultimo sblocco</th></tr>
      ${sorted.map((r, i) => `<tr><td>${medal(i)}</td><td><a href="#/c/${esc(r.slug)}">${esc(r.titolo)}</a>${r.caccia ? `<div class="small muted">${esc(`${r.caccia} · tappa ${r.tappa}`)}</div>` : ''}</td><td>${esc(r.autore || '')}</td><td>${sortK === 'aperture' ? '<b>' + Number(r.aperture || 0) + '</b>' : Number(r.aperture || 0)}</td><td>${sortK === 'sblocchi' ? '<b>' + r.sblocchi + '</b>' : r.sblocchi}</td><td>${sortK === 'nuovi_iscritti' ? '<b>' + r.nuovi_iscritti + '</b>' : r.nuovi_iscritti}</td>
        <td>${r.codici_dati == null ? '' : `${r.codici_dati} / ${r.codici_ritirati}`}</td><td>${d(r.ultimo_sblocco)}</td></tr>`).join('')}</table>`;
  };
  drawTab();
  B.adminShareStats().then((st) => {
    const el = $('#pshare'); if (!el || !st) return;
    const chs = st.channels || [], sum = (k) => chs.reduce((a, c) => a + (+c[k] || 0), 0);
    el.innerHTML = `<h3 style="margin-bottom:6px">📣 Condivisioni (traffico)</h3>
      <div class="card"><p><b>${fmtN(sum('open30'))}</b> persone hanno aperto un link condiviso negli ultimi 30 giorni · <b>${fmtN(sum('tap30'))}</b> tocchi sui pulsanti Condividi · in tutto <b>${fmtN(sum('open'))}</b> aperture.</p>
        <p class="small muted">Conta chi apre un link condiviso con i pulsanti di Ubi (WhatsApp, Facebook, TikTok, Telegram, Instagram, Altro), dal giorno della v.171. I link incollati a mano non hanno il canale e non entrano qui.</p>${shareBars(chs)}</div>
      <div id="pstrend"></div>
      ${(st.authors || []).length ? `<h3 style="margin-bottom:6px">🌟 Chi genera più condivisioni</h3><div class="card" style="overflow-x:auto"><table class="tbl"><tr><th>#</th><th>Chi</th><th>Aperture</th><th>Tocchi</th><th>Canale migliore</th></tr>
        ${st.authors.map((a, i) => `<tr><td>${i + 1}</td><td>${a.creator ? '⭐ ' : ''}${esc(a.name)}</td><td><b>${a.open}</b></td><td>${a.tap}</td><td>${esc(SHARE_CH[a.best] || '—')}</td></tr>`).join('')}</table><p class="small muted">⭐ = creator. Gli altri sono autori di pin (negozi, utenti).</p></div>` : ''}`;
    trendChart($('#pstrend'), st.days || [], [['open', 'Aperture da condivisioni', 'Opens from shares', '#e8743b'], ['tap', 'Tocchi su Condividi', 'Share taps', '#1f3a5f']]);
  }).catch(() => {});
  box.querySelectorAll('#psort [data-k]').forEach((b) => { b.onclick = () => { sortK = b.dataset.k; box.querySelectorAll('#psort [data-k]').forEach((x) => x.classList.toggle('on', x === b)); drawTab(); }; });
  $('#pxls').onclick = () => downloadCsv('statistiche-pin-ubi',
    ['Pin', 'Link', 'Autore', 'Email autore', 'Visibilità', 'Caccia', 'Tappa', 'Creato il', 'Sblocchi', 'Primo sblocco', 'Ultimo sblocco', 'Aperture del link', 'Nuovi iscritti dal pin', 'Codici dati', 'Codici ritirati'],
    rows.map((r) => [r.titolo, shareUrl(r.slug), r.autore, r.autore_email, r.visibilita === 'public' ? 'tutti' : r.visibilita, r.caccia || '', r.tappa ?? '', d(r.creato_il), r.sblocchi, d(r.primo_sblocco), d(r.ultimo_sblocco), Number(r.aperture || 0), r.nuovi_iscritti, r.codici_dati ?? '', r.codici_ritirati ?? '']));
}
async function adminUsersTab(box) {
  const rows = await B.adminUsers();
  const d = (x) => (x ? new Date(x).toLocaleDateString(LOC) : '');
  const bannedCount = rows.filter((r) => r.banned_at).length;
  box.innerHTML = `<div class="card"><p><b>${rows.length}</b> iscritti · <b>${rows.filter((r) => r.ubi_dating).length}</b> in Ubi Dating${bannedCount ? ` · <b>${bannedCount}</b> bannati` : ''}</p>
    <button class="accent full" id="xls">📥 Scarica per Excel</button><p class="muted small">Il file si apre con Excel, Numbers o Fogli Google.</p></div>
    <p class="muted small">Piano gratuito: 500 pin, 100 file, 10 video. Tocca «Gratis» per passare un utente a <b>Pro</b> (senza limiti), e viceversa.</p>
    <div class="card" style="overflow-x:auto"><table class="tbl"><tr><th>Email</th><th>Nome</th><th>Iscritto</th><th>Ultimo accesso</th><th>Dating</th><th>Pin</th><th>File</th><th>Piano</th><th>Azioni</th></tr>
    ${rows.map((r, i) => `<tr${r.banned_at ? ' style="opacity:.5"' : ''}><td>${esc(r.email)}${r.banned_at ? ' 🚫' : ''}</td><td>${esc(r.nome || '')}</td><td>${d(r.iscritto_il)}</td><td>${d(r.ultimo_accesso)}</td><td>${r.ubi_dating ? '💗' : ''}</td><td>${r.pin_creati}</td><td>${r.file_caricati ?? ''}</td>
      <td>${r.id ? `<button class="${r.piano === 'pro' ? 'accent' : 'ghost'} small" data-plan="${i}">${r.piano === 'pro' ? '⭐ Pro' : 'Gratis'}</button>` : ''}</td>
      <td style="white-space:nowrap">${r.id ? `<button class="ghost small danger-hover" data-ban="${i}" title="${r.banned_at ? 'Sbanna' : 'Banna'}">${r.banned_at ? '✅ Sbanna' : '🚫 Banna'}</button> <button class="ghost small danger-hover" data-del="${i}" title="Elimina tutti i pin">🗑 Pin</button>` : ''}</td></tr>`).join('')}</table></div>`;
  box.querySelectorAll('[data-plan]').forEach((b) => { b.onclick = async () => {
    const r = rows[+b.dataset.plan]; const to = r.piano === 'pro' ? 'free' : 'pro';
    b.disabled = true;
    try { await B.adminSetPlan(r.id, to); r.piano = to; b.textContent = to === 'pro' ? '⭐ Pro' : 'Gratis'; b.className = `${to === 'pro' ? 'accent' : 'ghost'} small`; }
    catch (e) { alert(e.message || e); }
    b.disabled = false;
  }; });
  box.querySelectorAll('[data-ban]').forEach((b) => { b.onclick = async () => {
    const r = rows[+b.dataset.ban];
    const isBanned = !!r.banned_at;
    if (!confirm(isBanned ? `Sbannare ${r.email}?` : `Bannare ${r.email}? I suoi pin verranno nascosti.`)) return;
    b.disabled = true;
    try {
      if (isBanned) { await B.adminUnbanUser(r.id); r.banned_at = null; b.textContent = '🚫 Banna'; }
      else { await B.adminBanUser(r.id); r.banned_at = new Date().toISOString(); b.textContent = '✅ Sbanna'; }
      b.closest('tr').style.opacity = r.banned_at ? '.5' : '';
      b.closest('tr').querySelector('td').innerHTML = esc(r.email) + (r.banned_at ? ' 🚫' : '');
    } catch (e) { alert(e.message || e); }
    b.disabled = false;
  }; });
  box.querySelectorAll('[data-del]').forEach((b) => { b.onclick = async () => {
    const r = rows[+b.dataset.del];
    if (!confirm(`Eliminare TUTTI i ${r.pin_creati} pin di ${r.email}? Azione irreversibile.`)) return;
    b.disabled = true;
    try {
      const n = await B.adminDeleteUserContent(r.id);
      r.pin_creati = 0; b.closest('tr').querySelectorAll('td')[5].textContent = '0';
      alert(`✓ Eliminati ${n} pin di ${r.email}.`);
    } catch (e) { alert(e.message || e); }
    b.disabled = false;
  }; });
  $('#xls').onclick = () => downloadCsv('iscritti-ubi',
    ['Email', 'Nome', 'Iscritto il', 'Ultimo accesso', 'Email confermata', 'Ubi Dating', 'Pin creati', 'File', 'Piano', 'Arrivato dal pin', 'Pin sbloccati', 'Bannato il'],
    rows.map((r) => [r.email, r.nome, d(r.iscritto_il), d(r.ultimo_accesso), r.email_confermata ? 'sì' : 'no', r.ubi_dating ? 'sì' : 'no', r.pin_creati, r.file_caricati ?? '', r.piano || 'free', r.arrivato_da_pin || '', r.pin_sbloccati ?? '', d(r.banned_at)]));
}
// Dal banner nasce un articolo del catalogo di un negozio: nome, descrizione e foto copiati (poi si vende dalla Cassa o va in una campagna)
async function bannerToGift(a, gbox) {
  let shops = [];
  try { shops = await B.adminBusinesses(); } catch (err) { gbox.innerHTML = `<div class="msg err small">${esc(errText(err))}</div>`; return; }
  if (!shops.length) { gbox.innerHTML = '<div class="msg info small">Prima crea il negozio in <a href="#/admin/negozi">🏪 Negozi</a>.</div>'; return; }
  const img = [a.image_url, a.media_url].find((u) => u && !isVidUrl(u)) || '';
  gbox.innerHTML = `<div class="card" style="margin-top:8px"><h3 style="margin-top:0">🎁 Nuovo regalo dal banner</h3>
    ${img ? `<img class="adthumb" src="${esc(img)}" alt="" style="max-height:70px">` : '<p class="muted small">Il banner non ha una foto (o ha solo un video): il regalo resta senza foto, puoi aggiungerla dopo dal catalogo.</p>'}
    <label>Nel catalogo del negozio</label><select data-k="to">${shops.map((o) => `<option value="${esc(o.id)}">${esc(o.name)}</option>`).join('')}</select>
    <label>Nome del regalo</label><input data-k="nm" maxlength="80" value="${esc(a.title)}">
    <label>Valore indicativo (es. 18 €)</label><input data-k="val" maxlength="40">
    <label>Descrizione</label><input data-k="mn" maxlength="300" value="${esc(a.body || '')}">
    <div class="row"><button type="button" data-a="giftok">🎁 Aggiungi al catalogo</button><button type="button" class="ghost" data-a="giftno">Annulla</button></div><div data-k="m"></div></div>`;
  const q = (k) => gbox.querySelector(`[data-k="${k}"]`);
  gbox.querySelector('[data-a="giftno"]').onclick = () => { gbox.innerHTML = ''; };
  gbox.querySelector('[data-a="giftok"]').onclick = async (e) => {
    if (!q('nm').value.trim()) return msg(q('m'), 'Scrivi il nome del regalo.');
    e.target.disabled = true;
    try {
      await B.adminItemSave({ id: '', business_id: q('to').value, name: q('nm').value.trim(), value_label: q('val').value.trim(), meaning: q('mn').value.trim(), image_url: img, active: true });
      const shop = shops.find((o) => o.id === q('to').value);
      gbox.innerHTML = `<div class="msg ok small">✓ «${esc(q('nm').value.trim())}» aggiunto al catalogo di <b>${esc(shop.name)}</b>: ora compare in «Vendi un regalo» nella sua Cassa e si può usare nelle campagne. <a href="#/admin/negozi">Apri i negozi</a></div>`;
    } catch (err) { msg(q('m'), errText(err)); e.target.disabled = false; }
  };
}
async function checkAdVideo(f) {
  if (f.size > 5 * 1024 * 1024) throw new Error('Il video è troppo pesante: massimo 5 MB (meglio 2–3 MB).');
  const d = await new Promise((res) => { const v = document.createElement('video'); v.preload = 'metadata'; v.muted = true;
    v.onloadedmetadata = () => res(v.duration); v.onerror = () => res(NaN); v.src = URL.createObjectURL(f); });
  if (!Number.isFinite(d)) throw new Error('Video non leggibile: usa un MP4.');
  if (d > 15.5) throw new Error(`Il video dura ${Math.round(d)} secondi: massimo 15 (meglio 5–10, gira a ripetizione).`);
  return f;
}
async function adminAdsTab(box) {
  const ads = await B.listAds();
  let editing = null;
  const st = { plan: 'base', copies: 1, seconds: 9, vet: false, logo: undefined, wide: undefined };   // undefined = non cambiato, null = tolto
  const seg = (id, items, key) => `<div class="seg" id="${id}">${items.map(([v, l]) => `<button type="button" data-v="${v}">${l}</button>`).join('')}</div>`;
  const shareOf = (a) => adCopies(a) * adSecs(a);
  const liveOthers = () => ads.filter((a) => adLive(a) && a.id !== editing);
  box.innerHTML = `<div class="card"><form id="af"><h2 id="aft">Nuovo banner</h2>
      <label for="at">Nome</label><input id="at" maxlength="60" required placeholder="Es. La Lanterna">
      <label for="ab">Testo breve</label><input id="ab" maxlength="120" placeholder="Es. Birre artigianali in centro">
      <label for="al">Link (sito, Instagram, mappa…)</label><input id="al" type="url" placeholder="https://…">
      <label for="ac">Colore di sfondo</label><input id="ac" type="color" value="#1f3a5f">
      <h2 style="margin-top:18px">Pacchetto</h2>
      <div class="adplanrow">${seg('aplan', Object.entries(ADPLANS).map(([k, x]) => [k, x.n]))}<button type="button" class="ghost" id="avetb">📍 Vetrina</button></div>
      <label>Tempo a schermo per passaggio</label>${seg('asec', [9, 15, 20, 30].map((x) => [x, x + ' s']))}
      <label>Copie nel giro (quante volte compare per ogni giro)</label>${seg('acop', [1, 2, 3].map((x) => [x, x === 1 ? '1 copia' : x + ' copie']))}
      <p class="msg info small" id="ashare"></p>
      <div id="avet" hidden class="card datingtips" style="background:#fff6ef;border-color:#f3cfb4"><b>📍 Vetrina</b>
        <p class="small">Il tocco sul banner apre il <b>pin vetrina</b> del negozio invece del link: l'offerta si sblocca solo dentro il negozio.</p>
        <label for="avs">Link del pin vetrina</label><input id="avs" placeholder="https://ubipin.it/#/c/…">
        <p class="muted small">Crea prima il pin con «Lascia un contenuto», nel negozio, con il tag <b>vetrina</b> (sulla mappa avrà l'icona 🏪). Poi incolla qui il suo link.</p></div>
      <h2 style="margin-top:18px">Immagini</h2>
      <label>Logo (quadrato): foto o video corto</label><input id="ai" type="file" accept="image/*,video/mp4,video/webm"><div id="aprev" class="adprev"></div>
      <label>Immagine grande sopra il testo (facoltativa, consigliata per Top): foto o video, formato 3:1</label><input id="aw" type="file" accept="image/*,video/mp4,video/webm"><div id="awprev" class="adprev"></div>
      <p class="muted small">Video: MP4 senza audio, 5–10 secondi (massimo 15), sotto i 3 MB. Gira da solo, a ripetizione.</p>
      <label for="ae">Scade il (facoltativo: il giorno dopo sparisce da solo)</label><input id="ae" type="date">
      <label class="inline"><input type="checkbox" id="aa" checked><span>Attivo (compare in home a rotazione)</span></label>
      <h2 style="margin-top:14px">Anteprima</h2><div id="aprevcard"></div>
      <div id="am"></div><div class="row"><button class="accent" type="submit" id="asave">Salva banner</button><button class="ghost" type="button" id="acancel" hidden>Annulla</button></div></form></div>
    <div id="alist">${ads.map((a) => {
      const tot = ads.filter(adLive).reduce((n, x) => n + shareOf(x), 0);
      const info = `${ADPLANS[a.plan]?.n || 'Base'} · ${adCopies(a)}× ${adSecs(a)} s${a.vetrina_slug ? ' · 📍 vetrina' : ''}${a.ends_on ? ` · scade il ${new Date(a.ends_on).toLocaleDateString(LOC)}` : ''}${adLive(a) && tot ? ` · ${Math.round(shareOf(a) / tot * 100)}% del tempo` : ''}`;
      return `<div class="card" data-id="${esc(a.id)}">${adCard(a, !a.active ? 'Spento' : adLive(a) ? 'Attivo' : 'Scaduto', false)}
      <p class="small muted" style="margin:6px 2px 0">${esc(info)}</p>
      <div class="actions"><button class="ghost" data-a="edit">✏️ Modifica</button><button class="ghost" data-a="toggle">${a.active ? '⏸ Spegni' : '▶️ Accendi'}</button><button class="danger" data-a="del">🗑</button></div>
      <button type="button" class="ghost full" data-a="gift" style="margin-top:6px">🎁 Trasforma in regalo</button><div class="giftbox"></div></div>`; }).join('') || '<div class="card center muted">Nessun banner. Crea il primo qui sopra (es. Chiara, La Lanterna).</div>'}</div>`;
  const old = () => ads.find((a) => a.id === editing);
  const cur = () => ({ title: $('#at').value.trim() || 'Nome del negozio', body: $('#ab').value.trim(), link_url: $('#al').value.trim(), color: $('#ac').value,
    plan: st.plan, copies: st.copies, seconds: st.seconds, vetrina_slug: st.vet ? vetrinaSlug($('#avs').value) || 'xxxx' : null,
    image_url: st.logo === undefined ? old()?.image_url || null : st.logo && st.logo.url, media_url: st.wide === undefined ? old()?.media_url || null : st.wide && st.wide.url });
  const refresh = () => {
    [['#aplan', st.plan], ['#asec', st.seconds], ['#acop', st.copies]].forEach(([id, v]) => [...$(id).children].forEach((b) => b.classList.toggle('on', b.dataset.v === String(v))));
    $('#avetb').classList.toggle('on', st.vet); $('#avet').hidden = !st.vet;
    const others = liveOthers(), mine = st.copies * st.seconds, tot = others.reduce((n, x) => n + shareOf(x), 0) + mine;
    $('#ashare').innerHTML = `Compare <b>${st.copies} ${st.copies === 1 ? 'volta' : 'volte'}</b> per giro, <b>${st.seconds} secondi</b> ogni volta. Con ${others.length ? `gli altri ${others.length} banner attivi` : 'nessun altro banner attivo'}: visibile circa il <b>${Math.round(mine / tot * 100)}%</b> del tempo${others.length ? `, ritorna ogni ~${Math.max(st.seconds, Math.round(tot / st.copies))} s` : ''}.`;
    $('#aprevcard').innerHTML = adCard(cur(), 'Sponsor', false);
  };
  $('#aplan').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; st.plan = b.dataset.v; Object.assign(st, { copies: ADPLANS[st.plan].copies, seconds: ADPLANS[st.plan].seconds }); refresh(); };
  $('#asec').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.seconds = +b.dataset.v; refresh(); } };
  $('#acop').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.copies = +b.dataset.v; refresh(); } };
  $('#avetb').onclick = () => { st.vet = !st.vet; refresh(); };
  ['#at', '#ab', '#ac', '#avs'].forEach((id) => { $(id).oninput = refresh; });
  const pickMedia = (inp, key, prev, maxSide) => async () => {
    const f = inp.files[0]; if (!f) return; msg($('#am'), '');
    try {
      const blob = f.type.startsWith('video/') ? await checkAdVideo(f) : await fitImage(f, maxSide);
      st[key] = { blob, url: URL.createObjectURL(blob) + (f.type.startsWith('video/') ? '#.mp4' : '') };
      prev.innerHTML = `${adMedia(st[key].url, 'adthumb')}<button type="button" class="ghost small-btn">✕ Togli</button>`;
      prev.querySelector('button').onclick = () => { st[key] = null; inp.value = ''; prev.innerHTML = ''; refresh(); };
      refresh();
    } catch (err) { inp.value = ''; msg($('#am'), errText(err)); }
  };
  $('#ai').onchange = pickMedia($('#ai'), 'logo', $('#aprev'), 400);
  $('#aw').onchange = pickMedia($('#aw'), 'wide', $('#awprev'), 1200);
  const showOld = (a) => {
    [['#aprev', a?.image_url, 'logo', '#ai'], ['#awprev', a?.media_url, 'wide', '#aw']].forEach(([id, u, key, inp]) => {
      $(id).innerHTML = u ? `${adMedia(u, 'adthumb')}<button type="button" class="ghost small-btn">✕ Togli</button>` : '';
      if (u) $(id).querySelector('button').onclick = () => { st[key] = null; $(inp).value = ''; $(id).innerHTML = ''; refresh(); };
    });
  };
  $('#acancel').onclick = () => adminAdsTab(box);
  $('#af').onsubmit = async (e) => {
    e.preventDefault();
    const slug = st.vet ? vetrinaSlug($('#avs').value) : null;
    if (st.vet && !slug) return msg($('#am'), 'Incolla il link del pin vetrina (es. https://ubipin.it/#/c/abc123) oppure togli la spunta Vetrina.');
    const btn = $('#asave'); btn.disabled = true; btn.textContent = 'Salvo…';
    try {
      const up = async (key, field) => (st[key] === undefined ? old()?.[field] || null : st[key] ? await B.uploadAdMedia(st[key].blob) : null);
      const image_url = await up('logo', 'image_url'), media_url = await up('wide', 'media_url');
      await B.saveAd({ id: editing, title: $('#at').value.trim(), body: $('#ab').value.trim(), link_url: $('#al').value.trim(), color: $('#ac').value, active: $('#aa').checked,
        image_url, media_url, plan: st.plan, copies: st.copies, seconds: st.seconds, vetrina_slug: slug, ends_on: $('#ae').value || null, sort: old()?.sort || 0 });
      adminAdsTab(box);
    } catch (err) { msg($('#am'), errText(err)); btn.disabled = false; btn.textContent = 'Salva banner'; }
  };
  $('#alist').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const a = ads.find((x) => x.id === b.closest('.card').dataset.id); if (!a) return;
    try {
      if (b.dataset.a === 'edit') {
        editing = a.id; $('#at').value = a.title; $('#ab').value = a.body || ''; $('#al').value = a.link_url || ''; $('#ac').value = a.color; $('#aa').checked = a.active;
        $('#ae').value = a.ends_on || ''; $('#avs').value = a.vetrina_slug ? `https://ubipin.it/#/c/${a.vetrina_slug}` : '';
        Object.assign(st, { plan: ADPLANS[a.plan] ? a.plan : 'base', copies: adCopies(a), seconds: adSecs(a), vet: !!a.vetrina_slug, logo: undefined, wide: undefined });
        showOld(a); refresh();
        $('#aft').textContent = 'Modifica banner'; $('#acancel').hidden = false; window.scrollTo(0, 0); return;
      }
      if (b.dataset.a === 'gift') return bannerToGift(a, b.closest('.card').querySelector('.giftbox'));
      if (b.dataset.a === 'giftok' || b.dataset.a === 'giftno') return;
      if (b.dataset.a === 'toggle') { await B.saveAd({ ...a, active: !a.active }); return adminAdsTab(box); }
      if (b.dataset.a === 'del') {
        if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Conferma'; return; }
        await B.deleteAd(a.id); return adminAdsTab(box);
      }
    } catch (err) { alertIn(b.closest('.card'), errText(err)); }
  };
  refresh();
}


// ---------- Guida dell'amministratore (solo per l'admin: niente dati riservati, solo istruzioni) ----------
const ADMIN_GUIDE = `<div class="aguide">
<p class="muted small">La tua guida per gestire Ubi. Tocca un titolo per aprirlo.</p>
<details open><summary>1 · Il pannello</summary>
<p>Tutto si gestisce da <b>ubipin.it/#/admin</b>, visibile solo al tuo account.</p>
<table class="tbl"><tr><th>Scheda</th><th>A cosa serve</th></tr>
<tr><td>📣 Banner</td><td>Pubblicità in home: crea, modifica, accendi e spegni</td></tr>
<tr><td>👥 Iscritti</td><td>Elenco iscritti, piano Gratis/Pro, download per Excel</td></tr>
<tr><td>📊 Pin</td><td>🏆 Classifica dei pin (più visti, più sbloccati, più iscritti), aperture del link, sblocchi, nuovi iscritti (con % di conversione) e codici premio per ogni pin pubblico o di caccia. Sulla mappa il pulsante <b>📊 Mostra i numeri sui pin</b> (solo per te) scrive 👁 visualizzazioni e 🔓 sblocchi accanto a ogni pin; tutti vedono 🔥 sui pin molto aperti (da 5 sblocchi o 40 visualizzazioni) e i numeri nella scheda del pin. In cima alla scheda trovi anche <b>📣 Condivisioni (traffico)</b>: quante persone aprono i link condivisi, per canale (WhatsApp, Facebook, TikTok, Telegram, Instagram), l'andamento a 30 giorni e la classifica di <b>chi genera più condivisioni</b>, con i creator segnati ⭐ e il loro canale migliore. Creator e negozi vedono la stessa cosa solo per i propri pin</td></tr>
<tr><td>🗺️ Curiosità</td><td>Pin pronti dei comuni (testi + foto libere da Wikimedia)</td></tr>
<tr><td>🏪 Negozi</td><td>Clienti business: Cassa, catalogo, campagne regalo, biglietti, partner</td></tr>
<tr><td>⭐ Creator</td><td>Candidature dei creator: contatti, foto, città, attivazione della pagina pubblica, richieste di cambio città</td></tr>
<tr><td>🚩 Segnalazioni</td><td>Pin e profili segnalati dagli utenti: apri, valuta e tocca «Gestita». Se un utente ha più segnalazioni aperte lo vedi subito</td></tr></table>
<p class="small">Se una scheda dice che manca qualcosa, quasi sempre manca un pezzo di SQL su Supabase (sezione 8).</p></details>

<details><summary>2 · Aprire e gestire un negozio</summary>
<ol><li><b>Negozi → ＋ Nuovo negozio</b>: nome e indirizzo. Posizione: tocca <b>📍 Qui</b> quando sei nel negozio, oppure incolla lat/lng da Google Maps.</li>
<li>Facoltativi: telefono, link «Come acquistare», note solo per te.</li>
<li>Scegli il <b>PIN della Cassa</b> (4–8 cifre) e premi <b>Salva</b>.</li>
<li>Apri <b>📊 Cruscotto e Cassa → Copia link</b> e mandalo al negozio. Il PIN <b>a voce</b>, mai nello stesso messaggio.</li></ol>
<p><b>🏛️ Musei, fiere, eventi</b>: ogni realtà ha un <b>tipo</b> (Negozio, Museo, Fiera, Evento, Comune, Altro) e, se è uno stand o una sala, il livello <b>«dentro: …»</b> con il suo organizzatore. Si imposta in cima alla scheda e si salva con «Salva». L'organizzatore (per esempio la fiera) vede nel suo <b>Cruscotto</b> la somma di tutti gli stand e la tabella «Per stand e sale»; ogni stand vede solo i propri numeri. La Cassa dei regali compare solo per i negozi o per chi ha campagne e articoli.</p>
<p><b>📈 Cruscotto generale</b>: in cima a Negozi, tocca «Cruscotto generale»: totale di tutte le realtà, totale per tipo e dettaglio di ognuna (ultimi 30 giorni, solo conteggi).</p>
<p><b>📈 Grafici del negozio</b>: nella Cassa, sotto «Numeri», il negozio vede l'andamento degli ultimi 30 giorni (regali ritirati, sbloccati e attivati, sblocchi e aperture dei pin, nuovi iscritti, tocchi NFC; tocca il grafico per il giorno) e il <b>confronto tra campagne</b> con la percentuale di regali ritirati. Solo numeri, mai nomi o email dei clienti. Sono i dati da mostrare a un nuovo negozio o a uno sponsor.</p>
<p><b>🔗 Cassa collegata all'account</b>: se il titolare (o un dipendente) ha un account Ubi, gli basta aprire il link della Cassa da loggato e mettere il PIN una volta: compare «🔗 Collega la Cassa al tuo account» → <b>Collega</b>. Da quel momento nella sua home (e nel profilo) c'è il pulsante verde <b>🧾 Cassa · nome negozio</b> e la Cassa si apre senza PIN. Nella scheda del negozio, sezione 🧾 Cassa, vedi gli <b>account collegati</b> con <b>✕ Scollega</b>. Se sospendi il negozio, il pulsante sparisce a tutti; cambiare il PIN non scollega nessuno. Chi non ha un account usa la Cassa come sempre, con link e PIN.</p>
<table class="tbl"><tr><th>Comando</th><th>Cosa succede (non si cancella niente)</th></tr>
<tr><td>☑️ Area riservata attiva</td><td>Tolta: la Cassa dice «servizio sospeso». I regali già dati restano apribili</td></tr>
<tr><td>Attivo fino al</td><td>Dal giorno dopo si sospende da solo. ✕ toglie la data</td></tr>
<tr><td>Nascondi anche i doni</td><td>Casi gravi: i regali spariscono anche dalla mappa</td></tr>
<tr><td>Nuovo PIN → Salva PIN</td><td>Cambia il PIN (es. se un dipendente se ne va)</td></tr>
<tr><td>✏️ Modifica dati</td><td>Nome, indirizzo, posizione, telefono, note</td></tr></table>
<p><b>📍 Pin del negozio e clienti</b>: apri il negozio, sezione «📍 Pin del negozio e clienti», incolla il link del pin e tocca <b>Collega</b>. Da quel momento il pin mostra il logo del negozio (lo carichi nella sezione Partner), chi non è iscritto vede l'iscrizione personalizzata e chi lo sblocca risponde una volta a «Sei già cliente?». Nella stessa sezione vedi i totali: abituali, occasionali, nuovi. Nessun nome passa al negozio.</p>${videoBtn('a_clienti')}
<p><b>🎨 Colori e icone</b>: la <b>categoria</b> scelta nella sezione Partner decide i colori dei pin del negozio (Bar, Pub, Ristorante = giallo e nero; Garden, Fiorista = verde; Negozio = arancione). L'icona di ogni pin si sceglie nel pin stesso, «Icona sulla mappa». Il titolare vede i suoi numeri nella Cassa, riquadro «👥 I vostri clienti su Ubi».</p>
<p><b>⭐ Partner</b>: spunta «Mostra tra i partner» solo con il consenso del negozio, poi categoria, paese, frase, logo e sito → Salva. Compare in ubipin.it/#/business; se lo sospendi, sparisce da solo.</p>
<p class="small">Dopo 8 PIN sbagliati in 15 minuti la Cassa si blocca per 15 minuti.</p>${videoBtn('a_negozio')}</details>

<details><summary>3 · Catalogo e campagne regalo</summary>
<p><b>🛍️ Catalogo</b>: articoli con nome, valore, significato (es. dei fiori) e foto caricata dal telefono. Per ogni articolo: <b>Togli/Rimetti</b> (lo nasconde dalla Cassa), <b>⧉ Duplica</b> (copia nello stesso negozio o in un altro), <b>📷 Foto</b> (cambia la foto).</p>
<p><b>Dal banner al regalo</b>: in 📣 Banner, sotto ogni banner, <b>🎁 Trasforma in regalo</b> → scegli il negozio, aggiungi il valore → il banner diventa un articolo del suo catalogo (nome, descrizione e foto copiati).</p>
<ol><li><b>🎄 Campagne → ＋ Nuova campagna</b>: titolo e tema (Natale, Capodanno, San Valentino, Pasqua, Festa della mamma, Compleanno, Regalo).</li>
<li>Frase sul regalo, es. «Vieni a sbloccare il tuo regalo».</li>
<li>Date: «Si apre dal» e «Scade (incluso)», es. 1/12 → 8/1. Dopo la scadenza i regali spariscono e i codici non valgono più.</li>
<li>Area: tocca la mappa dove devono andare i clienti. Raggio 40–60 m nei garden; «Alberi sparsi in» = quanto si allargano sulla mappa.</li>
<li>Premi e quantità (es. 150 × Sconto 10%, 40 × Stella mignon): assegnati a caso, massimo 2000.</li>
<li><b>Crea la campagna</b> → pagina <b>🖨️ Biglietti</b>, 8 per A4: Stampa → Salva come PDF.</li></ol>
<p>Ogni campagna mostra doni, attivati, regalati, aperti, ritirati. <b>🖨️ Biglietti</b> per ristampare, <b>⏰ Cambia scadenza</b> per prorogare tutto.</p>
<p class="small">Premi a sorte = possibile concorso a premi: il negozio lo verifichi con il suo consulente.</p>${videoBtn('a_campagna')}</details>

<details><summary>4 · La Cassa (cosa spiegare al negozio)</summary>
<ul><li><b>Controlla un regalo</b>: il cliente mostra il codice di 6 caratteri → <b>Verifica</b>.
<ul><li>✓ Valido → consegna e <b>Segna come ritirato</b> (due tocchi)</li><li>🔒 Non ancora aperto → il cliente deve aprirlo stando nell'area</li>
<li>⏰ Scaduto → se vuole, <b>Proroga di 7 giorni</b></li><li>⚠️ Già ritirato → non va dato di nuovo</li></ul></li>
<li><b>Vendi un regalo</b> (bar, pub): il cliente paga al banco, il barista tocca l'articolo due volte → QR da inquadrare (vale 6 mesi) o «Manda su WhatsApp».</li>
<li><b>Numeri</b>: attivati, regalati, aperti, ritirati. <b>Esci dalla cassa</b> richiede di nuovo il PIN.</li></ul>
<p class="small">Per vendere servono posizione del negozio e almeno un articolo in catalogo. Ubi non incassa nulla.</p>
<p class="small">⚖️ <b>Concorsi a premio</b>: stesso regalo per tutti = omaggio; premi diversi a caso o «primi N» = concorso (DPR 430/2001, art. 2). Compendio completo con leggi, articoli e sanzioni: <a href="https://claude.ai/artifact/PJGBUdbAd17oGDmAuCmBFX" target="_blank" rel="noopener">documento normativo</a>. Spiegazione per i negozi: FAQ «⚖️ Regali, cacce al tesoro e concorsi a premio».</p>
<p class="small"><b>Video da mandare al negozio</b> (solo schermate della Cassa, niente amministrazione): collegarsi, vendere un regalo, controllare un codice. Link: <b>ubipin.it/video/Ubi-tutorial-cassa-negozio.mp4</b></p>${videoBtn('cassa')}</details>

<details><summary>5 · Banner pubblicitari</summary>
<ol><li><b>📣 Banner</b>: nome e testo breve.</li><li>Link: sito, Instagram, Maps, WhatsApp o Vinted.</li>
<li>Colore di sfondo e, se vuoi, <b>logo</b> (foto o video corto) e <b>immagine grande</b> 3:1 (foto o video, consigliata per Top).</li>
<li><b>Pacchetto</b>: Base (1 copia, 9 s), Plus (2 copie, 15 s), Top (3 copie, 20 s). Tempo e copie si cambiano anche a mano: sotto vedi la % di tempo che avrà.</li>
<li><b>📍 Vetrina</b> (facoltativa): incolla il link del pin vetrina del negozio; il tocco sul banner apre quel pin invece del link.</li>
<li><b>Scade il</b>: la fine del periodo pagato; il giorno dopo il banner sparisce da solo.</li>
<li>Lascia <b>Attivo</b> e premi <b>Salva banner</b>.</li></ol>
<p>Ogni banner: <b>✏️ Modifica</b>, <b>⏸ Spegni / ▶️ Accendi</b>, <b>Elimina</b> (due tocchi). Nell'elenco vedi pacchetto, scadenza e % del tempo. I banner con lo stesso sito del link (es. libri su Amazon) fanno gruppo e si alternano tra loro.</p>

<p class="small">Tanti banner insieme: chiedimi il comando SQL unico.</p>${videoBtn('a_banner')}</details>

<details><summary>5b · La vetrina del negozio</summary>
<p>Un <b>pin dentro il negozio</b>, collegato al suo banner: il banner fa venire voglia, la vetrina porta la persona sul posto. Esempio: Bar del Sorriso.</p>
<ol><li><b>Al bar</b>, dentro il locale: «Lascia un contenuto» → foto o video dell'offerta (es. «Mostra questo pin alla cassa: il secondo caffè è offerto da noi»).</li>
<li>Titolo «Caffè offerto al Bar del Sorriso», indizio «In piazza, di fronte alla chiesa», tag <b>vetrina</b>, visibile a <b>tutti</b>. Fissa nel luogo.</li>
<li>Copia il link del pin.</li>
<li><b>📣 Banner</b> → ✏️ Modifica il banner del Bar del Sorriso → accendi <b>📍 Vetrina</b> → incolla il link → Salva.</li></ol>
<p><b>Cosa vede l'utente</b>: il banner con «📍 Vetrina · scopri l'offerta sul posto»; il tocco apre la pagina del pin (mappa e indicazioni, offerta chiusa); sulla mappa l'icona 🏪; quando entra nel bar il pin si sblocca e mostra l'offerta alla cassa.</p>
<p><b>Cosa dici al negozio</b>: «Ogni mese ti dico quante persone sono entrate grazie a Ubi». Il numero è in <b>📊 Pin</b>: gli sblocchi della vetrina. L'offerta si cambia modificando il pin, il banner resta uguale.</p>
<p><b>Limite</b>: funziona sulla fiducia (alla cassa guardano il pin aperto; non c'è un controllo contro screenshot o ripetizioni). Va bene per offerte piccole. Per regali di valore usa le <b>campagne regalo</b> con codice unico e 🧾 Cassa.</p>
<p><b>Il percorso da proporre</b>: banner → vetrina per farli entrare → campagna regalo per Natale e le occasioni.</p></details>

<details><summary>5c · NFC: adesivi da bancone e card dei gestori</summary>
<p>Su ogni NFC si scrive <b>una sola volta</b> il suo link: adesivi <b>ubipin.it/#/nfc/P01 … P60</b>, card <b>ubipin.it/#/nfc/C01 … C20</b>. Dove portano lo decidi in <b>🏷️ NFC</b> e lo cambi quando vuoi, senza riscriverli.</p>
<ol><li><b>Scrivere</b>: app <b>NFC Tools</b> → Scrivi → Aggiungi un record → URL → incolla il link (in 🏷️ NFC c'è «📋 Copia link da scrivere») → Scrivi → appoggia l'NFC.</li>
<li><b>Proteggere</b>: NFC Tools → Altro → <b>Imposta password</b> (annotala). Mai «Blocca»: è per sempre.</li>
<li><b>Destinazione</b>: 🏷️ NFC → «✏️ Destinazione»: 📍 pin/vetrina del negozio (per gli adesivi), 🧾 Cassa del negozio (per le card), 🔗 link, oppure ⚪ spento.</li>
<li><b>Tocchi</b>: per ogni NFC vedi quelli degli ultimi 30 giorni e i totali. Da dire al negozio: «Questo mese 47 clienti hanno avvicinato il telefono al tuo bancone».</li></ol>
<p class="small">L'adesivo sul bancone porta alla <b>vetrina</b>: il cliente è già nel negozio, quindi la sblocca subito. Sull'espositore metti anche un QR con lo stesso link, per chi non ha l'NFC. iPhone: schermo sbloccato, avvicinare la parte alta del telefono.</p>${videoBtn('a_nfc')}${videoBtn('nfc')}</details>

<details><summary>5d · Ubi Arte: artisti e mostre</summary>
<ol><li><b>Admin → 🎨 Arte → ＋ Nuovo artista</b>: nome, frase breve, biografia, foto, tre opere in vetrina, social, link allo shop. Con l'email del suo account Ubi l'artista vede l'<b>anteprima</b> (apre le opere da lontano) e il suo <b>pannello</b>.</li>
<li><b>«Visibile al pubblico» solo dopo il consenso scritto dell'artista.</b> Prima la pagina e le mostre le vedete solo tu e lui.</li>
<li><b>＋ Mostra</b>: titolo, luogo, quante opere (20 già pronte, da 1 a 40), poi tocchi la mappa nel centro e scegli percorso, cerchio o linea, larghezza e rotazione.</li>
<li><b>Gestisci la mostra</b>: «Carica tutto insieme» (foto in ordine e schede .json) oppure «Modifica» su ogni opera; «＋ Aggiungi una postazione» / «− Togli l'ultima»; «🟢 Pubblica».</li>
<li><b>🌍 Clona la mostra</b>: stesse opere in un altro luogo del mondo, con rotazione e grandezza per adattarla allo spazio.</li>
<li><b>Kit .zip</b>: in «Carica tutto insieme → Foto delle opere» puoi scegliere direttamente lo zip con foto numerate (01, 02…) e schede .json: carica e compila tutto in un colpo.</li>
<li><b>🔗 Anteprima privata</b> (in Gestisci): link segreto che mostra tutte le opere da qualsiasi luogo, senza iscriversi, anche se la mostra non è pubblicata. Per l'artista, una galleria, uno sponsor. «Nuovo link» annulla il vecchio, «Disattiva» lo spegne.</li>
<li><b>Ingresso</b>: sulla mappa compare da solo il cartello «🖼️ Ingresso mostra», 20 m prima dell'opera 1; porta alla presentazione.</li>
<li><b>📰 Kit stampa</b>: nella scheda dell'artista, il link alla sua cartella stampa. Avviso <b>©</b> dell'artista automatico su opere, pagine e anteprima.</li>
<li><b>Pannello dell'artista</b>: sblocchi per mostra e per opera, commenti, recensioni pubbliche, nuovi iscritti, clic su social e shop, opere dal vivo, «Scarica la tabella per Excel».</li></ol></details>
<details><summary>5g · Ubi Sport: trainer e percorsi</summary>
<p class="small">Gemello di Ubi Arte con parole e colori da sport (verde e arancione): il trainer ha una <b>stazione</b> per ogni esercizio, con video, ripetizioni, livello e consiglio. Sulla mappa l'ingresso è il cartello verde <b>«Percorso sportivo»</b>.</p>
<ol><li><b>Le richieste</b>: il trainer compila <b>Ubi Sport › Candidati come trainer</b>; la richiesta arriva in <b>admin › 🏋️ Sport › Candidature dei trainer</b> (telefono, WhatsApp, email, social, stato e note).</li>
<li><b>Creare il trainer</b>: dalla candidatura tocca <b>🏋️ Crea il trainer</b> (oppure «Nuovo trainer» a mano), poi collega il suo account Ubi.</li>
<li><b>Accenderlo</b>: finché il profilo non è attivo, i suoi percorsi non compaiono a nessuno. Attivandolo lo approvi.</li>
<li><b>Il percorso</b>: lo crea il trainer da «Nuovo percorso»; in <b>Gestisci il percorso</b> lo pubblica (🟢 Pubblica) e mette il link dello shop.</li>
<li><b>Prime 5 gratis</b>: dalla sesta stazione, se c'è un link allo shop, compare l'avviso con «Vai allo shop». Senza link tutto è gratuito. Si fida del trainer e dell'utente: non c'è un controllo di pagamento.</li>
<li><b>Controllare i contenuti</b>: da amministratore puoi aprire <b>qualsiasi pin, anche nascosto e da lontano</b>; sulle stazioni usa <b>«👁 Guarda l'esercizio (anteprima)»</b>, che non conta come apertura. Serve per verificare che i video siano ammessi.</li>
<li><b>Inviare il percorso</b>: il link è ubipin.it/#/mostra/ seguito dal codice del percorso (si copia da «Condividi»). Il percorso di prova ha le prime 5 stazioni apribili da qualsiasi posto.</li>
<li><b>Guida e video</b>: «Guida e idee › Trainer e percorsi sportivi», con il video «Trainer: crea il tuo percorso».</li></ol></details>

<details><summary>5f · Creator</summary>
<p>Un creator (food blogger, viaggi, musica, sport…) si presenta dalla home con <b>⭐ Creator</b>. Per ogni nuova candidatura e per ogni richiesta di cambio città ricevi <b>un'email</b> con il pulsante per aprire il pannello; la trovi sempre in <b>Admin → ⭐ Creator</b>, dove in alto c'è <b>🏙️ Creator attivi per città</b> con il limite (Milano 30, Roma 60, Bergamo 20, le altre 10): puoi cambiarlo o aggiungerne uno scrivendo città e numero. È solo un avviso: se la città è piena ti chiede conferma prima di attivare, dove un numero accanto al titolo conta le candidature nuove e le richieste di cambio città.</p>
<ol><li><b>Leggi la scheda</b>: telefono, WhatsApp, email, social e presentazione. Contatta il creator.</li>
<li><b>Foto</b>: scegli il file e tocca <b>Salva</b>. <b>Città</b>: puoi correggerla tu in ogni momento (poi <b>Salva</b>).</li>
<li><b>✅ Attiva lo spazio</b>: nasce la pagina pubblica <b>ubipin.it/#/creator/nome</b>. Usa <b>👁 Pagina pubblica</b> per vederla e <b>📋 Copia il link</b> per darla al creator, che la mette nella bio dei social.</li>
<li><b>⏸️ Sospendi</b> toglie la pagina senza cancellare nulla; lo stato «Rifiutata» chiude la candidatura.</li>
<li><b>Cambio città</b>: il creator non può cambiarla da solo. La richiesta compare nella sua scheda con «Approva» e «Rifiuta», e ti avvisa se in quella città c'è già un altro creator attivo.</li>
<li><b>Follower</b>: il creator può indicare quanti ne ha su Instagram, TikTok, YouTube e Facebook (facoltativo, sono numeri suoi). Li vedi nella scheda, con il totale e i follower che ha su Ubi. Dopo aver visto uno screenshot delle sue statistiche spunta <b>Follower verificati ✓</b> e Salva: in pubblico compare «verificati da Ubi» al posto di «dichiarati dal creator». Se il creator cambia i numeri la verifica decade. I numeri sono pubblici solo se lo sceglie lui.</li>
<li><b>Percorsi gastronomici</b>: il creator attivo crea percorsi (tappe = suoi pin pubblici, in ordine, con una nota) dall'Area creator; la pagina del percorso ha mappa, tappe e link a Google Maps, e le condivisioni si contano come le altre. Non c'è un'approvazione: se sospendi il creator, i suoi percorsi spariscono.</li>
<li><b>Cruscotto del creator</b>: dalla sua pagina Creator tocca <b>📊 Il tuo cruscotto</b>. Vede follower su Ubi, visite alla pagina, nuovi iscritti arrivati dalla pagina e dai pin, aperture e sblocchi per ogni pin, i <b>grafici degli ultimi 30 giorni</b> (sblocchi, aperture, visite, nuovi follower, risposte: tocca il grafico per vedere il giorno) con la tabella giorno per giorno, una mini-curva per ogni pin e il link da copiare o condividere. Il pulsante <b>📄 Report mensile (PDF)</b> (anche nella Cassa dei negozi) apre un foglio con numeri e grafici degli ultimi 30 giorni: tocca «Salva come PDF» e, dal menu di stampa del telefono, condividilo o salvalo, per mostrarlo a un brand. Sono solo numeri, senza nomi né email: gli stessi che puoi mostrare a un brand.</li>
<li>Le collaborazioni a pagamento si segnalano con l'icona <b>ADV</b> del pin. Nelle note scrivi quello che ti serve: le vedi solo tu.</li></ol>
<p class="small">Il creator vede la pagina pubblica con foto, presentazione, social, pin e «Segui» con i follower, e il suo cruscotto con i numeri.</p></details>

<details><summary>5e · Scrittori e case editrici</summary>
<p>Uno scrittore (o una casa editrice) ha un <b>negozio gratuito</b> e lascia davanti alle librerie dei <b>pin con un breve video</b> e il link a un estratto del libro. Primo caso: Giunti.</p>
<ol><li><b>🏪 Negozi</b> → crea il negozio dello scrittore o della casa editrice (logo e nome) e dagli il link della Cassa, come negli altri negozi.</li>
<li><b>Il pin</b>: davanti alla libreria, «Lascia un contenuto» → <i>Galleria</i> con un video di max 60 s (il libro, l'autore, perché ha scritto quel soggetto). Titolo, indizio, tag <b>libri</b>, visibile a <b>tutti</b>, icona <b>Libro</b> 📖.</li>
<li><b>L'estratto</b>: nel campo del link inserisci l'indirizzo dell'anteprima: chi sblocca il pin trova «Apri il link».</li>
<li><b>Collega il pin al negozio</b> (🏪 Negozi → collega pin): compare il logo e conti le aperture.</li>
<li><b>Lo stesso video in altre città</b>: clona il pin e spostalo davanti a un'altra libreria.</li></ol>
<p><b>Cosa dici all'autore</b>: «Ogni mese ti dico quante persone hanno aperto l'anteprima». Il numero è in <b>📊 Pin</b>: aperture del link.</p>
<p><b>Attenzione</b>: l'estratto lo sceglie e lo carica l'autore o la casa editrice, che ne conservano i diritti. Un pin vicino a una libreria non significa un accordo con la libreria.</p></details>
<details><summary>6 · Cacce al tesoro</summary>
<ol><li><b>Profilo → Le mie cacce</b>: nome, premio, numero massimo di vincitori.</li>
<li>Tappa 1: pin nel punto di partenza, <b>senza risposta</b> se si apre solo arrivando (es. volantino con le regole).</li>
<li>Tappe dopo: <b>🧩 Risposta all'indovinello</b> (maiuscole e accenti non contano). L'indovinello sta nel contenuto della tappa prima.</li>
<li>Ogni tappa compare (forziere dorato) solo dopo la precedente. All'ultima, i primi N ricevono un codice unico.</li></ol>
<ul><li><b>✅ Verifica un codice premio</b> e <b>✓ Ritirato</b> sul vincitore</li><li><b>📊 Statistiche</b> di gioco</li>
<li><b>📤 Condividi la caccia</b>: link della tappa 1 con immagine e hashtag</li>
<li><b>📑 Duplica caccia</b>: tocchi dove va la nuova tappa 1, poi sistemi ogni tappa con Modifica</li></ul>
<p class="small">Per togliere la risposta: Modifica → spunta «Togli la password» (la casella vuota non basta).</p>${videoBtn('a_caccia')}</details>

<details><summary>7 · Iscritti, statistiche, curiosità</summary>
<p><b>👥 Iscritti</b>: Gratis/⭐ Pro cambia il piano (gratis 500 pin, 100 file, 10 video). 📥 Scarica per Excel.</p>
<p><b>📊 Pin</b>: sblocchi, nuovi iscritti dal pin, codici dati/ritirati. Numeri da mostrare ai locali, senza nomi né email.</p>
<p><b>🗺️ Curiosità</b>: «⚡ Fai tutto in automatico» crea i pin dei comuni con foto libere; lascia la pagina aperta.</p></details>

<details><summary>8 · Aggiornamenti, SQL e sicurezza</summary>
<ol><li><b>SQL</b>: Supabase → SQL Editor → incolla tutto → <b>Run</b> → «Success». Sempre prima dell'app che lo usa; aggiunge e non cancella.</li>
<li><b>App</b>: in alto compare la nuova versione; se vedi la vecchia, chiudi e riapri.</li>
<li>Chi usa l'app durante un aggiornamento continua con la vecchia finché non ricarica.</li></ol>
<ul><li>Mai condividere la chiave <b>service_role</b> di Supabase.</li><li>Mai incollare chiavi o password in chat (es. SMTP Brevo).</li>
<li>PIN delle Casse a voce; cambialo se un dipendente lascia.</li><li>Prima di cancellare dal database, chiedi: di solito basta spegnere o sospendere.</li></ul></details>

<details><summary>9 · Problemi frequenti</summary>
<table class="tbl"><tr><th>Problema</th><th>Soluzione</th></tr>
<tr><td>Versione vecchia</td><td>Chiudi e riapri la pagina</td></tr>
<tr><td>Non trova la posizione</td><td>iPhone: Privacy → Localizzazione → Safari → «Mentre usi l'app» (FAQ)</td></tr>
<tr><td>Nel negozio ma «ti mancano X m»</td><td>Aumenta il raggio (40–60 m garden, 25 m in paese)</td></tr>
<tr><td>Cassa: «PIN sbagliato»</td><td>Ricontrolla; dopo 8 errori aspetta 15 min o metti un PIN nuovo</td></tr>
<tr><td>Cassa: «servizio sospeso»</td><td>Rimetti la spunta o cambia «Attivo fino al»</td></tr>
<tr><td>«Regalo già preso»</td><td>Biglietto attivato da un altro account: il negozio ne dà uno nuovo</td></tr>
<tr><td>Tappa chiede la risposta</td><td>Modifica → «Togli la password»</td></tr>
<tr><td>Codice non trovato</td><td>Carattere letto male (B/8, O/0): ricontrollare</td></tr>
<tr><td>Scheda admin incompleta</td><td>Manca un SQL: chiedimelo</td></tr></table></details>

<details><summary>10 · Materiale per vendere</summary>
<ul><li><a href="#/business">Pagina per le attività</a> (servizi, video, PDF, partner, contatti)</li>
<li><a href="pdf/Ubi-presentazione-completa.pdf" target="_blank" rel="noopener"><b>PDF Presentazione completa</b></a> (11 pagine: tutto Ubi, banner con prezzi, vetrina)</li>
<li><a href="pdf/Ubi-per-le-attivita.pdf" target="_blank" rel="noopener">PDF Ubi per le attività</a></li>
<li>Campagne regalo: <a href="pdf/Ubi-campagne-regalo.pdf" target="_blank" rel="noopener">PDF</a> · <a href="video/Ubi-tutorial-campagne-regalo.mp4" target="_blank" rel="noopener">video</a></li>
<li>Regala una consumazione: <a href="pdf/Ubi-regala-una-consumazione.pdf" target="_blank" rel="noopener">PDF</a> · <a href="video/Ubi-tutorial-regala-una-consumazione.mp4" target="_blank" rel="noopener">video</a></li>
<li>Caccia al tesoro: <a href="pdf/Ubi-caccia-al-tesoro.pdf" target="_blank" rel="noopener">PDF</a> · <a href="video/Ubi-tutorial-caccia-al-tesoro.mp4" target="_blank" rel="noopener">video</a></li>
<li>Capsula del tempo: <a href="pdf/Ubi-capsula-del-tempo.pdf" target="_blank" rel="noopener">PDF</a> · <a href="video/Ubi-tutorial-capsula-del-tempo.mp4" target="_blank" rel="noopener">video</a></li>
<li><a href="pdf/Ubi-Company-Profile.pdf" target="_blank" rel="noopener"><b>PDF Company profile</b></a> (32 pagine: presentazione aziendale)</li>
<li><a href="pdf/Ubi-Kit-stampa-completo.pdf" target="_blank" rel="noopener"><b>PDF Kit stampa</b></a> (presentazione, team, locandina, volantino A5, cartello vetrina, cartoncini QR, biglietti da visita)</li>
<li>Banner: <a href="pdf/Ubi-banner-pubblicitario.pdf" target="_blank" rel="noopener">PDF</a> · Come si apre un pin: <a href="video/Ubi-tutorial-come-si-apre-un-pin.mp4" target="_blank" rel="noopener">video</a></li>
<li><a href="#/faq/negozi">FAQ per i negozi</a> · App in inglese: ubipin.it/?lang=en</li></ul>
<p><b>Incontro tipo:</b> video della campagna adatta, PDF stampato, crei il negozio davanti al cliente e gli mandi il link della Cassa; il PIN a voce.</p></details>
</div>`;

// ======================= INVITA UN AMICO (card con QR) =======================
const INVITE_URL = 'https://ubipin.it';
const INVITE_IMG = 'invito-ubi.png';
const INVITE_TEXT = L5('Ti presento Ubi: lascia foto, video e messaggi in un luogo, si aprono solo quando ci arrivi. Provala:',
  'Meet Ubi: leave photos, videos and messages in a place, they only open when you get there. Try it:',
  'Te presento Ubi: deja fotos, vídeos y mensajes en un lugar, se abren solo cuando llegas. Pruébala:',
  'Ich stelle dir Ubi vor: Hinterlasse Fotos, Videos und Nachrichten an einem Ort, sie öffnen sich nur, wenn du ankommst. Probier es aus:',
  'Je te présente Ubi : laisse des photos, des vidéos et des messages dans un lieu, ils ne s\'ouvrent que quand tu y arrives. Essaie :');
// ---------- Pulsanti social con icona: WhatsApp, Facebook, TikTok, Telegram, Instagram (+ menu del telefono)
const SOCIAL_SVG = {
  tt: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#111"/><path d="M13.2 5.5h2.1c.2 1.6 1.2 2.7 2.8 2.9v2.1c-1.1 0-2-.3-2.8-.8v4.6a3.9 3.9 0 1 1-3.9-3.9h.3v2.2a1.8 1.8 0 1 0 1.5 1.7z" fill="#25F4EE" transform="translate(-.5 -.4)"/><path d="M13.2 5.5h2.1c.2 1.6 1.2 2.7 2.8 2.9v2.1c-1.1 0-2-.3-2.8-.8v4.6a3.9 3.9 0 1 1-3.9-3.9h.3v2.2a1.8 1.8 0 1 0 1.5 1.7z" fill="#FE2C55" transform="translate(.5 .4)"/><path d="M13.2 5.5h2.1c.2 1.6 1.2 2.7 2.8 2.9v2.1c-1.1 0-2-.3-2.8-.8v4.6a3.9 3.9 0 1 1-3.9-3.9h.3v2.2a1.8 1.8 0 1 0 1.5 1.7z" fill="#fff"/></svg>',
  wa: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#25D366"/><path d="M12 5.2a6.8 6.8 0 0 0-5.9 10.2L5.2 18.8l3.5-.9A6.8 6.8 0 1 0 12 5.2z" fill="none" stroke="#fff" stroke-width="1.5"/><path d="M9.6 8.6c.2-.4.4-.4.6-.4h.4c.1 0 .3 0 .4.3l.6 1.4c.1.2 0 .4-.1.5l-.4.5c-.1.1-.1.3 0 .4.5.9 1.2 1.6 2.1 2.1.1.1.3.1.4 0l.5-.5c.1-.2.3-.2.5-.1l1.4.6c.2.1.3.3.2.5l-.1.5c-.1.5-.8 1-1.4 1-1 .1-2.6-.4-3.9-1.7S8.6 11 8.7 10c0-.6.6-1.2.9-1.4z" fill="#fff"/></svg>',
  fb: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#1877F2"/><path d="M13.4 19.5v-6h2l.3-2.4h-2.3V9.6c0-.7.2-1.2 1.2-1.2h1.2V6.3c-.2 0-1-.1-1.8-.1-1.8 0-3 1.1-3 3.1v1.8H9v2.4h2v6z" fill="#fff"/></svg>',
  x: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#000"/><path d="M7 6.5h3.1l2.5 3.4 2.9-3.4h1.3l-3.6 4.2 4.3 5.8h-3.1l-2.7-3.7-3.2 3.7H7.2l3.9-4.5z" fill="#fff"/></svg>',
  tg: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#26A5E4"/><path d="M5.5 11.6l11.6-4.5c.5-.2 1 .1.8.9l-2 9.3c-.1.6-.5.8-1 .5l-3-2.2-1.4 1.4c-.2.2-.3.3-.6.3l.2-3.1 5.6-5c.2-.2 0-.3-.3-.1L8.5 13.4l-3-.9c-.6-.2-.6-.6 0-.9z" fill="#fff"/></svg>',
  ig: '<svg viewBox="0 0 24 24"><defs><linearGradient id="igg" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#FEDA75"/><stop offset=".35" stop-color="#FA7E1E"/><stop offset=".6" stop-color="#D62976"/><stop offset=".85" stop-color="#962FBF"/><stop offset="1" stop-color="#4F5BD5"/></linearGradient></defs><circle cx="12" cy="12" r="12" fill="url(#igg)"/><rect x="6.5" y="6.5" width="11" height="11" rx="3.2" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="12" cy="12" r="2.7" fill="none" stroke="#fff" stroke-width="1.6"/><circle cx="15.3" cy="8.7" r=".8" fill="#fff"/></svg>',
  more: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="12" fill="#687385"/><circle cx="7.5" cy="12" r="1.5" fill="#fff"/><circle cx="12" cy="12" r="1.5" fill="#fff"/><circle cx="16.5" cy="12" r="1.5" fill="#fff"/></svg>',
};
// Condivisioni: il link condiviso porta il canale (?f=wa…) così contiamo chi lo apre da WhatsApp, Facebook ecc.
const SHARE_CH = { wa: 'WhatsApp', fb: 'Facebook', tt: 'TikTok', tg: 'Telegram', ig: 'Instagram', more: 'Altro' };
const withSrc = (url, ch) => { try { const u = new URL(url); u.searchParams.set('f', ch); return u.toString(); } catch { return url; } };
const shareRef = (url) => { try { const h = new URL(url).hash; const m = /^#\/(c|creator|percorso)\/([A-Za-z0-9_-]{1,50})/.exec(h); return m ? (m[1] === 'c' ? 'c:' : m[1] === 'creator' ? 'k:' : 'r:') + m[2] : 'o:'; } catch { return 'o:'; } };
// Percorso di iscrizione: ogni passo si conta una volta per visita, solo come numero (niente email, niente IP).
function funnelOnce(step) { try { if (sessionStorage.getItem('ubi_fn_' + step)) return; sessionStorage.setItem('ubi_fn_' + step, '1'); B.funnel(step); } catch { /* */ } }
// Link tracciati: ubipin.it/?s=codice. Si conta solo l'apertura (anonima); il codice resta nel telefono
// finché la persona si iscrive, poi viene collegato all'iscrizione (vedi ensureProfile).
function captureRefSource() {
  try {
    const c = (new URLSearchParams(location.search).get('s') || '').toLowerCase();
    if (!/^[a-z0-9-]{3,40}$/.test(c)) return;
    if (!store.get('ubi_src')) store.set('ubi_src', JSON.stringify({ c, t: Date.now() }));
    if (sessionStorage.getItem('ubi_srcc_' + c)) return; sessionStorage.setItem('ubi_srcc_' + c, '1');
    B.refClick(c);
  } catch { /* */ }
}
async function claimRefSource() {
  try {
    const raw = store.get('ubi_src'); if (!raw) return;
    const o = JSON.parse(raw);
    if (!o || !o.c || Date.now() - o.t > 7 * 864e5) { store.set('ubi_src', null); return; }
    await B.refClaim(o.c); store.set('ubi_src', null);
  } catch { /* */ }
}
function captureShareSource() {
  try {
    const f = new URLSearchParams(location.search).get('f'); if (!f || !SHARE_CH[f]) return;
    const ref = shareRef(location.href), k = 'ubi_fs_' + f + ref;
    if (sessionStorage.getItem(k)) return; sessionStorage.setItem(k, '1');
    B.trackShare('open', f, ref);
  } catch { /* */ }
}
function shareBars(chs) {
  const rows = Object.keys(SHARE_CH).map((k) => { const c = (chs || []).find((x) => x.channel === k) || {}; return { k, n: SHARE_CH[k], open30: +c.open30 || 0, tap30: +c.tap30 || 0, open: +c.open || 0, tap: +c.tap || 0 }; })
    .filter((r) => r.open || r.tap).sort((a, b) => b.open30 - a.open30 || b.tap30 - a.tap30);
  if (!rows.length) return `<p class="muted small">${T2('Ancora nessuna condivisione: appena qualcuno condivide un pin o la pagina con i pulsanti, compare qui.', 'No shares yet: as soon as someone shares a pin or the page with the buttons, it shows up here.')}</p>`;
  const mx = Math.max(1, ...rows.map((r) => Math.max(r.open30, r.tap30)));
  return `<div>${rows.map((r) => `<div style="margin:8px 0"><div class="small"><b>${r.n}</b> <span class="muted">· ${T2('aperture del link', 'link opens')} <b>${r.open30}</b> · ${T2('condivisioni toccate', 'share taps')} <b>${r.tap30}</b></span></div>
      <div style="height:10px;background:#efe9de;border-radius:5px;overflow:hidden"><div style="height:10px;width:${(r.open30 / mx) * 100}%;background:#e8743b;border-radius:5px"></div></div>
      <div style="height:6px;margin-top:3px;background:#efe9de;border-radius:3px;overflow:hidden"><div style="height:6px;width:${(r.tap30 / mx) * 100}%;background:#1f3a5f;border-radius:3px"></div></div></div>`).join('')}
    <p class="small muted"><span style="color:#e8743b">■</span> ${T2('persone che aprono il link (30 giorni)', 'people who open the link (30 days)')} · <span style="color:#1f3a5f">■</span> ${T2('tocchi sui pulsanti Condividi', 'taps on the Share buttons')}</p></div>`;
}
function socialButtons(url, text, card = { k: 'invite' }) {
  const u = (k) => encodeURIComponent(withSrc(url, k)), t = encodeURIComponent(text);
  const a = (k, href, label) => `<a class="soc" data-ch="${k}" href="${href}" target="_blank" rel="noopener" aria-label="${label}" title="${label}">${SOCIAL_SVG[k]}<span>${label}</span></a>`;
  return `<div class="socials" data-url="${esc(url)}" data-text="${esc(text)}" data-card="${esc(JSON.stringify(card))}">
    ${a('wa', `https://wa.me/?text=${t}%20${u('wa')}`, 'WhatsApp')}
    ${a('fb', `https://www.facebook.com/sharer/sharer.php?u=${u('fb')}`, 'Facebook')}
    <button type="button" class="soc" data-soc="tt" aria-label="TikTok" title="TikTok">${SOCIAL_SVG.tt}<span>TikTok</span></button>
    ${a('tg', `https://t.me/share/url?url=${u('tg')}&text=${t}`, 'Telegram')}
    <button type="button" class="soc" data-soc="ig" aria-label="Instagram" title="Instagram">${SOCIAL_SVG.ig}<span>Instagram</span></button>
    <button type="button" class="soc" data-soc="more" aria-label="Altro" title="Altro">${SOCIAL_SVG.more}<span>Altro</span></button>
  </div><div class="socmsg"></div>`;
}
// TikTok e Instagram non permettono di precompilare un post con un link: sul telefono apriamo il menu Condividi
// con testo, link e immagine-card (TikTok/Instagram la accettano), e copiamo comunque il messaggio intero.
const isPhone = () => /iphone|ipad|android/i.test(navigator.userAgent);
function bindSocials(root = document) {
  root.querySelectorAll('.socials').forEach((box) => {
    const url = box.dataset.url, text = box.dataset.text, out = box.nextElementSibling;
    let card = { k: 'invite' }; try { card = JSON.parse(box.dataset.card || '{}'); } catch { /* invito */ }
    let filePromise = null;
    const getFile = () => (filePromise = filePromise || cardFile(card, url));
    if (isPhone() && navigator.share) getFile();          // la prepariamo subito, così il tocco apre il menu senza attese
    box.onclick = async (e) => {
      const an = e.target.closest('a.soc[data-ch]'); if (an) { B.trackShare('tap', an.dataset.ch, shareRef(url)); return; }
      const b = e.target.closest('button[data-soc]'); if (!b) return;
      const ch = b.dataset.soc; B.trackShare('tap', ch, shareRef(url)); const lnk = withSrc(url, ch);
      const full = `${text} ${lnk}`;
      navigator.clipboard?.writeText(full).catch(() => {});
      const app_ = b.dataset.soc === 'tt' ? 'TikTok' : b.dataset.soc === 'ig' ? 'Instagram' : '';
      if (navigator.share && (isPhone() || b.dataset.soc === 'more')) {
        try {
          const file = await getFile();
          let data = { title: 'Ubi', text, url: lnk };
          if (file && navigator.canShare && navigator.canShare({ files: [file] })) data = { files: [file], text: `${text} ${lnk}` };   // vedi sopra: foto + link nel testo
          await navigator.share(data);
          if (app_) msg(out, `Messaggio e link copiati ✓ Su ${app_} incolla il testo nella descrizione o nel messaggio.`, 'ok');
          return;
        } catch (err) { if (err && err.name === 'AbortError') return; }
      }
      const where = b.dataset.soc === 'ig' ? `Su Instagram: crea una <b>storia</b> → sticker <b>Link</b> → incolla, oppure incolla nel messaggio.`
        : b.dataset.soc === 'tt' ? 'Su TikTok incollalo in un <b>messaggio</b>, nella <b>descrizione</b> del video o nella <b>bio</b>.'
        : 'Incollalo dove vuoi.';
      msg(out, `Messaggio e link copiati ✓ ${where}<br><span class="small">${esc(full)}</span>`, 'ok');
    };
  });
}
// Immagine da condividere: la card di Ubi per gli inviti, una card generata per i pin (titolo, indizio, QR del pin)
async function cardFile(card, url) {
  try {
    if (card && card.k === 'hunt') return await huntCardFile(card, url);
    if (!card || card.k !== 'pin') {
      const blob = await (await fetch(INVITE_IMG)).blob();
      return new File([blob], 'Ubi-card.png', { type: 'image/png' });
    }
    const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const g = cv.getContext('2d'); const F = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
    g.fillStyle = '#1f3a5f'; g.fillRect(0, 0, W, H);
    g.fillStyle = '#e8743b'; g.beginPath(); g.arc(W / 2, 300, 70, Math.PI, 0); g.lineTo(W / 2, 440); g.closePath(); g.fill();
    g.beginPath(); g.arc(W / 2, 300, 70, 0, Math.PI * 2); g.fill();
    g.fillStyle = '#1f3a5f'; g.beginPath(); g.arc(W / 2, 300, 26, 0, Math.PI * 2); g.fill();
    g.textAlign = 'center'; g.fillStyle = '#f0a27a'; g.font = `700 40px ${F}`;
    g.fillText(L5('UN RICORDO LASCIATO QUI', 'A MEMORY LEFT HERE', 'UN RECUERDO DEJADO AQUÍ', 'EINE ERINNERUNG, HIER HINTERLASSEN', 'UN SOUVENIR LAISSÉ ICI'), W / 2, 540);
    const wrap = (txt, font, maxW, maxLines) => {
      g.font = font; const words = String(txt).split(/\s+/); const lines = []; let cur = '';
      for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
      if (cur) lines.push(cur);
      if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] += '…'; }
      return lines;
    };
    let y = 650; g.fillStyle = '#ffffff';
    for (const l of wrap(card.title, `800 84px ${F}`, 900, 3)) { g.font = `800 84px ${F}`; g.fillText(l, W / 2, y); y += 100; }
    if (card.hint) { g.fillStyle = '#d6dde8'; for (const l of wrap(card.hint, `italic 400 44px ${F}`, 880, 3)) { g.font = `italic 400 44px ${F}`; g.fillText(l, W / 2, y + 10); y += 60; } }
    const m = qrMatrix(url), n = m.length, box = 520, cell = Math.floor((box - 60) / n), qs = cell * n, bx = (W - box) / 2, by = 1080;
    g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect ? g.roundRect(bx, by, box, box, 36) : g.rect(bx, by, box, box); g.fill();
    g.fillStyle = '#1f3a5f'; const ox = bx + (box - qs) / 2, oy = by + (box - qs) / 2;
    for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) g.fillRect(ox + c * cell, oy + r * cell, cell, cell);
    g.fillStyle = '#ffffff'; g.font = `700 46px ${F}`;
    g.fillText(L5('Si apre solo quando ci arrivi', 'It only opens when you get there', 'Solo se abre cuando llegas', 'Sie öffnet sich nur, wenn du ankommst', 'Il ne s\'ouvre que quand tu arrives'), W / 2, 1700);
    g.fillStyle = '#f0a27a'; g.font = `800 56px ${F}`; g.fillText('ubipin.it', W / 2, 1790);
    const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
    return blob ? new File([blob], 'Ubi-pin.png', { type: 'image/png' }) : null;
  } catch { return null; }
}

// Immagine della caccia: forziere dorato, nome, premio e QR della tappa 1
async function huntCardFile(card, url) {
  const W = 1080, H = 1920, cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const g = cv.getContext('2d'); const F = 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif';
  const bg = g.createLinearGradient(0, 0, 0, H); bg.addColorStop(0, '#2a1a05'); bg.addColorStop(1, '#5e3209'); g.fillStyle = bg; g.fillRect(0, 0, W, H);
  // forziere
  const cx = W / 2, top = 170;
  const gold = g.createRadialGradient(cx - 60, top + 80, 20, cx, top + 140, 260); gold.addColorStop(0, '#ffe58a'); gold.addColorStop(1, '#c98a10');
  g.fillStyle = gold; g.beginPath(); g.arc(cx, top + 150, 175, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#8a4b12'; g.beginPath(); g.moveTo(cx - 120, top + 150); g.quadraticCurveTo(cx - 120, top + 60, cx - 50, top + 60); g.lineTo(cx + 50, top + 60);
  g.quadraticCurveTo(cx + 120, top + 60, cx + 120, top + 150); g.closePath(); g.fill();
  g.fillStyle = '#a85d1a'; g.fillRect(cx - 120, top + 150, 240, 110);
  g.fillStyle = '#5e3209'; g.fillRect(cx - 120, top + 150, 240, 22);
  g.fillStyle = '#ffd96a'; g.fillRect(cx - 78, top + 64, 16, 196); g.fillRect(cx + 62, top + 64, 16, 196);
  g.fillRect(cx - 22, top + 140, 44, 56); g.fillStyle = '#5e3209'; g.fillRect(cx - 5, top + 160, 10, 20);
  g.textAlign = 'center'; g.fillStyle = '#ffd96a'; g.font = `800 50px ${F}`;
  g.fillText(L5('CACCIA AL TESORO', 'TREASURE HUNT', 'BÚSQUEDA DEL TESORO', 'SCHATZSUCHE', 'CHASSE AU TRÉSOR'), W / 2, 610);
  const wrap = (txt, font, maxW, maxLines) => {
    g.font = font; const words = String(txt || '').split(/\s+/); const lines = []; let cur = '';
    for (const w of words) { const t = cur ? `${cur} ${w}` : w; if (g.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t; }
    if (cur) lines.push(cur); if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] += '…'; } return lines;
  };
  let y = 720; g.fillStyle = '#ffffff';
  for (const l of wrap(card.title, `800 86px ${F}`, 940, 2)) { g.font = `800 86px ${F}`; g.fillText(l, W / 2, y); y += 100; }
  if (card.prize) {
    y += 10; g.fillStyle = '#ffe58a'; g.font = `700 44px ${F}`; g.fillText(L5('🎁 IN REGALO A CHI COMPLETA', '🎁 GIFT FOR FINISHERS', '🎁 DE REGALO PARA QUIEN LA COMPLETE', '🎁 GESCHENK FÜR ALLE, DIE ES SCHAFFEN', '🎁 OFFERT À CEUX QUI TERMINENT'), W / 2, y); y += 62;
    g.fillStyle = '#ffffff'; for (const l of wrap(card.prize, `600 50px ${F}`, 900, 2)) { g.font = `600 50px ${F}`; g.fillText(l, W / 2, y); y += 62; }
  }
  const m = qrMatrix(url), n = m.length, box = 480, cell = Math.floor((box - 56) / n), qs = cell * n, bx = (W - box) / 2, by = y + 90;
  g.fillStyle = '#ffffff'; g.beginPath(); g.roundRect ? g.roundRect(bx, by, box, box, 36) : g.rect(bx, by, box, box); g.fill();
  g.fillStyle = '#2a1a05'; const ox = bx + (box - qs) / 2, oy = by + (box - qs) / 2;
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (m[r][c]) g.fillRect(ox + c * cell, oy + r * cell, cell, cell);
  g.fillStyle = '#ffffff'; g.font = `700 46px ${F}`;
  g.fillText(card.steps > 1 ? L5(`${card.steps} tappe · parti dalla tappa 1`, `${card.steps} stages · start from stage 1`, `${card.steps} etapas · empieza por la etapa 1`, `${card.steps} Etappen · starte bei Etappe 1`, `${card.steps} étapes · commence par l'étape 1`) : L5('Si apre quando ci arrivi', 'It opens when you get there', 'Se abre cuando llegas', 'Es öffnet sich, wenn du ankommst', 'Il s\'ouvre quand tu arrives'), W / 2, by + box + 90);
  g.fillStyle = '#ffd96a'; g.font = `800 56px ${F}`; g.fillText('ubipin.it', W / 2, Math.min(H - 60, by + box + 180));
  const blob = await new Promise((res) => cv.toBlob(res, 'image/png'));
  return blob ? new File([blob], 'Ubi-caccia.png', { type: 'image/png' }) : null;
}

// Condivide l'invito con il menu del telefono (WhatsApp, Instagram, Messaggi, Telegram, email…)
async function shareInvite(dating = false, out = null) {
  const url = dating ? `${INVITE_URL}/#/dating` : INVITE_URL;
  const text = dating ? 'Ti presento Ubi Dating: biglietti lasciati nei luoghi del cuore, si aprono solo arrivando lì. Per maggiorenni.' : INVITE_TEXT;
  try {
    if (navigator.share) {
      let data = { title: dating ? 'Ubi Dating' : 'Ubi', text, url };
      if (!dating) {
        try {
          const blob = await (await fetch(INVITE_IMG)).blob();
          const file = new File([blob], 'Ubi-card.png', { type: 'image/png' });
          if (navigator.canShare && navigator.canShare({ files: [file] })) data = { ...data, files: [file] };
        } catch { /* senza immagine va bene lo stesso */ }
      }
      await navigator.share(data);
    } else {
      await navigator.clipboard.writeText(`${text} ${url}`);
      if (out) msg(out, 'Invito copiato: incollalo su WhatsApp o sui social.', 'ok');
    }
  } catch (err) { if (err && err.name !== 'AbortError' && out) msg(out, 'Condivisione non riuscita: usa il pulsante WhatsApp.'); }
}
// Riquadro "Invita un amico": Condividi (menu del telefono) + WhatsApp + card con QR
function inviteBox(dating = false) {
  const url = dating ? `${INVITE_URL}/#/dating` : INVITE_URL;
  const text = dating ? 'Ti presento Ubi Dating, per chi ama gli stessi luoghi:' : INVITE_TEXT;
  return `<div class="card invitebox"><b>📲 Invita un amico</b>
    <div class="row" style="margin-top:10px">
      <button type="button" class="accent" data-invite="${dating ? 'd' : 'u'}">📤 Condividi</button>
      ${dating ? '' : '<a class="btn ghost" href="#/invita">🔳 Card con QR</a>'}
    </div><div class="invmsg"></div>${socialButtons(url, text)}</div>`;
}
// Collega i pulsanti "Condividi" presenti nella pagina
function bindInvite(root = document) {
  bindSocials(root);
  root.querySelectorAll('[data-invite]').forEach((b) => {
    b.onclick = () => shareInvite(b.dataset.invite === 'd', b.closest('.invitebox')?.querySelector('.invmsg'));
  });
}
function viewInvite() {
  app.innerHTML = `
    <h1>📲 Invita un amico</h1>
    <p class="muted">Fagli inquadrare il QR con la fotocamera, oppure condividi la card.</p>
    <div class="invitecard"><img src="${INVITE_IMG}" alt="Card di Ubi con QR code per aprire ubipin.it"></div>
    <button class="full accent" id="share">📤 Condividi la card</button>
    <div class="row" style="margin-top:10px">
      <a class="btn" style="background:#25d366;border-color:#25d366" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`${INVITE_TEXT} ${INVITE_URL}`)}">WhatsApp</a>
      <button class="ghost" id="copy">Copia link</button>
      <a class="btn ghost" href="${INVITE_IMG}" download="Ubi-card.png">Salva immagine</a>
    </div>
    <div id="im"></div>
    <div class="card" style="margin-top:12px">${socialButtons(INVITE_URL, INVITE_TEXT)}</div>
    <div class="card small" style="margin-top:16px"><b>Vuoi la card nel Wallet?</b> Salva l'immagine, poi con un'app gratuita come <i>Pass2U Wallet</i> crea una card con QR <code>${INVITE_URL}</code> e aggiungila al Wallet.</div>
    <p class="center"><a href="#/">Torna a Ubi</a></p>`;
  $('#share').onclick = () => shareInvite(false, $('#im'));
  bindSocials(app);
  $('#copy').onclick = async () => {
    try { await navigator.clipboard.writeText(INVITE_URL); msg($('#im'), 'Link copiato ✓', 'ok'); }
    catch { msg($('#im'), INVITE_URL, 'info'); }
  };
}

// ======================= AMICI (con link di invito) =======================
const friendUrl = (code) => `${location.origin}${location.pathname}#/amico/${code}`;
const friendText = (name) => L5(
  `${name ? name + ': ' : ''}vieni su Ubi con me! Lasci un video, una foto o un messaggio in un luogo vero e si apre solo a chi ci arriva. È gratis. Apri il mio link e diventiamo amici:`,
  `${name ? name + ': ' : ''}join me on Ubi! You leave a video, a photo or a message in a real place and it only opens when someone gets there. It is free. Open my link and we become friends:`,
  `${name ? name + ': ' : ''}¡ven a Ubi conmigo! Dejas un vídeo, una foto o un mensaje en un lugar real y solo se abre para quien llega allí. Es gratis. Abre mi enlace y seremos amigos:`,
  `${name ? name + ': ' : ''}komm mit mir zu Ubi! Du hinterlässt ein Video, ein Foto oder eine Nachricht an einem echten Ort, und sie öffnet sich nur für den, der dort ankommt. Es ist kostenlos. Öffne meinen Link, und wir werden Freunde:`,
  `${name ? name + ' ' : ''}: viens sur Ubi avec moi ! Tu laisses une vidéo, une photo ou un message dans un vrai lieu et il ne s'ouvre que pour celui qui y arrive. C'est gratuit. Ouvre mon lien et nous devenons amis :`);

// Pagina che si apre dal link di invito di un amico: se non sei iscritto ti invita a farlo, poi l'amicizia nasce da sola
async function viewFriendInvite(code, user) {
  app.innerHTML = '<p class="muted center">Apro l\'invito…</p>';
  const name = await B.friendInviteInfo(code);
  if (!name) { app.innerHTML = `<div class="card center"><p style="font-size:44px;margin:0">🔗</p><h2>${T2('Invito non valido', 'Invalid invitation')}</h2><p class="muted">${T2('Il link è incompleto o non esiste più.', 'The link is incomplete or no longer exists.')}</p><a class="btn full accent" href="#/">${T2('Scopri Ubi', 'Discover Ubi')}</a></div>`; return; }
  if (!user) {
    setPending(location.hash);
    app.innerHTML = `<div class="giftpage th-regalo"><h1>👋 ${T2(`${esc(name)} ti invita su Ubi`, `${esc(name)} invites you to Ubi`)}</h1>
      <p>${T2('Con Ubi lasci un video, una foto o un messaggio in un luogo vero: si apre solo a chi ci arriva. È gratis.', 'With Ubi you leave a video, a photo or a message in a real place: it only opens when someone gets there. It is free.')}</p>
      <p>${T2(`Registrati e diventate amici subito.`, `Sign up and you become friends right away.`)}</p>
      <button class="full accent" id="flog" type="button">📍 ${T2('Registrati gratis', 'Sign up free')}</button></div>`;
    $('#flog').onclick = () => viewLogin();
    return;
  }
  const p = await ensureProfile();
  if (!p) { setPending(location.hash); return viewConsent(); }
  if (store.get('ubi_after_login') === location.hash) popPending();
  let r; try { r = await B.friendAccept(code); } catch (err) { app.innerHTML = `<div class="msg err">${errText(err)}</div>`; return; }
  const M = {
    ok: T2(`Tu e ${esc(r.name || '')} siete amici ✓`, `You and ${esc(r.name || '')} are friends ✓`),
    already: T2(`Siete già amici (${esc(r.name || '')}).`, `You are already friends (${esc(r.name || '')}).`),
    self: T2('Questo è il tuo link di invito: mandalo a un amico.', 'This is your own invitation link: send it to a friend.'),
    full: T2('Hai raggiunto il numero massimo di amici.', 'You reached the maximum number of friends.'),
  };
  app.innerHTML = `<div class="card center"><p style="font-size:44px;margin:0">${r.status === 'ok' || r.status === 'already' ? '🤝' : 'ℹ️'}</p>
    <h2>${M[r.status] || T2('Invito non valido', 'Invalid invitation')}</h2>
    <a class="btn full accent" href="#/amici">👥 ${T2('I miei amici', 'My friends')}</a>
    <a class="btn ghost full" style="margin-top:8px" href="#/">${T2('Vai alla mappa', 'Go to the map')}</a></div>`;
}

// Pulsante "Avvisa i miei amici": un'email a ciascun amico (max 100 al giorno, mai due volte per lo stesso pin)
const friendNotifyCard = () => `<div class="card"><button class="accent full" id="fnbtn" type="button">👥 ${T2('Avvisa i miei amici via email', 'Tell my friends by email')}</button><div id="fnmsg"></div></div>`;
function bindFriendNotify(slug) {
  const b = $('#fnbtn'); if (!b) return;
  b.onclick = async () => {
    b.disabled = true; msg($('#fnmsg'), T2('Invio in corso…', 'Sending…'), 'info');
    try {
      const r = await B.notifyFriends(slug);
      if (r.failed) return (b.disabled = false, msg($('#fnmsg'), T2('Alcune email non sono partite: riprova tra poco.', 'Some emails failed: try again soon.'), 'err'));
      msg($('#fnmsg'), r.sent ? T2(`✓ Avviso inviato a ${r.sent} amic${r.sent === 1 ? 'o' : 'i'}.`, `✓ Sent to ${r.sent} friend(s).`) : T2('Nessuna email nuova: nessun amico da avvisare, o già avvisati.', 'Nothing new to send.'), 'ok');
      if (r.limited) msg($('#fnmsg'), T2('Limite giornaliero raggiunto: gli altri domani.', 'Daily limit reached.'), 'info');
    } catch (err) { b.disabled = false; msg($('#fnmsg'), errText(err)); }
  };
}

// Pannello "Segnala": motivo breve e invio
function reportPanel(box, kind, slug, user) {
  box.innerHTML = `<div class="card"><b>🚩 ${T2('Cosa non va?', "What's wrong?")}</b>
    <textarea id="repwhy" rows="3" maxlength="500" placeholder="${T2('Spiega in poche parole (es. contenuto offensivo, falso, pericoloso)', 'Explain briefly')}"></textarea>
    <input id="replink" inputmode="url" placeholder="${T2('Link utile (facoltativo): https://…', 'Useful link (optional): https://…')}" style="margin-top:8px">
    <p class="muted small">${T2('Lo vede solo chi gestisce Ubi. Chi è segnalato non sa chi sei.', 'Only Ubi staff sees it. The reported person will not know who you are.')}</p>
    <div class="row"><button class="accent" id="repok" type="button">${T2('Invia', 'Send')}</button><button class="ghost" id="repno" type="button">${T2('Annulla', 'Cancel')}</button></div><div id="repout"></div></div>`;
  $('#repno').onclick = () => { box.innerHTML = ''; };
  $('#repok').onclick = async () => {
    const why = $('#repwhy').value.trim(); if (!why) return msg($('#repout'), T2('Scrivi almeno una parola.', 'Write a few words.'));
    const link = $('#replink').value.trim(); if (link && !/^https:\/\/\S+$/i.test(link)) return msg($('#repout'), T2('Il link deve iniziare con https://', 'The link must start with https://'));
    $('#repok').disabled = true;
    try { await B.reportCreate(kind, slug, user, why, link); box.innerHTML = `<div class="msg ok">${T2('Grazie, abbiamo ricevuto la segnalazione.', 'Thanks, we received your report.')}</div>`; }
    catch (err) { $('#repok').disabled = false; msg($('#repout'), errText(err)); }
  };
}

// Novità da chi seguo: pin recenti, con la distanza se il GPS è attivo
async function viewNews() {
  app.innerHTML = '<p class="muted center">Carico le novità…</p>';
  let list; try { list = await B.followFeed(); } catch (err) { app.innerHTML = `<div class="msg err">${errText(err)}</div>`; return; }
  const prevSeen = +store.get('ubi_news_seen') || 0; let flt = 'all';
  store.set('ubi_news_seen', String(Date.now()));
  const draw = (pos) => {
    const rows = list.filter((c) => flt === 'all' || (flt === 'fr' ? c.is_friend : !c.is_friend)).map((c) => ({ ...c, d: pos ? distanceM(pos.lat, pos.lng, c.lat, c.lng) : null, isNew: prevSeen && Date.parse(c.created_at) > prevSeen }));
    if (pos) rows.sort((a, b) => a.d - b.d);
    $('#nl').innerHTML = rows.length ? rows.map((c) => `<a class="card item pinrow" href="#/c/${esc(c.share_slug)}"><div class="ico">${badge(c.media_type)}</div>
      <div><div class="t">${c.isNew ? '<span class="pill">'+T2('Nuovo','New')+'</span> ' : ''}${esc(c.title)}</div><div class="meta">${c.is_friend ? '👥 ' : '⭐ '}<span translate="no">${esc(c.owner_name)}</span> · ${new Date(c.created_at).toLocaleDateString(LOC)}${c.d != null ? ' · ' + (c.d < 1000 ? Math.round(c.d) + ' m' : (c.d / 1000).toFixed(1) + ' km') + T2(' da te', ' away') : ''}</div></div></a>`).join('')
      : `<div class="card center muted">${T2('Nessuna novità negli ultimi 30 giorni. Qui trovi i pin dei tuoi amici e di chi segui.', 'Nothing new in the last 30 days.')}</div>`;
  };
  app.innerHTML = `<h1>⭐ ${T2('Novità da amici e seguiti', 'News from friends and people you follow')}</h1>
    <p class="muted small">${T2('I pin pubblici degli ultimi 30 giorni. Tocca «Vicino a me» per ordinarli per distanza.', 'Public pins from the last 30 days.')}</p>
    <div class="row" id="nflt" style="margin-bottom:8px"><button class="ghost small" data-f="all" type="button">${T2('Tutti', 'All')}</button><button class="ghost small" data-f="fr" type="button">👥 ${T2('Amici', 'Friends')}</button><button class="ghost small" data-f="fo" type="button">⭐ ${T2('Seguiti', 'Following')}</button></div>
    <button class="ghost full" id="nnear" type="button" style="margin-bottom:10px">📍 ${T2('Vicino a me', 'Near me')}</button><div id="nm"></div><div id="nl"></div>
    <p class="center"><a href="#/amici">${T2('Chi seguo', 'Following')}</a> · <a href="#/">${T2('Torna a Ubi', 'Back to Ubi')}</a></p>`;
  let lastPos = null; draw(null);
  $('#nflt').onclick = (e) => { const b = e.target.closest('[data-f]'); if (!b) return; flt = b.dataset.f; document.querySelectorAll('#nflt button').forEach((x) => x.classList.toggle('accent', x === b)); draw(lastPos); };
  $('#nnear').onclick = () => {
    if (!navigator.geolocation) return msg($('#nm'), T2('Il telefono non permette di usare la posizione.', 'Location not available.'));
    navigator.geolocation.getCurrentPosition((p) => { lastPos = { lat: p.coords.latitude, lng: p.coords.longitude }; draw(lastPos); $('#nm').innerHTML = ''; },
      () => msg($('#nm'), T2('Posizione non disponibile: controlla il permesso del browser.', 'Location denied.')), { enableHighAccuracy: false, timeout: 10000 });
  };
}

// Admin: segnalazioni
async function adminReportsPage() {
  app.innerHTML = '<h1>🚩 Segnalazioni</h1><div id="rl"><p class="muted center">Carico…</p></div><p class="center"><a href="#/admin/iscritti">← Amministrazione</a></p>';
  let list; try { list = await B.adminReports('open'); } catch (err) { $('#rl').innerHTML = `<div class="msg err">${errText(err)}</div>`; return; }
  const draw = () => { $('#rl').innerHTML = list.length ? list.map((r) => `<div class="card" data-id="${esc(r.id)}"><div class="t">${r.kind === 'pin' ? '📍 Pin' : '👤 Profilo'}: <a href="${r.kind === 'pin' ? '#/c/' + esc(r.target_slug) : '#/u/' + esc(r.target_user)}"><span translate="no">${esc(r.target_name)}</span></a></div>
      <p style="margin:6px 0">${esc(r.reason)}</p>${r.link_url ? `<p style="margin:6px 0"><a href="${esc(r.link_url)}" target="_blank" rel="noopener noreferrer">🔗 ${esc(hostOf(r.link_url))} ↗</a></p>` : ''}<div class="meta">da ${esc(r.reporter_name)} · ${new Date(r.created_at).toLocaleString(LOC)}${r.n_target > 1 ? ` · <b>${r.n_target} segnalazioni aperte su questo utente</b>` : ''}</div>
      <button class="ghost small" data-done type="button" style="margin-top:8px">✓ Gestita</button></div>`).join('') : '<div class="card center muted">Nessuna segnalazione aperta ✓</div>'; };
  draw();
  $('#rl').onclick = async (e) => { const b = e.target.closest('[data-done]'); if (!b) return; b.disabled = true; const id = b.closest('.card').dataset.id;
    try { await B.adminReportDone(id); list = list.filter((r) => r.id !== id); draw(); } catch (err) { b.disabled = false; alert(errText(err)); } };
}

async function viewFriends() {
  app.innerHTML = '<p class="muted center">Carico i tuoi amici…</p>';
  let code, list, reqs = [], fol = [];
  try { [code, list] = await Promise.all([B.friendMyCode(), B.friendList()]); reqs = await B.friendRequestsIn().catch(() => []); fol = await B.followList().catch(() => []); }
  catch (err) { app.innerHTML = `<div class="msg err">${errText(err)}<br><span class="small">${T2('Se continua, il database potrebbe non essere aggiornato.', 'If it keeps happening, the database may not be up to date.')}</span></div>`; return; }
  const url = friendUrl(code), text = friendText('');
  const d = (x) => new Date(x).toLocaleDateString(LOC);
  const draw = () => {
    $('#flist').innerHTML = list.length ? list.map((f) => `<div class="card item" data-id="${esc(f.user_id)}"><div class="ico">🤝</div>
        <a href="#/u/${esc(f.user_id)}" style="flex:1;text-decoration:none;color:inherit"><div class="t" translate="no">${esc(f.name)}</div><div class="meta">${T2('Amici dal', 'Friends since')} ${d(f.since)} · ${T2('vedi il profilo', 'view profile')}</div></a>
        <button class="ghost small danger-hover" data-rm type="button">${T2('Togli', 'Remove')}</button></div>`).join('')
      : `<div class="card center muted">${T2('Non hai ancora amici su Ubi. Manda il tuo link: chi lo apre e si iscrive diventa tuo amico.', 'You have no friends on Ubi yet. Send your link: whoever opens it and signs up becomes your friend.')}</div>`;
    $('#fcount').textContent = list.length ? T2(`${list.length} amici`, `${list.length} friends`) : '';
  };
  app.innerHTML = `<h1>👥 ${T2('I miei amici', 'My friends')}</h1>
    <p class="muted">${T2('Chi apre il tuo link e si iscrive diventa tuo amico. Gli amici vedono solo il tuo nome: mai email, telefono o posizione.', 'Whoever opens your link and signs up becomes your friend. Friends only see your name: never email, phone or location.')}</p>
    <div class="card"><button class="full accent" id="fshare" type="button">📤 ${T2('Invita un amico', 'Invite a friend')}</button>
      <div class="row" style="margin-top:10px"><a class="btn" style="background:#25d366;border-color:#25d366" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}">WhatsApp</a><button class="ghost" id="fcopy" type="button">${T2('Copia link', 'Copy link')}</button></div>
      <p class="muted small" style="margin:10px 0 0;word-break:break-all">${esc(url)}</p><div id="fm"></div></div>
    <div id="freqs"></div>
    <h2 id="fcount" style="margin-top:20px"></h2><div id="flist"></div>
    <div id="ffol"></div>
    <label class="inline card"><input type="checkbox" id="fmail" checked><span>${T2('Ricevi un\'email quando un amico lascia un pin', 'Email me when a friend leaves a pin')}</span></label>
    <p class="center"><a href="#/">${T2('Torna a Ubi', 'Back to Ubi')}</a></p>`;
  const drawFol = () => { $('#ffol').innerHTML = fol.length ? `<h2 style="margin-top:20px">⭐ ${T2('Chi seguo', 'Following')} (${fol.length})</h2>` + fol.map((f) => `<div class="card item" data-id="${esc(f.user_id)}"><a href="#/u/${esc(f.user_id)}" style="flex:1;text-decoration:none;color:inherit"><div class="t" translate="no">${esc(f.name)}</div><div class="meta">${f.followers} follower</div></a><button class="ghost small" data-unf type="button">${T2('Smetti', 'Unfollow')}</button></div>`).join('') : ''; };
  drawFol();
  B.friendMailGet().then((on) => { if ($('#fmail')) $('#fmail').checked = on; }).catch(() => {});
  $('#fmail').onchange = async () => { try { await B.friendMailSet($('#fmail').checked); } catch (err) { msg($('#fm'), errText(err)); } };
  $('#ffol').onclick = async (e) => { const b = e.target.closest('[data-unf]'); if (!b) return; b.disabled = true; const id = b.closest('.card').dataset.id;
    try { await B.followSet(id, false); fol = fol.filter((f) => f.user_id !== id); drawFol(); } catch (err) { b.disabled = false; msg($('#fm'), errText(err)); } };
  const drawReq = () => { $('#freqs').innerHTML = reqs.length ? `<h2 style="margin-top:20px">🤝 ${T2('Richieste di amicizia', 'Friend requests')}</h2>` + reqs.map((r) => `<div class="card item" data-id="${esc(r.user_id)}"><div style="flex:1"><div class="t" translate="no">${esc(r.name)}</div><div class="meta">${T2('vuole essere tuo amico', 'wants to be your friend')}</div></div><button class="accent small" data-ok type="button">${T2('Accetta', 'Accept')}</button> <button class="ghost small" data-no type="button">${T2('Rifiuta', 'Decline')}</button></div>`).join('') : ''; };
  drawReq(); draw();
  $('#freqs').onclick = async (e) => {
    const b = e.target.closest('[data-ok],[data-no]'); if (!b) return;
    const id = b.closest('.card').dataset.id, ok = b.hasAttribute('data-ok'); b.disabled = true;
    try { await B.friendRequestAnswer(id, ok); reqs = reqs.filter((r) => r.user_id !== id); if (ok) list = await B.friendList(); drawReq(); draw(); }
    catch (err) { b.disabled = false; msg($('#fm'), errText(err)); }
  };
  $('#fshare').onclick = async () => {
    try { if (navigator.share) await navigator.share({ text: `${text} ${url}` }); else { await navigator.clipboard.writeText(`${text} ${url}`); msg($('#fm'), T2('Messaggio e link copiati ✓', 'Message and link copied ✓'), 'ok'); } }
    catch (err) { if (err && err.name !== 'AbortError') msg($('#fm'), url, 'info'); }
  };
  $('#fcopy').onclick = async () => { try { await navigator.clipboard.writeText(`${text} ${url}`); msg($('#fm'), T2('Messaggio e link copiati ✓', 'Message and link copied ✓'), 'ok'); } catch { msg($('#fm'), url, 'info'); } };
  $('#flist').onclick = async (e) => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    const id = b.closest('.card').dataset.id;
    if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = T2('Conferma', 'Confirm'); return; }
    b.disabled = true;
    try { await B.friendRemove(id); list = list.filter((f) => f.user_id !== id); draw(); } catch (err) { b.disabled = false; msg($('#fm'), errText(err)); }
  };
}

// ======================= RISPOSTE AI PIN =======================
// Controlla un file scelto per una risposta: tipo, dimensione, durata dei video.
async function checkMediaFile(f) {
  const type = f.type.split('/')[0];
  if (!['image', 'video', 'audio'].includes(type)) throw new Error('Formato non supportato.');
  if (f.size > CONFIG.MAX_FILE_MB * 1048576) throw new Error(`File troppo grande (max ${CONFIG.MAX_FILE_MB} MB).`);
  const url = URL.createObjectURL(f);
  if (type === 'image') { const el = document.createElement('img'); el.src = url; el.alt = 'anteprima'; return { media_type: 'photo', duration: null, el }; }
  const el = document.createElement(type); el.controls = true; el.preload = 'metadata'; el.src = url; if (type === 'video') el.playsInline = true;
  const dur = await new Promise((res) => { el.onloadedmetadata = () => res(el.duration); el.onerror = () => res(NaN); setTimeout(() => res(el.duration), 8000); });
  if (!Number.isFinite(dur)) throw new Error('Non riesco a leggere la durata del file. Prova con un altro formato (MP4, M4A, MP3).');
  if (type === 'video' && dur > CONFIG.MAX_VIDEO_SECONDS + 0.5) throw new Error(`Il video dura ${Math.round(dur)} s: il massimo è ${CONFIG.MAX_VIDEO_SECONDS}.`);
  return { media_type: type, duration: Math.round(dur), el };
}
const replyMedia = (r) => !r.url ? '' : r.media_type === 'photo' ? `<img src="${esc(r.url)}" alt="">`
  : r.media_type === 'video' ? `<video src="${esc(r.url)}" controls playsinline preload="metadata"></video>`
  : r.media_type === 'audio' ? `<audio src="${esc(r.url)}" controls preload="metadata"></audio>` : '';
const anonName = (g) => (g === 'f' ? 'Anonima' : g === 'm' ? 'Anonimo' : 'Anonimo/a');
const fmtDate = (d) => new Date(d).toLocaleDateString(LOC, { day: 'numeric', month: 'short' });

// Sotto un pin sbloccato: risposte ricevute (creatore) oppure modulo/stato della mia risposta (chi ha sbloccato).
async function replySection(t, slug, box) {
  if (!box) return;
  if (t.is_owner) {
    const rows = await B.repliesFor(slug);
    if (!document.body.contains(box)) return;
    if (!rows.length) {
      box.innerHTML = `<div class="card muted small center">${t.replies_enabled ? '💬 Ancora nessuna risposta. Quando qualcuno sblocca il pin e ti risponde, ti arriva un\'email.' : 'Le risposte a questo pin sono disattivate (puoi attivarle da Modifica).'}</div>`;
      return;
    }
    box.innerHTML = `<h2>💬 Risposte ricevute (${rows.length})</h2>` + rows.map((r) => `
      <div class="card reply" data-id="${esc(r.id)}">
        <div class="replyhead">${t.is_dating ? datingBadge(r.author_gender, 'sm') : ''}<b>${r.revealed ? esc(r.author_name || 'Utente') : anonName(r.author_gender)}</b>
          <span class="muted small">· ${fmtDate(r.created_at)}</span></div>
        <div class="media">${replyMedia(r)}</div>
        ${r.text_body ? `<div class="textbody">${linkify(r.text_body)}</div>` : ''}
        <div class="actions">
          ${r.revealed && r.author_id ? `<a class="btn" href="#/messaggi/${esc(r.author_id)}/${esc(slug)}">✉️ Scrivi${t.is_dating ? ` a ${esc(r.author_name || '')}` : ''}</a>${t.is_dating ? `<a class="btn ghost" href="#/foto/${esc(r.author_id)}">📷 Le sue foto</a>` : ''}`
            : r.owner_wants ? `<span class="muted small">Hai scelto 💗: ${r.author_wants ? '' : 'aspetti la sua scelta.'}</span>`
            : `<button data-a="want">💗 Voglio conoscerti${r.author_wants ? ' (ha già scelto te!)' : ''}</button>`}
          <button class="ghost danger" data-a="del">Elimina</button>
        </div></div>`).join('');
    box.onclick = async (e) => {
      const b = e.target.closest('button'); if (!b) return;
      const card = b.closest('.reply'); const id = card.dataset.id;
      b.disabled = true;
      try {
        if (b.dataset.a === 'want') {
          const both = await B.replyWant(id);
          if (both) alertOk(card, '💗 Vi siete scelti! Ora vedi chi è e potete scrivervi.');
          return replySection(t, slug, box);
        }
        if (b.dataset.a === 'del') {
          if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Conferma'; b.disabled = false; return; }
          await B.replyRemove(id); return replySection(t, slug, box);
        }
      } catch (err) { alertIn(card, errText(err)); b.disabled = false; }
    };
    return;
  }
  if (!t.replies_enabled) return;
  if (t.i_replied) {
    const r = (await B.myReplies()).find((x) => x.share_slug === slug);
    if (!r || !document.body.contains(box)) return;
    box.innerHTML = `<div class="card reply" data-id="${esc(r.id)}"><h2>✓ Hai risposto il ${fmtDate(r.created_at)}</h2>
      ${r.text_body ? `<div class="textbody">${linkify(r.text_body)}</div>` : `<p class="muted small">Hai inviato ${({ photo: 'una foto', video: 'un videomessaggio', audio: 'un audio' })[r.media_type] || 'una risposta'}.</p>`}
      ${myReplyStatus(r)}
      <div class="actions">${myReplyActions(r)}<button class="ghost danger" data-a="del">Ritira la risposta</button></div></div>`;
    bindMyReply(box, () => replySection({ ...t, i_replied: !box.dataset.removed }, slug, box));
    return;
  }
  const artPin = isArt(t) && !t.is_dating;
  box.innerHTML = `<div class="card"><h2>${t.is_dating ? '💌 Rispondi al biglietto' : artPin ? '⭐ ' + T2("Lascia una recensione all'artista", 'Leave a review for the artist') : '💬 Lascia una risposta a chi l\'ha creato'}</h2>
    <p class="muted small">${t.is_dating ? 'Resti anonimo/a: vi scoprite solo se scegliete entrambi «Voglio conoscerti».' : 'Riceverà un\'email e vedrà il tuo nome.'} 💡 Un videomessaggio registrato qui, adesso, vale più di mille parole.</p>
    <div class="row"><button type="button" class="ghost" data-c="v">🎥 Videomessaggio</button><button type="button" class="ghost" data-c="p">📷 Foto</button><button type="button" class="ghost" data-c="a">🎙 Audio</button></div>
    <input type="file" id="rfv" accept="video/*" capture="user" hidden><input type="file" id="rfp" accept="image/*" hidden><input type="file" id="rfa" accept="audio/*" hidden>
    <div id="rprev" class="preview"></div>
    <label for="rtxt">Messaggio <span class="muted small">(facoltativo se alleghi un file)</span></label>
    <textarea id="rtxt" maxlength="1000" rows="4" placeholder="${t.is_dating ? 'Es. Anch\'io salgo qui ogni estate…' : 'Es. Che bel ricordo, grazie!'}"></textarea>
    ${artPin ? `<label class="inline"><input type="checkbox" id="rpub" checked> ${T2("Pubblicala nella pagina dell'artista, con il tuo nome", "Show it on the artist's page, with your name")}</label>` : ''}
    <div id="rm"></div><button class="full accent" id="rsend">Invia la risposta</button></div>`;
  const st = { file: null, media_type: null, duration: null };
  const pick = async (f) => {
    st.file = null; $('#rprev').innerHTML = ''; msg($('#rm'), '');
    if (!f) return;
    try { const m = await checkMediaFile(f); Object.assign(st, { file: f, media_type: m.media_type, duration: m.duration }); $('#rprev').append(m.el);
      $('#rprev').insertAdjacentHTML('beforeend', '<button type="button" class="ghost small-btn" id="rclear">✕ Togli il file</button>');
      $('#rclear').onclick = () => pick(null);
    } catch (err) { msg($('#rm'), errText(err)); }
  };
  box.querySelectorAll('[data-c]').forEach((b) => { b.onclick = () => $(`#rf${b.dataset.c}`).click(); });
  ['v', 'p', 'a'].forEach((k) => { $(`#rf${k}`).onchange = (e) => pick(e.target.files[0]); });
  $('#rsend').onclick = async () => {
    const text = $('#rtxt').value.trim();
    if (!st.file && !text) return msg($('#rm'), 'Scrivi un messaggio o allega un video, una foto o un audio.');
    const btn = $('#rsend'); btn.disabled = true; btn.textContent = st.file ? 'Carico il file…' : 'Invio…';
    try {
      const res = await B.addReply(slug, { file: st.file, media_type: st.file ? st.media_type : 'text', duration: st.duration, text });
      if (artPin && $('#rpub')?.checked && res.id) await B.replySetPublic(res.id, true).catch(() => {});
      box.innerHTML = `<div class="msg ok">Risposta inviata ✓ ${res.mailed ? 'Il creatore del pin riceverà un\'email.' : ''}</div>`;
      setTimeout(() => replySection({ ...t, i_replied: true }, slug, box), 1500);
    } catch (err) { msg($('#rm'), errText(err)); btn.disabled = false; btn.textContent = 'Invia la risposta'; }
  };
}
const alertOk = (el, text) => el.insertAdjacentHTML('beforeend', `<div class="msg ok">${text}</div>`);
function myReplyStatus(r) {
  if (!r.is_dating) return '';
  if (r.revealed) return `<div class="msg ok">💗 Vi siete scelti! Il biglietto è di <b>${esc(r.owner_name || '')}</b>.</div>`;
  if (r.owner_wants && !r.author_wants) return '<div class="msg info">💗 Ha scelto di conoscerti! Tocca «Voglio conoscerti» per scoprirvi.</div>';
  if (r.author_wants) return '<p class="muted small">Hai scelto 💗: aspetti la sua scelta. Se sceglie anche lei/lui, vedrete i vostri nomi e potrete scrivervi.</p>';
  return '<p class="muted small">Restate anonimi finché non scegliete entrambi «Voglio conoscerti».</p>';
}
function myReplyActions(r) {
  if (r.revealed && r.owner_id) return `<a class="btn" href="#/messaggi/${esc(r.owner_id)}/${esc(r.share_slug)}">✉️ Scrivi</a>${r.is_dating ? `<a class="btn ghost" href="#/foto/${esc(r.owner_id)}">📷 Le sue foto</a>` : ''}`;
  if (r.is_dating && !r.author_wants) return '<button data-a="want">💗 Voglio conoscerti</button>';
  return '';
}
function bindMyReply(box, refresh) {
  box.onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const card = b.closest('.reply'); const id = card.dataset.id;
    b.disabled = true;
    try {
      if (b.dataset.a === 'want') { await B.replyWant(id); return refresh(); }
      if (b.dataset.a === 'del') {
        if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Conferma: ritira'; b.disabled = false; return; }
        await B.replyRemove(id); card.remove(); box.dataset.removed = '1'; return refresh();
      }
    } catch (err) { alertIn(card, errText(err)); b.disabled = false; }
  };
}

// ======================= UBI DATING (solo maggiorenni) =======================
const DATING_CONSENTS = [
  'Dichiaro di avere <b>almeno 18 anni</b> e che la data di nascita indicata è vera.',
  'Sono <b>l\'unico responsabile</b> di ciò che pubblico, dei messaggi che invio e degli incontri che decido di fare. Ubi non verifica l\'identità degli utenti e non è responsabile del loro comportamento.',
  'Non pubblicherò contenuti sessuali, offensivi o illegali, né immagini di altre persone senza il loro consenso, né dati che permettano di trovarmi (indirizzo, cognome, orari).',
  'Ho capito che <b>resto anonimo</b> finché io e l\'altra persona non scegliamo entrambi «Voglio conoscerti», e che posso ritirare risposte e biglietti in ogni momento.',
  'Incontrerò chi conosco qui solo in <b>luoghi pubblici</b>, avvisando una persona di fiducia, e segnalerò comportamenti scorretti a info@ubipin.it.',
  'Acconsento espressamente al trattamento della mia data di nascita, del mio genere (mostrato come pallino rosa o azzurro) e della mia partecipazione a Ubi Dating, come descritto nell\'<a href="privacy.html" target="_blank" rel="noopener">informativa privacy</a> (art. 9.2.a GDPR).',
];
function viewDatingJoin(prof) {
  setDatingTheme(true);
  const maxBirth = new Date(); maxBirth.setFullYear(maxBirth.getFullYear() - 18);
  const maxStr = maxBirth.toISOString().slice(0, 10);
  let gender = prof?.dating_gender || null;
  app.innerHTML = `
    <h1>💗 Ubi Dating</h1>
    <div class="card datingtips"><p><b>Incontra chi ama i tuoi stessi luoghi.</b></p>
      <ul class="small"><li>Lasci un <b>biglietto</b> (un video dal vivo, una foto, un testo) in un posto che ami: una vetta, un sentiero, una spiaggia, un rifugio.</li>
      <li>Lo può aprire solo chi è iscritto e <b>arriva fin lì</b>: avrete già una passione in comune.</li>
      <li>Chi lo apre può risponderti con un videomessaggio, una foto o un testo: ti arriva un'email.</li>
      <li>Restate <b>anonimi</b> finché non scegliete entrambi «Voglio conoscerti». Poi potete scrivervi.</li></ul>${videoBtn('dating')}${videoBtn('dating2')}</div>
    <div class="card"><form id="f">
      <label>Sono</label>
      <div class="seg" id="gen"><button type="button" data-g="f" class="${gender === 'f' ? 'on' : ''}">${datingBadge('f', 'sm')}Donna</button><button type="button" data-g="m" class="${gender === 'm' ? 'on' : ''}">${datingBadge('m', 'sm')}Uomo</button></div>
      <label for="birth">Data di nascita</label>
      <input id="birth" type="date" required max="${maxStr}" min="1900-01-01" value="${esc(prof?.dating_birth_date || '')}">
      <p class="muted small">Serve solo a verificare che tu sia maggiorenne: non viene mostrata a nessuno.</p>
      <h2 style="margin-top:18px">Consensi informati</h2>
      ${DATING_CONSENTS.map((c, i) => `<label class="inline"><input type="checkbox" required id="dc${i}"><span>${c}</span></label>`).join('')}
      <div id="m"></div>
      <button class="full accent" type="submit">Entra in Ubi Dating</button>
    </form></div>
    <p class="center"><a href="#/">Torna a Ubi</a></p>`;
  $('#gen').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    gender = b.dataset.g; [...$('#gen').children].forEach((x) => x.classList.toggle('on', x === b));
  };
  $('#f').onsubmit = async (e) => {
    e.preventDefault();
    if (!gender) return msg($('#m'), 'Scegli Donna o Uomo.');
    const birth = $('#birth').value;
    if (!birth || birth > maxStr) return msg($('#m'), 'Ubi Dating è riservato ai maggiorenni (18+).');
    if (DATING_CONSENTS.some((_, i) => !$(`#dc${i}`).checked)) return msg($('#m'), 'Per entrare devi accettare tutti i consensi.');
    const btn = e.submitter || $('#f button[type=submit]'); btn.disabled = true;
    try { await B.joinDating({ gender, birth }); location.hash = '#/dating'; route(); } catch (err) { msg($('#m'), authErr(err)); btn.disabled = false; }
  };
}
async function viewDating(user, prof) {
  setDatingTheme(true);
  app.innerHTML = `
    <div class="homebar"><h1>💗 Ubi Dating</h1>
      <button class="ghost" id="nearme" type="button" aria-label="Centra sulla mia posizione">📍</button></div>
    <p class="muted small">Biglietti lasciati da chi ama questi luoghi: ${datingBadge('f', 'sm')}lei, ${datingBadge('m', 'sm')}lui. Si aprono solo sul posto.</p>
    <div id="hmap" class="map home"></div>
    <div id="typebar" hidden></div>
    <div id="tagcloud" class="chips cloud"></div>
    <div id="mm"></div>
    <a href="#/new/dating" class="btn accent full">＋ Lascia un biglietto in un luogo che ami</a>
    <h2 style="margin-top:22px">I miei biglietti</h2><div id="mine"><p class="muted center">Carico…</p></div>
    <h2 style="margin-top:22px">📷 Le mie foto</h2><div id="dphotos"><p class="muted center">Carico…</p></div>
    <h2 style="margin-top:22px">Le mie risposte</h2><div id="myrep"><p class="muted center">Carico…</p></div>
    ${inviteBox(true)}
    <div class="card small"><b>🛡️ Sicurezza</b><ul>
      <li>Incontra le persone solo in luoghi pubblici e avvisa qualcuno di fiducia.</li>
      <li>Non condividere indirizzo, cognome o orari finché non ti senti sicuro/a.</li>
      <li>Comportamenti scorretti? Scrivi a <a href="mailto:info@ubipin.it">info@ubipin.it</a>.</li></ul></div>
    <p class="center small"><a href="#/">Torna a Ubi</a> · <a href="#" id="leave">Esci da Ubi Dating</a></p>`;
  homeMap({ dating: true });
  bindInvite(app);
  drawMyDatingPhotos($('#dphotos')).catch((err) => msg($('#dphotos'), errText(err)));
  $('#leave').onclick = async (e) => {
    e.preventDefault();
    if (e.target.dataset.confirm !== '1') { e.target.dataset.confirm = '1'; e.target.textContent = 'Conferma: esci da Ubi Dating (i tuoi biglietti restano finché non li elimini)'; return; }
    try { await B.leaveDating(); location.hash = '#/'; } catch (err) { msg($('#mm'), errText(err)); }
  };
  try {
    const mine = (await B.listMine()).filter((c) => c.is_dating);
    $('#mine').innerHTML = mine.length ? mine.map((c) => `
      <div class="card"><div class="item"><div class="ico">${datingBadge(prof.dating_gender)}</div>
        <div><div class="t">${esc(c.title)}</div><div class="meta">${fmtDate(c.created_at)}</div></div></div>
        <div class="actions"><a class="btn" href="#/c/${esc(c.share_slug)}">Apri e vedi le risposte</a><a class="btn ghost" href="#/edit/${esc(c.share_slug)}">Modifica</a><button class="danger" data-i="${mine.indexOf(c)}">Elimina</button></div></div>`).join('')
      : '<div class="card center muted">Non hai ancora lasciato biglietti.<br>Scegli un luogo che ami davvero.</div>';
    $('#mine').onclick = async (e) => {
      const b = e.target.closest('button[data-i]'); if (!b) return;
      if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Conferma eliminazione'; return; }
      b.disabled = true;
      try { await B.remove(mine[+b.dataset.i]); route(); } catch (err) { alertIn(b.closest('.card'), errText(err)); b.disabled = false; }
    };
  } catch (err) { msg($('#mine'), errText(err)); }
  const loadMy = async () => {
    try {
      const reps = (await B.myReplies()).filter((r) => r.is_dating);
      $('#myrep').innerHTML = reps.length ? reps.map((r) => `
        <div class="card reply" data-id="${esc(r.id)}"><div class="t"><a href="#/c/${esc(r.share_slug)}">${esc(r.title)}</a></div>
          <div class="meta muted small">Hai risposto il ${fmtDate(r.created_at)}</div>
          ${myReplyStatus(r)}<div class="actions">${myReplyActions(r)}<button class="ghost danger" data-a="del">Ritira</button></div></div>`).join('')
        : '<div class="card center muted small">Quando sblocchi un biglietto e rispondi, lo ritrovi qui.</div>';
      bindMyReply($('#myrep'), loadMy);
    } catch (err) { msg($('#myrep'), errText(err)); }
  };
  loadMy();
}

// ======================= PROFILO, AUTORE, MESSAGGI =======================
function avatarHtml(path, name, size = 40) {
  const url = path ? B.avatarUrl(path) : null;
  const initial = esc((name || '?').trim().charAt(0).toUpperCase() || '?');
  return url ? `<img class="avatar" src="${esc(url)}" alt="" style="width:${size}px;height:${size}px">`
    : `<span class="avatar ph" style="width:${size}px;height:${size}px;font-size:${Math.round(size / 2.2)}px">${initial}</span>`;
}
function authorLine(t, user) {
  const prof = user && t.author_id ? `href="#/u/${esc(t.author_id)}"` : '';
  return `<div class="authorline">${prof ? `<a ${prof}>` : ''}${avatarHtml(t.author_avatar, t.author, 36)}${prof ? '</a>' : ''}
    <span>da ${prof ? `<a ${prof}><b translate="no">${esc(t.author)}</b></a>` : `<b translate="no">${esc(t.author)}</b>`}</span>
    ${user && !t.is_owner && t.author_id ? `<a class="btn ghost small-btn" href="#/messaggi/${esc(t.author_id)}/${esc(location.hash.split('/')[2] || '')}">✉️ Scrivi</a>` : ''}</div>`;
}
async function refreshInbox() {
  const a = $('#inbox'); if (!a) return;
  let u = null; try { u = await B.user(); } catch { /* niente */ }
  a.hidden = !u; if ($('#mybtn')) $('#mybtn').hidden = !u; if (!u) return;
  try { const n = await B.unreadCount(); $('#unread').textContent = n > 9 ? '9+' : String(n); $('#unread').hidden = !n; } catch { $('#unread').hidden = true; }
}
// Riduce la foto a 400 px e la ricodifica in JPEG: più leggera e senza dati nascosti (GPS, modello del telefono…).
function resizeImage(file, max = 400) {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const side = Math.round(Math.min(max, img.width, img.height));
      const c = document.createElement('canvas'); c.width = side; c.height = side;   // ritaglio quadrato centrato
      const sx = (img.width - Math.min(img.width, img.height)) / 2, sy = (img.height - Math.min(img.width, img.height)) / 2;
      c.getContext('2d').drawImage(img, sx, sy, Math.min(img.width, img.height), Math.min(img.width, img.height), 0, 0, side, side);
      c.toBlob((b) => (b ? res(b) : rej(new Error('Immagine non leggibile'))), 'image/jpeg', 0.85);
      URL.revokeObjectURL(url);
    };
    img.onerror = () => rej(new Error('Formato immagine non supportato: prova con JPG o PNG.'));
    img.src = url;
  });
}
const normInstagram = (v) => String(v || '').trim().replace(/^https?:\/\/(www\.)?instagram\.com\//i, '').replace(/^@/, '').replace(/\/.*$/, '');
function normPhone(v) {
  let x = String(v || '').replace(/[^\d+]/g, '');
  if (!x) return '';
  if (x.startsWith('00')) x = '+' + x.slice(2);
  if (!x.startsWith('+') && /^3\d{8,9}$/.test(x)) x = '+39' + x;   // cellulare italiano senza prefisso
  return x;
}

// Pulsanti «🧾 Cassa» per chi ha collegato la Cassa del suo negozio all'account
async function drawCashRow() {
  if (!B.myCashiers) return;
  const list = await B.myCashiers().catch(() => []);
  const box = $('#cashrow');
  if (!list.length || !box) return;
  box.innerHTML = `<div class="cashrow">${list.map((c) => `<a class="btn full cashbtn" href="#/cassa/${esc(c.token)}">📊 ${T2('Cruscotto', 'Dashboard')} · <span translate="no">${esc(c.name)}</span></a>`).join('')}</div>`;
}
async function viewMyProfile(prof) {
  B.isAdmin().then((ok) => { if (ok && $('#adminrow')) $('#adminrow').hidden = false; });
  drawCashRow();
  const st = { blob: null, remove: false };
  const p = prof || {};
  app.innerHTML = `
    <h1>Il mio profilo</h1>
    ${topTools()}
    <div id="adminrow" hidden>${ADMIN_LINKS}</div><div id="cashrow"></div>
    <p class="muted">Foto, presentazione e contatti sono visibili a chi può vedere i tuoi pin. I contatti sono tutti facoltativi.</p>
    <div class="card center">
      <div id="av">${avatarHtml(p.avatar_path, p.display_name, 110)}</div>
      <div class="actions" style="justify-content:center">
        <label class="btn ghost" style="flex:0 1 auto">📷 Scegli foto<input id="avf" type="file" accept="image/*" hidden></label>
        <button class="danger" id="avx" type="button" style="flex:0 1 auto"${p.avatar_path ? '' : ' hidden'}>Togli foto</button>
      </div>
    </div>
    <div class="card"><form id="f">
      <label for="name">Soprannome <span class="muted small">(lo vedono gli altri: non serve il nome vero)</span></label><input id="name" required maxlength="60" value="${esc(p.display_name || '')}">
      <label for="bio">Chi sono (max 300 caratteri)</label>
      <textarea id="bio" maxlength="300" rows="3" placeholder="Es. Guida turistica a Roma, appassionato di fotografia e trekking.">${esc(p.bio || '')}</textarea>
      <h2 style="margin-top:18px">Contatti pubblici (facoltativi)</h2>
      <label for="web">Sito web</label><input id="web" inputmode="url" placeholder="https://…" value="${esc(p.contact_website || '')}">
      <label for="ig">Instagram</label><input id="ig" placeholder="@nomeutente" value="${esc(p.contact_instagram ? '@' + p.contact_instagram : '')}">
      <label for="wa">WhatsApp</label><input id="wa" inputmode="tel" placeholder="+39 333 1234567" value="${esc(p.contact_whatsapp || '')}">
      <label for="em">Email pubblica</label><input id="em" type="email" placeholder="contatti@esempio.it" value="${esc(p.contact_email || '')}">
      <p class="muted small">Anche senza contatti pubblici, gli altri possono scriverti con i <b>messaggi di Ubi</b>, senza vedere la tua email.</p>
      <div id="m"></div>
      <button class="full accent" type="submit">Salva il profilo</button>
    </form></div>
    <a class="btn ghost full" href="#/rubrica">📒 La mia rubrica</a>
    <a class="btn ghost full" href="#/amici">👥 I miei amici</a>
    <p class="center"><a href="#/u/${esc(p.id || '')}">Vedi come ti vedono gli altri</a> · <a href="#/">Torna alla mappa</a></p>
    <p class="center small"><a href="privacy.html">Informativa privacy</a> · Per eliminare l'account scrivi a <a href="mailto:info@ubipin.it">info@ubipin.it</a></p>`;
  bindTopTools(app);
  $('#avf').onchange = async () => {
    const f = $('#avf').files[0]; if (!f) return;
    try {
      st.blob = await resizeImage(f); st.remove = false;
      $('#av').innerHTML = `<img class="avatar" src="${URL.createObjectURL(st.blob)}" alt="" style="width:110px;height:110px">`; $('#avx').hidden = false;
    } catch (err) { msg($('#m'), errText(err)); }
  };
  $('#avx').onclick = () => { st.blob = null; st.remove = true; $('#av').innerHTML = avatarHtml(null, $('#name').value, 110); $('#avx').hidden = true; };
  $('#f').onsubmit = async (e) => {
    e.preventDefault();
    const web = $('#web').value.trim() ? extractUrl($('#web').value) : '';
    if (web === null) return msg($('#m'), 'Il sito deve essere un indirizzo valido (https://…).');
    const ig = normInstagram($('#ig').value);
    if (ig && !/^[A-Za-z0-9._]{1,30}$/.test(ig)) return msg($('#m'), 'Nome Instagram non valido.');
    const wa = normPhone($('#wa').value);
    if (wa && !/^\+\d{8,15}$/.test(wa)) return msg($('#m'), 'Numero WhatsApp non valido: usa il prefisso internazionale, es. +39 333 1234567.');
    const em = $('#em').value.trim().toLowerCase();
    if (em && !EMAIL_RE.test(em)) return msg($('#m'), 'Email pubblica non valida.');
    const btn = $('#f button[type=submit]'); btn.disabled = true; btn.textContent = 'Salvo…';
    try {
      await B.saveMyProfile({ display_name: $('#name').value.trim(), bio: $('#bio').value.trim(), website: web, instagram: ig, whatsapp: wa, email: em,
        avatarBlob: st.blob, removeAvatar: st.remove });
      msg($('#m'), 'Profilo salvato ✓', 'ok');
    } catch (err) { msg($('#m'), errText(err)); }
    btn.disabled = false; btn.textContent = 'Salva il profilo';
  };
}

async function viewBook() {
  let list = [], editing = null, q = '', gsel = null;
  const parseGroups = (v) => [...new Set(v.split(',').map((x) => x.trim().toLowerCase().replace(/[<>"]/g, '').slice(0, 30)).filter(Boolean))].slice(0, 10);
  app.innerHTML = `
    <h1>📒 La mia rubrica</h1>
    <p class="muted">I contatti a cui mandi i pin più spesso. Quando crei un pin con "Persone scelte" li trovi come pulsanti da toccare, e con i <b>gruppi</b> li selezioni tutti insieme. La rubrica la vedi solo tu.</p>
    <div class="card"><form id="f">
      <h2 id="ftitle">Nuovo contatto</h2>
      <label for="cname">Nome</label><input id="cname" maxlength="60" required placeholder="Es. Maria">
      <label for="cemail">Email</label><input id="cemail" type="email" required placeholder="maria@esempio.it">
      <p class="muted small">Usa l'email con cui la persona accede (o accederà) a Ubi.</p>
      <label for="cgroups">👥 Gruppi <span class="muted small">(facoltativi, separati da virgola)</span></label>
      <input id="cgroups" list="glist" maxlength="200" placeholder="Es. famiglia, calcetto, amici"><datalist id="glist"></datalist>
      <p class="muted small">Con i gruppi, quando crei un pin selezioni tutti i membri con un solo tocco.</p>
      <div id="m"></div>
      <div class="row"><button class="accent" type="submit" id="csave">Aggiungi</button><button class="ghost" type="button" id="ccancel" hidden>Annulla</button></div>
    </form></div>
    <div class="chips" id="gfilter"></div>
    <input id="q" type="search" placeholder="🔎 Cerca nella rubrica" style="margin:6px 0 4px">
    <div id="list"><p class="muted center">Carico…</p></div>
    <p class="center"><a href="#/">Torna alla mappa</a></p>`;
  const resetForm = () => { editing = null; $('#f').reset(); $('#ftitle').textContent = 'Nuovo contatto'; $('#csave').textContent = 'Aggiungi'; $('#ccancel').hidden = true; };
  const draw = () => {
    const all = [...new Set(list.flatMap((c) => c.groups || []))].sort();
    $('#glist').innerHTML = all.map((g) => `<option value="${esc(g)}">`).join('');
    $('#gfilter').innerHTML = all.length ? `<button type="button" class="chip ${gsel ? '' : 'on'}" data-g="">Tutti</button>` + all.map((g) => `<button type="button" class="chip ${gsel === g ? 'on' : ''}" data-g="${esc(g)}">👥 ${esc(g)} (${list.filter((c) => (c.groups || []).includes(g)).length})</button>`).join('') : '';
    const rows = list.filter((c) => (!q || c.name.toLowerCase().includes(q) || c.email.includes(q)) && (!gsel || (c.groups || []).includes(gsel)));
    $('#list').innerHTML = !list.length ? '<div class="card center muted">Nessun contatto. Aggiungi il primo qui sopra.</div>'
      : !rows.length ? '<p class="muted center">Nessun risultato.</p>'
      : `<p class="muted small">${list.length} contatt${list.length === 1 ? 'o' : 'i'}</p>` + rows.map((c) => `
        <div class="card item" data-id="${esc(c.id)}">${avatarHtml(null, c.name, 38)}
          <div style="flex:1;min-width:0"><div class="t">${esc(c.name)}</div><div class="meta ellipsis">${esc(c.email)}</div>${(c.groups || []).length ? `<div class="meta small">👥 ${c.groups.map(esc).join(', ')}</div>` : ''}</div>
          <button class="ghost" data-a="edit" style="min-height:38px;padding:6px 10px">✏️</button>
          <button class="danger" data-a="del" style="min-height:38px;padding:6px 10px">🗑</button></div>`).join('');
  };
  const load = async () => { try { list = await B.listContacts(); draw(); } catch (err) { msg($('#list'), errText(err)); } };
  $('#q').oninput = () => { q = $('#q').value.trim().toLowerCase(); draw(); };
  $('#gfilter').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; gsel = b.dataset.g || null; draw(); };
  $('#ccancel').onclick = () => { resetForm(); msg($('#m'), ''); };
  $('#f').onsubmit = async (e) => {
    e.preventDefault();
    const name = $('#cname').value.trim(), email = $('#cemail').value.trim().toLowerCase();
    if (!EMAIL_RE.test(email)) return msg($('#m'), 'Email non valida.');
    try {
      await B.saveContact({ id: editing, name, email, groups: parseGroups($('#cgroups').value) });
      msg($('#m'), editing ? 'Contatto aggiornato ✓' : `${esc(name)} aggiunto ✓`, 'ok'); resetForm(); load();
    } catch (err) { msg($('#m'), authErr(err)); }
  };
  $('#list').onclick = async (e) => {
    const b = e.target.closest('button'); if (!b) return;
    const c = list.find((x) => x.id === b.closest('.card').dataset.id); if (!c) return;
    if (b.dataset.a === 'edit') {
      editing = c.id; $('#cname').value = c.name; $('#cemail').value = c.email; $('#cgroups').value = (c.groups || []).join(', ');
      $('#ftitle').textContent = 'Modifica contatto'; $('#csave').textContent = 'Salva'; $('#ccancel').hidden = false; window.scrollTo(0, 0);
    }
    if (b.dataset.a === 'del') {
      if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = 'Conferma'; return; }
      try { await B.deleteContact(c.id); load(); } catch (err) { alertIn(b.closest('.card'), errText(err)); }
    }
  };
  load();
}

async function viewAuthor(id) {
  app.innerHTML = '<p class="muted center">Carico il profilo…</p>';
  let a, pins, fi = { followers: 0, following: false };
  try { a = await B.getAuthor(id); pins = a ? await B.authorPins(id) : []; if (a) fi = await B.followInfo(id).catch(() => fi); } catch (err) { app.innerHTML = `<div class="msg err">${errText(err)}</div>`; return; }
  if (!a) { app.innerHTML = '<div class="card center"><h2>Profilo non disponibile</h2><p class="muted">Puoi vedere il profilo di chi ha pin che tu puoi aprire.</p><a class="btn" href="#/">Torna alla mappa</a></div>'; return; }
  const contacts = [
    a.website && `<a class="btn ghost" href="${esc(a.website)}" target="_blank" rel="noopener noreferrer">🌐 ${esc(hostOf(a.website))}</a>`,
    a.instagram && `<a class="btn ghost" href="https://www.instagram.com/${esc(a.instagram)}/" target="_blank" rel="noopener noreferrer">📸 @${esc(a.instagram)}</a>`,
    a.whatsapp && `<a class="btn ghost" href="https://wa.me/${esc(a.whatsapp.replace('+', ''))}" target="_blank" rel="noopener noreferrer">💬 WhatsApp ${esc(a.whatsapp)}</a>`,
    a.email && `<a class="btn ghost" href="mailto:${esc(a.email)}">✉ ${esc(a.email)}</a>`,
  ].filter(Boolean);
  app.innerHTML = `
    <div class="card center profile">
      ${avatarHtml(a.avatar_path, a.display_name, 110)}
      <h1>${esc(a.display_name || 'Utente')}</h1>
      <div class="muted" id="fwc">${fi.followers ? T2(`${fi.followers} follower`, `${fi.followers} followers`) : ''}</div>
      ${a.bio ? `<p class="bio">${linkify(a.bio)}</p>` : ''}
      ${contacts.length ? `<div class="contacts">${contacts.join('')}</div>` : ''}
      ${a.is_me ? '' : `<button class="full ${fi.following ? 'ghost' : 'accent'}" id="fwbtn" type="button" style="margin-bottom:8px">${fi.following ? '✓ ' + T2('Segui già', 'Following') : '➕ ' + T2('Segui', 'Follow')}</button><div id="fwm"></div>`}
      ${a.is_me ? '<a class="btn full" href="#/profilo">✏️ Modifica il mio profilo</a>'
        : a.can_message ? `<a class="btn full accent" style="background:var(--accent)" href="#/messaggi/${esc(a.id)}">✉️ Scrivi a ${esc(a.display_name || '')}</a>` : ''}
    </div>
    <h2>${a.is_me ? 'I tuoi pin visibili agli altri' : `I pin di ${esc(a.display_name || '')}`}</h2>
    ${pins.length ? pins.map((c) => `<a class="card item pinrow" href="#/c/${esc(c.share_slug)}"><div class="ico">${badge(c.media_type)}</div>
        <div><div class="t">${esc(c.title)}</div>${tagChips(c.tags)}</div></a>`).join('') : '<p class="muted">Nessun pin da mostrare.</p>'}
    <p class="center">${a.is_me ? '' : '<a href="#" id="repu">🚩 Segnala questo profilo</a> · '}<a href="#/">Torna alla mappa</a></p><div id="repm"></div>`;
  if ($('#repu')) $('#repu').onclick = (e) => { e.preventDefault(); reportPanel($('#repm'), 'user', null, id); };
  if ($('#fwbtn')) $('#fwbtn').onclick = async () => {
    const b = $('#fwbtn'), on = !fi.following; b.disabled = true;
    try { await B.followSet(id, on); fi = { followers: Math.max(0, fi.followers + (on ? 1 : -1)), following: on };
      b.className = 'full ' + (on ? 'ghost' : 'accent'); b.textContent = on ? '✓ ' + T2('Segui già', 'Following') : '➕ ' + T2('Segui', 'Follow');
      $('#fwc').textContent = fi.followers ? T2(`${fi.followers} follower`, `${fi.followers} followers`) : ''; }
    catch (err) { msg($('#fwm'), errText(err)); }
    b.disabled = false;
  };
}

async function viewInbox() {
  app.innerHTML = '<h1>Messaggi</h1><div id="list"><p class="muted center">Carico…</p></div><p class="center"><a href="#/">Torna alla mappa</a></p>';
  let rows;
  try { rows = await B.conversations(); } catch (err) { msg($('#list'), errText(err)); return; }
  $('#list').innerHTML = rows.length ? rows.map((c) => `
    <a class="card item conv" href="#/messaggi/${esc(c.other_id)}">
      ${avatarHtml(null, c.other_name, 42)}
      <div style="flex:1;min-width:0"><div class="t">${esc(c.other_name || 'Utente')}${c.unread ? ` <span class="pill">${c.unread}</span>` : ''}</div>
        <div class="meta ellipsis">${c.last_from_me ? 'Tu: ' : ''}${esc(c.last_body)}</div></div></a>`).join('')
    : '<div class="card center muted">Nessun messaggio.<br>Apri il profilo di un autore o un suo pin e tocca <b>✉️ Scrivi</b>.</div>';
}

async function viewThread(other, slug) {
  app.innerHTML = '<p class="muted center">Carico…</p>';
  let a, t = null, msgs;
  try {
    a = await B.getAuthor(other);
    if (slug) t = await B.teaser(slug).catch(() => null);
    msgs = await B.thread(other);
    await B.markRead(other); refreshInbox();
  } catch (err) { app.innerHTML = `<div class="msg err">${errText(err)}</div>`; return; }
  if (!a) { app.innerHTML = '<div class="card center"><h2>Conversazione non disponibile</h2><a class="btn" href="#/messaggi">Messaggi</a></div>'; return; }
  const me = (await B.user()).id;
  const bubbles = () => msgs.map((m) => `<div class="bubble ${m.sender_id === me ? 'mine' : ''}">${linkify(m.body)}
      <span class="when">${new Date(m.created_at).toLocaleString(LOC, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}</span></div>`).join('');
  app.innerHTML = `
    <div class="authorline"><a href="#/u/${esc(other)}">${avatarHtml(a.avatar_path, a.display_name, 40)}</a>
      <h1 style="margin:0"><a href="#/u/${esc(other)}" style="color:inherit;text-decoration:none">${esc(a.display_name || 'Utente')}</a></h1></div>
    ${t ? `<div class="msg info">A proposito di: <a href="#/c/${esc(slug)}"><b translate="no">${esc(t.title)}</b></a></div>` : ''}
    <div class="thread" id="thread">${msgs.length ? bubbles() : '<p class="muted center">Scrivi il primo messaggio.</p>'}</div>
    ${a.can_message ? `<form id="f" class="card"><textarea id="body" maxlength="1000" rows="3" placeholder="Scrivi un messaggio…" required></textarea>
      <div id="m"></div><button class="full" type="submit">Invia</button></form>` : '<p class="muted">Non puoi più scrivere a questo utente.</p>'}
    <p class="center"><a href="#/messaggi">Tutti i messaggi</a></p>`;
  const th = $('#thread'); th.scrollTop = th.scrollHeight;
  if (!$('#f')) return;
  $('#f').onsubmit = async (e) => {
    e.preventDefault();
    const body = $('#body').value.trim(); if (!body) return;
    const btn = $('#f button'); btn.disabled = true;
    try {
      await B.sendMessage(other, body, msgs.length ? null : t?.id);
      msgs = await B.thread(other); $('#thread').innerHTML = bubbles(); $('#body').value = ''; th.scrollTop = th.scrollHeight; msg($('#m'), '');
    } catch (err) { msg($('#m'), errText(err)); }
    btn.disabled = false;
  };
}

// ======================= GUIDA E IDEE (FAQ) =======================
const FAQ_GUIDE = [
  ['🏫 Scuola: caccia al tesoro culturale', `<p>Il docente trasforma la scuola (giardino, cortile, campi sportivi) in una <b>caccia al tesoro di cultura generale</b>. È <b>gratis</b> per scuola, docenti e studenti.</p>
    <ul><li><b>Quanti pin</b>: 12 consigliati (una partenza e 11 indovinelli), circa 100 minuti. Si può fare da 8 pin (un'ora) fino a 20.</li>
    <li><b>L'indovinello</b>: una domanda di cultura, per esempio «Quanti furono i re di Roma?». La risposta è un numero da 1 a 12.</li>
    <li><b>I cartoncini</b>: nel punto indicato il docente appende 12 cartoncini numerati, ognuno con una parola. Lo studente cerca il numero giusto e scrive quella parola nell'app. Internet o un'intelligenza artificiale possono dare il numero, ma non la parola: bisogna essere sul posto. Dopo 5 risposte sbagliate l'app blocca per 15 minuti.</li>
    <li><b>Il voto</b>: all'ultima tappa compare un codice. Il docente lo controlla in «Verifica un codice premio»: il regalo della caccia può essere un voto, come in una interrogazione.</li>
    <li><b>Cambiare le domande</b>: Modifica sulla tappa, senza spostarla (campo risposta vuoto = resta quella attuale). Va cambiato anche il cartoncino.</li>
    <li><b>Età</b>: da 14 anni; sotto i 18 serve l'accordo di un genitore, che l'app chiede all'iscrizione.</li></ul>
    ${videoBtn('scuola')}${pdfShort('scuola')}
    <p class="small">Il PDF contiene la guida per il docente, le istruzioni sui cartoncini e i 132 cartoncini da stampare.</p>`],
  ['Cos’è Ubi?', `<p>Ubi ti permette di <b>lasciare un contenuto in un luogo</b>: una foto, un video (fino a 60 secondi), un audio, un testo o un link. Chi lo riceve lo vede sulla mappa, ma può <b>aprirlo solo quando arriva lì</b> con il telefono.</p>
    ${videoBtn('pin')}`],
  ['🎪 Ubi alla fiera: come funziona', `<p>Una fiera usa Ubi con un <b>Cruscotto</b>: una pagina con i numeri, protetta da un PIN.</p>
    <ul><li><b>Ente fiera</b>: riceve il link e il PIN, vede i numeri di tutta la fiera e la tabella <b>«Per stand e sale»</b>.</li>
    <li><b>Espositori</b>: ognuno ha il suo link e il suo PIN e vede solo i numeri del proprio stand.</li>
    <li><b>I numeri</b>: sblocchi dei pin, aperture dei link, andamento a 30 giorni e Report mensile in PDF.</li></ul>
    <p class="muted small">Il Cruscotto lo attiviamo noi: scrivici su WhatsApp al 351 666 1495.</p>`],
  ['🏛️ Ubi in un museo: come usarlo', `<p>Un museo può usare Ubi per far vivere il percorso <b>sala dopo sala</b>: ogni opera ha un pin che si apre solo davanti a lei.</p>
    <ul><li><b>Un pin per sala o per opera</b>: la voce del curatore o dell'artista, il video del restauro, una curiosità, dove vedere altre opere.</li>
    <li><b>Il percorso</b>: i pin sono in ordine, il visitatore passa da una sala all'altra e li apre uno dopo l'altro.</li>
    <li><b>Dentro e fuori</b>: un pin può portare dal museo a un luogo vicino (la piazza, il quartiere), con il collegamento a Google Maps.</li>
    <li><b>Scuole e famiglie</b>: una caccia al tesoro a tappe tra le sale.</li>
    <li><b>I numeri</b>: quante persone aprono i pin e quali opere interessano di più.</li></ul>
    <p class="muted small">Dentro un edificio il GPS può essere meno preciso: conviene tenere i pin delle sale a una certa distanza uno dall'altro (almeno 15 m) e impostare un raggio adeguato.</p>
    ${videoBtn('museo')}`],
  ['📍 La posizione non funziona? Come attivarla', `<p>Se Ubi dice che <b>non riesce a trovare la tua posizione</b>, di solito è perché il telefono non ha ancora dato il permesso a Safari (o a Chrome). Si sistema una volta sola.</p>
    <p><b>iPhone e iPad (Safari)</b></p>
    <ol>
      <li>Apri <b>Impostazioni</b> (l'icona grigia con l'ingranaggio ⚙️).</li>
      <li>Tocca <b>Privacy e sicurezza</b> → <b>Localizzazione</b> e controlla che l'interruttore in alto sia <b>attivo</b>.</li>
      <li>Nella stessa pagina scorri l'elenco fino a <b>Siti web di Safari</b>: scegli <b>Mentre usi l'app</b> e attiva <b>Posizione esatta</b> (senza, la posizione è troppo approssimativa per sbloccare i pin).</li>
      <li>Torna a <b>Impostazioni</b> e scendi fino a <b>Safari</b> (sui modelli più recenti: <b>Impostazioni → App → Safari</b>).</li>
      <li>Scorri <b>fino in fondo</b>, alla sezione <b>Impostazioni per i siti web</b>, tocca <b>Posizione</b> e scegli <b>Chiedi</b> oppure <b>Consenti</b>.</li>
      <li>Torna su Safari, <b>ricarica ubipin.it</b> e, quando compare la richiesta, tocca <b>Consenti</b>.</li>
    </ol>
    <p class="muted small">Scorciatoia: con ubipin.it aperto in Safari, tocca l'icona a sinistra dell'indirizzo (<b>aA</b> o ☰) → <b>Impostazioni sito web</b> → <b>Posizione</b> → <b>Consenti</b>. Se usi Ubi dall'icona nella schermata Home valgono le stesse impostazioni di Safari: dopo averle cambiate chiudi Ubi e riaprila.</p>
    <p><b>Android (Chrome)</b></p>
    <ol>
      <li>Scorri dall'alto dello schermo e attiva <b>Posizione</b> (o da <b>Impostazioni → Posizione</b>, con <b>Precisione della posizione</b> attiva).</li>
      <li>Con ubipin.it aperto in Chrome, tocca l'icona a sinistra dell'indirizzo → <b>Autorizzazioni</b> (o <b>Impostazioni sito</b>) → <b>Posizione</b> → <b>Consenti</b>.</li>
      <li>Ricarica la pagina.</li>
    </ol>
    <p><b>Il permesso c'è ma la posizione è imprecisa?</b> Esci all'aperto, lontano da palazzi alti, tieni acceso il Wi-Fi (aiuta anche se non sei connesso) e aspetta qualche secondo: per sbloccare serve una precisione di almeno 100 metri.</p>`],
  ['1 · Registrati e installa l’app', `<ol>
    <li>Apri Ubi, tocca <b>Registrati</b>: nome, email, password (almeno 8 caratteri) e i due consensi.</li>
    <li>Resti collegato: non dovrai rifare l'accesso su quel telefono.</li>
    <li><b>Mettila nella schermata Home</b>, così si apre come un'app:<br>
      iPhone (Safari): tasto Condividi <b>⬆</b> → <b>Aggiungi alla schermata Home</b>.<br>
      Android (Chrome): menu <b>⋮</b> → <b>Installa app</b> o <b>Aggiungi a schermata Home</b>.</li>
    <li>Quando il telefono chiede l'accesso alla <b>posizione</b>, rispondi <b>Consenti</b>: serve per fissare e sbloccare i contenuti.</li></ol>`],
  ['2 · La mappa', `<ol>
    <li>Dopo l'accesso vedi la mappa con i <b>tuoi contenuti</b>, quelli <b>pubblici</b> e quelli che qualcuno ha lasciato <b>per te</b>.</li>
    <li>Ogni cerchio indica il tipo: <b>I</b> immagine, <b>V</b> video, <b>T</b> testo, <b>L</b> link, <b>A</b> audio. I tuoi hanno il bordo scuro.</li>
    <li><b>Tocca un cerchio</b> per aprire la scheda del contenuto.</li>
    <li>Il pulsante <b>📍</b> in alto riporta la mappa dove sei tu.</li>
    <li><b>Andare in un altro posto</b>: sotto la mappa scrivi in <i>Vai a…</i> una città (es. <code>Quito, Ecuador</code>), un indirizzo, le coordinate (<code>-0.1807, -78.4678</code>) o incolla un link di Google Maps, e tocca 🔎: la mappa si sposta lì.</li>
    <li><b>Filtri</b>: sotto la mappa tocca un tipo (es. <i>Video</i>) e/o uno o più <b>#tag</b> (es. <i>#tramonto</i>) per vedere solo quei contenuti. Si combinano: <i>Video + #tramonto</i> mostra solo i video di tramonti. <b>Tutti i tag</b> azzera.</li></ol>`],
  ['3 · Lascia un contenuto', `<ol>
    <li>Tocca <b>＋ Lascia un contenuto in un luogo</b>.</li>
    <li><b>Cosa</b>: <i>Galleria</i> (foto, video max 60 s, audio), <i>Testo</i> (fino a 2000 caratteri) o <i>Link</i> (qualsiasi indirizzo: video su YouTube o altri siti, percorsi Wikiloc/Komoot, pagine web, mappe; puoi incollare anche il messaggio di condivisione).</li>
    <li><b>Tanti pin nello stesso posto</b>: dopo aver creato un pin tocca <i>📌 Crea un altro pin nello stesso punto</i>, oppure in <i>2 · Dove</i> tocca <i>📌 Stesso punto dell'ultimo pin</i>: posizione e raggio sono già pronti, al massimo sposti lo spillo di qualche metro.</li>
    <li><b>Dove</b>, in quattro modi: <i>Usa la mia posizione</i> se sei sul posto; <i>cerca un indirizzo</i> (es. <code>Alghero, via Sant'Antioco</code>) e poi trascina lo spillo nel punto esatto; scrivi le <i>coordinate</i> (es. <code>41.8902, 12.4922</code>); oppure <i>tocca la mappa</i> e trascina lo spillo.</li>
    <li><b>Raggio</b>: da quanti metri si sblocca (consigliato 30–50 m; in città il GPS può sbagliare di qualche decina di metri).</li>
    <li><b>Titolo</b> e <b>indizio</b>: l'indizio si vede <i>prima</i> dello sblocco e aiuta a trovare il punto.</li>
    <li><b>Tag</b>: tocca quelli adatti o scrivine di tuoi (max 8). Servono a ritrovare i contenuti con i filtri.</li>
    <li><b>Chi può aprirlo</b>: <i>Persone scelte</i> (tocca i nomi della tua <b>rubrica</b> o scrivi le email), <i>Tutti</i> o <i>Solo io</i>. Puoi aggiungere una <b>password</b>.</li>
    <li>Tocca <b>Fissa nel luogo</b>.</li></ol>`],
  ['4 · Condividi', `<ol>
    <li>Dopo il salvataggio trovi in cima il pulsante <b>📤 Condividi questo pin</b>. Lo stesso pulsante c'è nella pagina di ogni pin e nella lista <b>I miei contenuti</b>.</li>
    <li>Sul telefono si apre il menu Condividi con il <b>messaggio già scritto</b>, il link e un'<b>immagine del pin</b> con titolo, indizio e QR: perfetta per una storia su Instagram o TikTok.</li>
    <li>Il messaggio con il link viene anche <b>copiato</b>: puoi incollarlo dove vuoi. Oppure usa le icone WhatsApp, Facebook, TikTok, Telegram, Instagram.</li>
    <li>Anche chi riceve o trova un pin può condividerlo: così più persone scoprono il luogo e Ubi.</li>
    <li>Se il pin è riservato, chi non è tra i destinatari non vede nulla del contenuto: trova solo un invito a scoprire Ubi.</li>
    <li>Se hai scelto <i>Persone scelte</i>, chi riceve il link deve accedere a Ubi <b>con la stessa email</b> che hai indicato.</li>
    <li>Se c'è una password, comunicala a parte (o lasciala come indovinello!).</li></ol>`],
  ['🔗 Ogni pin ha il suo link diretto', `<p>Ogni pin ha un <b>indirizzo suo e permanente</b>, che non cambia: <b>ubipin.it/#/c/</b> seguito da un codice. È il link che si copia con <b>📤 Condividi questo pin</b>, ed è anche quello nascosto nel <b>QR</b> dell'immagine del pin.</p>
    <p><b>Cosa succede quando qualcuno lo apre</b></p>
    <ol>
      <li>Arriva <b>direttamente a quel pin</b>, senza cercarlo sulla mappa: vede il titolo e l'indizio.</li>
      <li><b>Aprire il link non sblocca il contenuto.</b> Per vederlo bisogna essere sul posto, entro la distanza indicata nella pagina. Da lontano Ubi mostra quanto manca. Fanno eccezione le capsule del tempo e i pin che l'autore ha scelto di aprire da ovunque.</li>
      <li>Chi non è ancora iscritto vede la pagina di iscrizione e, dopo averla completata, torna a quel pin.</li>
      <li>Se il pin è riservato (<i>Persone scelte</i> o <i>Solo io</i>), chi non è tra i destinatari non vede il contenuto. Se il pin è stato rimosso, compare un avviso.</li>
      <li>Nelle <b>cacce al tesoro</b> le tappe dal secondo in poi restano bloccate finché non si sblocca la precedente.</li>
    </ol>
    <p><b>A cosa serve:</b> il link e il QR si possono stampare su un cartello, un volantino o una brochure, oppure scrivere su una card NFC: chi li usa arriva proprio a quel pin. Ubi conta quanti si iscrivono arrivando da un link (lo vede l'amministrazione).</p>`],
  ['⭐ Sei un creator? Come presentarti', `<ol>
    <li>In home tocca <b>⭐ Creator</b> e compila la presentazione: chi sei, di cosa ti occupi, i tuoi social e cosa vorresti fare con Ubi.</li>
    <li>Spunta le <b>condizioni per i creator</b>: i contenuti sono tuoi, le collaborazioni pagate o in cambio di omaggi si segnalano con l'icona <b>ADV</b> (la scegli in <i>Icona sulla mappa</i> quando crei il pin), non si usano i dati degli utenti.</li>
    <li>La tua candidatura arriva all'amministrazione di Ubi, che ti contatta e <b>attiva il tuo spazio</b>. Finché non è attivato non è pubblico nulla.</li>
    <li>Nella stessa pagina vedi in che stato è la tua candidatura.</li>
    <li>Quando sei attivo puoi creare <b>percorsi gastronomici</b>: dall'Area creator tocca <b>＋ Nuovo percorso</b>, scegli tra i tuoi pin pubblici le tappe, mettile in ordine e scrivi una riga per ognuna. Pubblicato, il percorso ha la sua pagina con mappa e tappe, il link da condividere e compare sulla tua pagina.</li>
    <li>Quando il tuo spazio è attivo hai una <b>pagina pubblica</b> con foto, presentazione, social, i tuoi pin e il pulsante <b>Segui</b> (con i follower). L'amministrazione ti manda il link: lo metti nella bio dei tuoi social.</li></ol>`],
  ['🐝 Sciame: lo stesso pin su molti luoghi', `<p>Lo <b>sciame</b> copia uno dei tuoi pin in tanti luoghi con un solo comando. Lo usano i <b>creator con lo spazio attivo</b> e l'amministrazione.</p><ol><li>Apri <b>Area creator</b> e tocca <b>🐝 Sciame</b>.</li><li>Scegli il <b>pin modello</b>: video, testo, link e raggio vengono copiati.</li><li>Dai un nome allo sciame e incolla i luoghi, <b>uno per riga</b> (indirizzo o coordinate, fino a 50).</li><li>Tocca <b>Controlla i luoghi</b>, poi <b>Crea i pin</b>.</li></ol><p>Dopo averlo creato, per ogni sciame puoi:</p><ul><li><b>🏷️ Etichetta</b>: un testo breve accanto a ogni pin sulla mappa, valido tra due date (per esempio «In evidenza»).</li><li><b>🔄 Cambia contenuto</b>: sostituisce video, testo, link e raggio su tutti i pin con quelli di un altro tuo pin. Posizioni e QR restano uguali.</li><li><b>📊 Numeri</b>: visualizzazioni e sblocchi per punto e per zona, senza nomi né e-mail.</li><li><b>Ritira</b>: cancella tutti i pin dello sciame insieme.</li></ul><p>Valgono i limiti del tuo piano.</p>`],
  ['⭐ Cosa sono i creator su Ubi', `<p>I <b>creator</b> sono persone che raccontano luoghi, cibo, viaggi, musica o sport e hanno su Ubi una <b>pagina pubblica</b> con foto, presentazione, social e i loro pin.</p>
    <ul><li>Tocca <b>➕ Segui</b> per vedere le loro novità (serve essere iscritti, è gratis).</li>
    <li>I contenuti di una collaborazione sponsorizzata hanno l'icona <b>ADV</b> sulla mappa.</li>
    <li>Segui un creator e i suoi pin compaiono in <b>Novità</b>.</li></ul>`],
  ['5 · Sblocca un contenuto', `<ol>
    <li>Apri il link (o tocca il cerchio sulla mappa).</li>
    <li>Vedi il titolo, l'indizio, la mappa e <b>quanti metri mancano</b>. <b>Indicazioni per arrivarci</b> apre il navigatore.</li>
    <li>Quando la distanza diventa verde (<i>Sei arrivato</i>), tocca <b>🔓 Sblocca qui</b> e inserisci la password se richiesta.</li>
    <li>Una volta sbloccato, puoi <b>rivederlo ovunque</b>, anche da casa.</li>
    <li>Se dice <i>GPS impreciso</i>: spostati all'aperto, lontano da edifici alti, e riprova.</li></ol>`],
  ['6 · Gestisci i tuoi contenuti', `<ul>
    <li>Sotto la mappa trovi <b>I miei contenuti</b>, raggruppati per tipo: un pulsante per <b>Immagine</b>, <b>Video</b>, <b>Testo</b>, <b>Link</b>, <b>Audio</b> (e Monumenti, Scrittori, Dating se ne hai), con il numero di pin.</li>
    <li>Tocca un pulsante per aprire quei contenuti, toccalo di nuovo per chiuderli. Con la ricerca trovi un pin in tutte le categorie.</li>
    <li>Per ogni pin: <b>Condividi</b>, <b>Apri</b> (tu li vedi sempre), <b>Modifica</b> o <b>Elimina</b> (tocca due volte per confermare: il file viene cancellato).</li></ul>`],
  ['6b · Il tuo profilo e i messaggi', `<ol>
    <li>Tocca <b>👤 Profilo</b> in alto (o la tua foto in home): aggiungi una <b>foto</b>, una breve <b>presentazione</b> e, se vuoi, i <b>contatti pubblici</b> (sito, Instagram, WhatsApp, email). Sono tutti facoltativi.</li>
    <li>Chi apre un tuo pin vede la tua foto e il tuo nome: toccandoli apre il tuo <b>profilo</b>, con i contatti e l'elenco dei tuoi pin pubblici.</li>
    <li>Nella scheda di un pin tocca <b>✉️ Scrivi</b> per mandare un messaggio privato all'autore. La tua email non viene mostrata.</li>
    <li><b>📒 Rubrica</b> (dalla home o dal profilo): salva nome ed email delle persone a cui mandi i pin; nella creazione li scegli con un tocco. Puoi anche aggiungere un contatto al volo dal modulo del pin. La rubrica la vedi solo tu.</li>
    <li>I messaggi arrivano nella busta <b>✉️</b> in alto: il numero arancione indica quelli da leggere.</li>
    <li>Puoi scrivere a chi ha pin che puoi vedere, e rispondere a chi ti ha scritto.</li></ol>`],
  ['6c · Rispondere a un pin', `<ol>
    <li>Dopo aver <b>sbloccato</b> un pin sul posto, sotto il contenuto trovi <b>Lascia una risposta</b>: un testo, una foto, un audio o un <b>videomessaggio</b> registrato lì, in quel momento.</li>
    <li>Chi ha creato il pin riceve un'<b>email</b> e trova la risposta aprendo il pin.</li>
    <li>Quando crei un pin puoi disattivare le risposte (casella in fondo, sezione 4).</li>
    <li>Puoi ritirare la tua risposta quando vuoi; il creatore può eliminarla.</li></ol>`],
  ['🤝 Amici, Segui e Novità', `<p>Su Ubi puoi avere <b>amici</b> e puoi <b>seguire</b> chi lascia pin interessanti. In ogni caso gli altri vedono solo il tuo <b>soprannome</b>, mai email, telefono o posizione.</p>
    <p><b>Amici</b></p>
    <ol>
      <li>Dalla home tocca <b>👥 Amici</b> e manda il tuo link (WhatsApp, copia o condividi). Chi lo apre e si iscrive diventa tuo amico.</li>
      <li>Dopo aver sbloccato un pin puoi toccare <b>🤝 Chiedi l'amicizia all'autore</b>. L'altro vede la richiesta in <b>Amici</b>, con un numero rosso sul pulsante, e tocca <b>Accetta</b> o <b>Rifiuta</b>.</li>
      <li>Per togliere un amico: <b>Amici</b> › <b>Togli</b>.</li>
    </ol>
    <p><b>Pin «Solo amici»</b>: quando crei un pin, in <i>Chi può aprirlo</i> scegli <b>👥 Solo amici</b>. Lo aprono solo i tuoi amici, anche quelli che lo diventano dopo.</p>
    <p><b>Avvisare gli amici</b>: dopo aver creato un pin tocca <b>👥 Avvisa i miei amici via email</b> (lo trovi anche sulla pagina del pin). Parte un'email per amico, al massimo 100 al giorno e mai due volte per lo stesso pin. Chi non vuole le email le spegne in <b>Amici</b> › <i>Ricevi un'email quando un amico lascia un pin</i>. Non vale per pin dating, di gruppo o «Solo io».</p>
    <p><b>Segui</b>: sul profilo di un autore tocca <b>➕ Segui</b>. Si vede il numero dei follower, mai chi sono. L'elenco di chi segui è in <b>Amici</b>.</p>
    <p><b>⭐ Novità</b>: in home, i pin pubblici degli ultimi 30 giorni di amici (👥) e di chi segui (⭐). Con <b>Vicino a me</b> li ordini per distanza. Non arrivano notifiche sul telefono: le novità si vedono aprendo la pagina.</p>`],
  ['🚩 Segnalare un pin o un profilo', `<p>Se un contenuto o un profilo non va bene (offensivo, falso, pericoloso), dopo aver sbloccato il pin tocca <b>🚩 Segnala questo pin</b>; sul profilo di un autore tocca <b>🚩 Segnala questo profilo</b>. Scrivi due parole sul motivo e invia.</p>
    <p>La segnalazione la legge solo chi gestisce Ubi. Chi è segnalato non sa chi l'ha fatta.</p>
    <p class="small"><b>Età minima:</b> Ubi è per chi ha almeno <b>14 anni</b>; se hai meno di 18 anni, un genitore deve sapere che lo usi ed essere d'accordo. Ubi Dating è solo per maggiorenni.</p>`],
  ['👥 Gruppi della rubrica: mandare un pin a più persone insieme', `<ol>
    <li>Apri <b>📒 La mia rubrica</b> e, in ogni contatto, scrivi uno o più <b>gruppi</b> separati da virgola (es. <code>famiglia, calcetto</code>).</li>
    <li>Quando crei un pin con <b>Persone scelte</b>, sopra i contatti trovi i pulsanti <b>👥 famiglia (5)</b>: un tocco seleziona tutti i membri, un secondo tocco li toglie.</li>
    <li>Tutti ricevono l'email con il link e solo loro potranno sbloccarlo.</li></ol>`],
  ['👥 Gruppi di Ubi: una comunità con i suoi pin', `<ol>
    <li>Dalla home tocca <b>👥 Gruppi</b> → <b>Crea un gruppo</b>: scegli nome, tag, categoria, e se è <b>pubblico</b> (entra chiunque) o <b>privato</b> (si entra su richiesta o con invito).</li>
    <li>Compila la <b>pagina manifesto</b>: obiettivo, chi siete, contatti e regole. Per l'icona dei pin carica il tuo logo (diventa rotondo) o scegli una delle 5 icone.</li>
    <li>Gli iscritti lasciano pin nel gruppo: ogni pin può essere <b>pubblico</b> (lo vedono tutti, con l'icona del gruppo) oppure <b>riservato</b> agli iscritti. Puoi permettere l'apertura <b>sul posto</b> o <b>anche da lontano</b>.</li>
    <li>Il proprietario e i moderatori accettano le richieste, tolgono o <b>bannano</b> chi non rispetta le regole e condividono il link di invito. Se trovi un gruppo scorretto, usa <b>Segnala questo gruppo</b>.</li></ol>`],
  ['⏳ Capsula del tempo', `<ol>
    <li>Da home tocca <b>⏳ Capsula del tempo</b> → <b>Crea una capsula</b> (oppure, in qualsiasi nuovo pin, spunta <i>Capsula del tempo</i>).</li>
    <li>Scegli <b>data e ora</b> di apertura: fino ad allora si vedono solo titolo, indizio e conto alla rovescia.</li>
    <li>Decidi se, arrivata la data, bisogna essere <b>sul posto</b> oppure si apre <b>anche da lontano</b>.</li>
    <li>Idee: una lettera per i 18 anni di tuo figlio, un video per il decimo anniversario, un messaggio da riaprire tra un anno nello stesso posto.</li></ol>
    ${videoBtn('capsula')}${pdfBtn('capsula')}`],
  ['🗺️ Caccia al tesoro (anche per locali e pub)', `<ol>
    <li>Da home tocca <b>🗺️ Caccia al tesoro</b>, dai un nome, scrivi il <b>regalo per chi completa</b> (es. «una merenda» o «un caffè») e quanti regali hai a disposizione.</li>
    <li>Aggiungi le <b>tappe</b> (es. 3). In ognuna: nel campo <i>Indizio</i> cosa si vede prima, nel contenuto l'indizio per la tappa successiva.</li>
    <li>La tappa 2 compare sulla mappa solo dopo aver trovato la 1, la 3 dopo la 2.</li>
    <li>Chi sblocca l'ultima vede «Caccia completata!» e riceve un <b>codice unico</b>. Il gestore lo scrive in <i>Verifica un codice premio</i>: se è valido viene segnato come ritirato e non si può riusare.</li>
    <li><b>Per i locali</b>: il regalo va a <b>tutti quelli che completano entro una data</b>, non «ai primi»; nei testi scrivi «ricevi in regalo», non «vinci». Il perché è nella voce ⚖️ qui sotto.</li>
    <li>Pubblicizza il link della tappa 1 sui social o con un QR nel locale.</li></ol>
    ${videoBtn('caccia')}${pdfBtn('caccia')}`],
  ['📤 Condividere su WhatsApp, Facebook, TikTok, Telegram e Instagram', `<ol>
    <li>Sotto ogni pin e nel riquadro <b>Invita un amico</b> trovi le icone dei social.</li>
    <li><b>WhatsApp, Facebook e Telegram</b> si aprono con il messaggio e il link già pronti.</li>
    <li><b>TikTok e Instagram</b> non permettono di precompilare un post: sul telefono si apre il menu Condividi con il messaggio, il link e l'immagine (la card di Ubi o l'immagine del pin con il QR). Scegli TikTok o Instagram e pubblicala.</li>
    <li>In ogni caso il <b>messaggio intero con il link</b> viene copiato: incollalo nella descrizione, in un messaggio o nella bio. Su Instagram puoi anche usare lo sticker <b>Link</b> nelle storie.</li>
    <li><b>Altro</b> apre il menu di condivisione del telefono (Messaggi, email, Signal…).</li></ol>`],
  ['🎁 Regali dei negozi: alberi di Natale, buoni e consumazioni', `<ol>
    <li>Alcuni negozi e locali regalano o vendono <b>regali da sbloccare</b>: ricevi un <b>biglietto con un QR</b> oppure un link su WhatsApp.</li>
    <li>Inquadra il QR con la fotocamera (o scrivi il codice in <b>🎁 I miei regali</b>): il regalo diventa <b>tuo</b>. Sulla mappa cadono gli alberi e il tuo si <b>illumina</b>.</li>
    <li>Tra le date scritte sul biglietto vai nel negozio, entra nell'area segnata e tocca <b>🔓 Sblocca qui</b>: scopri il premio, l'eventuale messaggio e un <b>codice da mostrare in cassa</b>.</li>
    <li>Vuoi farne un dono? Tocca <b>🎁 Regalalo a chi vuoi tu</b>, scrivi un pensiero (ci sono tracce e idee) e manda il link: <b>vale una volta sola</b> e quando la persona lo accetta il regalo passa a lei.</li>
    <li>Dopo la <b>data di scadenza</b> il regalo sparisce dalla mappa e il codice non vale più.</li></ol>
    ${videoBtn('campagne')}`],
  ['🏪 Per negozi, garden, bar e ristoranti: campagne regalo', `<ol>
    <li>Ubi crea per la tua attività una <b>campagna regalo</b>: per esempio a Natale tanti alberi sulla mappa del tuo negozio, uno per ogni cliente, con premi a sorpresa (una pianta, uno sconto, un caffè).</li>
    <li>Ricevi i <b>biglietti da stampare</b> con il QR da dare in cassa. Il cliente torna da te per aprirlo, nell'area che scegli tu (es. il reparto decorazioni).</li>
    <li>I clienti possono <b>regalarlo</b> ad amici e parenti con un pensiero: così ti portano <b>clienti nuovi</b>.</li>
    <li>Un pub o un bar può anche <b>vendere</b> consumazioni da regalare («regala una birra»): il cliente paga al banco e manda il regalo a chi vuole.</li>
    <li>Hai una <b>pagina Cassa</b> riservata, protetta da PIN, per controllare i codici e vedere i numeri: biglietti attivati, regalati, ritirati. Se hai un account Ubi la colleghi una volta e la ritrovi nella tua home, senza PIN.</li>
    <li>Per informazioni scrivi a <a href="mailto:info@ubipin.it?subject=Campagna%20regalo%20su%20Ubi">info@ubipin.it</a>.</li></ol>
    ${videoBtn('campagne')}${videoBtn('consumazione')}${videoBtn('cassa')}${pdfBtn('campagne')}${pdfBtn('consumazione')}${pdfBtn('attivita')}
    ${bizContacts('una campagna regalo')}
    <a class="btn full ghost" href="#/business">⭐ Scopri la pagina per le attività e i nostri partner</a>
    <a class="btn full accent" href="mailto:info@ubipin.it?subject=Campagna%20regalo%20su%20Ubi">✉️ Voglio una campagna regalo</a>`],
  ['⚖️ Regali, cacce al tesoro e concorsi a premio: cosa dice la legge', `<p>In Italia i premi promessi al pubblico da un'attività per farsi pubblicità sono regolati dal <b>DPR 430/2001</b> («manifestazioni a premio»). Ecco come si collocano i servizi di Ubi. È un orientamento, non un parere legale.</p>
    <ul>
    <li><b>Stesso regalo per tutti</b> (ogni biglietto dà la stessa birretta o lo stesso fiore), senza sorteggio e senza obbligo d'acquisto: è un <b>omaggio</b>, non un concorso.</li>
    <li><b>Sconti o una quantità in più dello stesso prodotto</b> («il secondo caffè è offerto», come nella 🏪 Vetrina) e <b>piccoli oggetti di minimo valore</b>: esclusi dalla norma (art. 6).</li>
    <li><b>Regala una consumazione</b>: il cliente la paga, quindi è una vendita, non un premio.</li>
    <li><b>Premi diversi assegnati a caso</b>, oppure un premio solo <b>ai primi che completano</b> una caccia al tesoro: è un <b>concorso a premio</b> (art. 2). Lo può fare solo un'impresa, con regolamento, cauzione pari al valore dei premi, comunicazione al Ministero almeno 15 giorni prima e notaio o funzionario della Camera di Commercio.</li>
    <li><b>Regalo legato a un acquisto</b> («compra e ricevi»): è un'<b>operazione a premio</b> (art. 3), con regole più leggere.</li>
    <li><b>Cacce al tesoro tra amici, in famiglia o per una festa</b>, senza scopo commerciale: la norma non si applica.</li></ul>
    <p><b>Come lavoriamo noi</b>: nelle campagne Ubi usiamo lo <b>stesso regalo per tutti</b>; nei testi scriviamo «ricevi in regalo» e non «vinci»; il <b>promotore è sempre il negozio</b>, Ubi fornisce lo strumento. Se un'attività vuole un concorso vero, con sorteggio o classifica, la aiutiamo a impostarlo ma la procedura spetta a lei.</p>
    <p class="small">Fonti: <a href="https://www.normattiva.it/eli/id/2001/12/13/001G0490/CONSOLIDATED" target="_blank" rel="noopener">DPR 430/2001 su Normattiva</a> · <a href="https://www.mimit.gov.it/it/mercato-e-consumatori/concorrenza-e-commercio/manifestazioni-a-premio/concorsi-a-premio" target="_blank" rel="noopener">Ministero (MIMIT): concorsi a premio</a> · <a href="https://www.mimit.gov.it/it/mercato-e-consumatori/concorrenza-e-commercio/manifestazioni-a-premio/manifestazioni-escluse" target="_blank" rel="noopener">casi esclusi</a>. Per casi particolari chiedi alla Camera di Commercio della tua provincia o al tuo consulente.</p>`],
  ['📣 Pubblicità su Ubi: fai conoscere la tua attività', `<ol>
    <li>Hai un'<b>attività</b>, un <b>negozio</b>, un <b>ristorante</b>, un <b>evento</b> o un <b>prodotto</b> da far conoscere? Su Ubi puoi comparire con un <b>banner</b> nella pagina principale, quella che tutti vedono quando aprono l'app.</li>
    <li>Il banner mostra il tuo <b>logo o una foto</b>, un titolo, una breve descrizione e porta al tuo sito, alla tua pagina social o al tuo negozio online. È segnato come <b>Sponsor</b>.</li>
    <li>I banner girano uno alla volta e si alternano tra i diversi inserzionisti, così ognuno ha il suo spazio.</li>
    <li>Tre pacchetti: <b>Base</b> (compare una volta per giro, 9 secondi), <b>Plus</b> (2 volte per giro, 15 secondi) e <b>Top</b> (3 volte per giro, 20 secondi, con immagine grande o <b>video animato</b>). Più copie e più tempo = più visibilità anche quando i banner aumentano.</li>
    <li>Con la <b>📍 Vetrina</b> il banner porta i clienti direttamente nel negozio (vedi la voce qui sotto).</li>
    <li>Puoi anche usare Ubi per portare gente da te: un <b>pin pubblico</b> davanti al locale, una <b>caccia al tesoro</b> con premio ritirabile in negozio, una <b>capsula del tempo</b> per un evento.</li>
    <li>Per informazioni e condizioni scrivi a <a href="mailto:info@ubipin.it?subject=Pubblicit%C3%A0%20su%20Ubi">info@ubipin.it</a>: indica il nome dell'attività, la città, cosa vuoi promuovere e per quanto tempo. Ti risponderemo con le proposte.</li></ol>
    ${pdfBtn('banner')}${pdfBtn('tutto')}
    ${bizContacts('la pubblicità su Ubi')}
    <a class="btn full accent" href="mailto:info@ubipin.it?subject=Pubblicit%C3%A0%20su%20Ubi">✉️ Contattaci per la pubblicità</a>`],
  ['🎨 Scegliere l\'icona del pin (Stella di Natale, albero, birra…)', `<p>Ogni pin può avere la sua <b>icona sulla mappa</b>: si vede da lontano cosa c'è dentro.</p>
    <ol><li>Crea un pin, oppure apri un tuo pin e tocca <b>«Modifica»</b>.</li>
    <li>Sotto i tag trovi <b>«Icona sulla mappa»</b>: tocca quella che vuoi. Ci sono la Stella di Natale, l'albero 🎄, il regalo 🎁, il fiore 🌸, la pianta 🪴, il negozio 🏪, la birra 🍺, il calice di vino 🍷, la tazzina di caffè ☕, la fetta di torta 🍰, le patatine 🍟, l'hamburger 🍔, la pizza 🍕, il libro 📖, il cuore ❤️, la stella ⭐, la musica 🎵, lo sport ⚽, la montagna ⛰️, le informazioni ℹ️. E per messaggi di <b>sicurezza e allerta</b>: pericolo ⚠️, SOS 🆘, pronto soccorso 🏥, vietato 🚫, radio 📻, antenna 📡, telefono 📞, animali 🐾, fuoco 🔥, acqua 💧.</li>
    <li>Tocca <b>«Fissa nel luogo»</b> o <b>«Salva le modifiche»</b>.</li></ol>
    <p>Con <b>«Automatica»</b> il pin torna all'icona del suo tipo (foto, video, testo…). L'icona usa uno degli 8 tag del pin, ma non si vede tra i tag.</p>
    <p class="small">Esempio per un garden: pin di testo o foto con i consigli per la Stella di Natale, icona Stella di Natale, raggio 15 m, risposte attive.</p>
    <p class="small">Se stai seguendo una <b>caccia al tesoro</b>, gli altri pin sulla mappa si vedono sbiaditi: è voluto, così risalta la prossima tappa. Tocca «Esci dalla caccia» per rivederli a colori.</p>
    <p class="small"><b>Pin uno sopra l'altro?</b> Toccandoli, Ubi ti chiede quale aprire.</p>
    ${videoBtn('icona')}`],
  ['🌈 Perché i pin di alcuni negozi hanno colori diversi?', `<p>Quando apri un pin che appartiene a un'attività partner di Ubi, in alto compare <b>«Un pin di…»</b> con il logo, e i colori cambiano a seconda dell'attività:</p>
    <ul><li><b>Giallo e nero</b>: bar, pub e ristoranti.</li>
    <li><b>Verde</b>: garden e fioristi.</li>
    <li><b>Arancione</b>: negozi.</li></ul>
    <p>Tornando alla mappa, Ubi riprende i suoi colori.</p>
    ${videoBtn('pinnegozi')}`],
  ['🙋 «Sei già cliente?»: la domanda dei negozi', `<p>Quando sblocchi per la prima volta un pin di un negozio, o ti iscrivi partendo da un suo pin, Ubi ti chiede una cosa sola: <b>«Sei già cliente?»</b>. Puoi rispondere «Sì, vengo spesso», «Ogni tanto», «No, è la prima volta» oppure «Preferisco non dirlo».</p>
    <ul><li>È <b>facoltativa</b> e te la chiediamo <b>una volta sola</b> per negozio.</li>
    <li>Il negozio vede solo i <b>totali</b> (per esempio «20 clienti nuovi»), <b>mai</b> il tuo nome o la tua email.</li>
    <li>Serve al negozio per capire se Ubi gli porta clienti nuovi: è il modo con cui sostieni i locali che ti piacciono.</li></ul>
    ${videoBtn('pinnegozi')}`],
  ['📱 «Avvicina il telefono qui»: gli NFC nei locali', `<p>Su alcuni banconi trovi un cartoncino Ubi con un cerchio: dentro c'è un piccolo chip <b>NFC</b>.</p>
    <ol><li><b>Sblocca lo schermo</b> e avvicina il telefono al cerchio. Su iPhone usa la <b>parte alta</b> del telefono; su Android l'NFC dev'essere acceso (Impostazioni → Connessioni → NFC).</li>
    <li>Compare un avviso con il link di Ubi: toccalo.</li>
    <li>Si apre la <b>vetrina</b> del locale. Sei già lì, quindi tocca <b>«Sblocca qui»</b> e scopri l'offerta.</li>
    <li>Mostrala al banco.</li></ol>
    <p><b>Niente NFC?</b> Sotto il cerchio c'è un QR con lo stesso link: inquadralo con la fotocamera.</p>
    <p class="small"><b>Per le attività</b>: il cartoncino lo prepariamo noi. Dove porta l'adesivo si può cambiare in qualsiasi momento, e ogni mese ti diciamo quante persone hanno avvicinato il telefono al tuo bancone.</p>
    ${videoBtn('nfc')}`],
  ['🏪 La vetrina: porta i clienti dentro il negozio', `<p>La vetrina è un <b>pin lasciato dentro il negozio</b>, collegato al suo banner. Il banner fa venire voglia, la vetrina porta la persona sul posto.</p>
    <ol><li><b>L'offerta</b>: nel pin c'è una foto o un video con un'offerta, per esempio «Mostra questo pin alla cassa: il secondo caffè è offerto da noi».</li>
    <li><b>Il banner</b>: in home compare con la scritta «📍 Vetrina · scopri l'offerta sul posto». Toccandolo si apre la pagina del pin con la mappa e «Indicazioni per arrivarci», ma l'offerta resta chiusa.</li>
    <li><b>La mappa</b>: il pin ha l'icona 🏪, così lo nota anche chi passa in zona.</li>
    <li><b>In negozio</b>: appena entri il pin si sblocca e compare l'offerta. La mostri alla cassa.</li></ol>
    <p><b>Per il negozio</b>: arrivano clienti veri, non solo click, e si sa quanti sono, perché Ubi conta quante persone hanno sbloccato la vetrina. L'offerta si può cambiare quando si vuole, senza rifare il banner.</p>
    <p class="small muted">La vetrina è pensata per offerte piccole (un caffè, uno sconto, un assaggio): alla cassa si guarda il pin aperto sul telefono. Per regali di valore, con un codice unico convalidato una sola volta, ci sono le <b>campagne regalo</b>.</p>
    ${bizContacts('la vetrina su Ubi')}`],
  ['📸 Mettere un post o un reel di Instagram in un pin', `<ol>
    <li>Su Instagram apri il post o il reel e tocca l'icona <b>Condividi</b> (l'aeroplanino ✈️) → <b>Copia link</b>. Per un profilo: ⋯ in alto → <b>Copia URL del profilo</b>.</li>
    <li>In Ubi crea un nuovo pin, scegli il tipo <b>Link</b> e <b>incolla</b> (va bene anche tutto il testo copiato: il link lo troviamo noi).</li>
    <li>Scegli il luogo e salva: chi sblocca il pin vedrà il pulsante <b>Apri il link</b>, che apre Instagram.</li>
    <li>Nota: i post di <b>profili privati</b> li vede solo chi ti segue, e Instagram può chiedere di accedere.</li></ol>`],
  ['📚 Per scrittori e case editrici: il libro davanti alla libreria', `<p>Se scrivi o pubblichi libri, Ubi ti permette di <b>farti trovare proprio davanti alla libreria</b> dove il tuo libro può stare. Il negozio su Ubi, per gli scrittori, è <b>gratuito</b>.</p>
    <ol><li><b>Il pin</b>: lasci un pin davanti alla libreria che preferisci, in qualsiasi città italiana. Dentro c'è un <b>breve video</b> (fino a 60 secondi): puoi raccontare il libro, presentarti come autore o spiegare <b>perché hai scritto quel soggetto</b>.</li>
    <li><b>L'anteprima</b>: nello stesso pin puoi aggiungere il pulsante <b>«Apri il link»</b>, che porta a un <b>estratto del libro</b>. Chi arriva sul posto guarda il video e legge subito un pezzetto.</li>
    <li><b>Sulla mappa</b>: scegli l'icona <b>Libro</b> 📖, così il pin si riconosce tra gli altri.</li>
    <li><b>Lo stesso video in più librerie</b>: dopo aver creato un pin puoi clonarlo e spostarlo in un'altra città.</li>
    <li><b>Quante persone lo aprono</b>: Ubi conta le aperture del link, così sai quanti lettori sono arrivati all'anteprima.</li></ol>
    <p class="small muted">Il libro, il video e l'estratto restano tuoi: l'estratto è quello che decidi di mettere online tu. Vuoi aprire il tuo negozio o portare il catalogo di una casa editrice? Scrivici su WhatsApp al 351 666 1495.</p>`],
  ['🏋️ Ubi Sport: percorsi di allenamento', `<p>In <b>Ubi Sport</b> i trainer creano percorsi di allenamento all'aperto: ogni <b>stazione</b> è un esercizio e si apre solo arrivando sul posto.</p><ul><li>Dalla home tocca <b>🏋️ Ubi Sport</b> e scegli un trainer e un percorso.</li><li>In ogni stazione trovi il <b>video dell'esercizio</b>, ripetizioni, livello e durata.</li><li>Le <b>prime 5 stazioni sono gratuite</b>. Dalla sesta, se il trainer ha uno shop, compare un avviso con il pulsante per acquistare il percorso completo.</li><li>Su ogni stazione il pulsante è <b>«Guarda l'esercizio»</b>: si vede il video, poi si passa alla stazione dopo.</li><li><b>Sei un trainer?</b> Per vendere un percorso metti, in <i>Gestisci il percorso</i>, il link della pagina del tuo shop dedicata a quel percorso: se non c'è, usa la home del tuo shop (per esempio con un abbonamento). Senza link, tutte le stazioni restano gratuite.</li></ul><p class="small">⚠️ Allenati secondo le tue condizioni: in caso di dubbi sulla salute, consulta un medico.</p><a class="btn full ghost guidebtn" style="margin-top:8px" href="#/guida/trainer">📘 Guida per trainer</a>`],
  ['🎨 Ubi Arte: le mostre a cielo aperto', `<ul>
    <li><b>Cos'è</b>: le opere di un artista nascoste in una piazza, in un parco o in un locale. Sulla mappa sono cornici numerate: le apri <b>solo sul posto</b>, una dopo l'altra, dalla prima all'ultima.</li>
    <li><b>Ogni opera</b> ha la foto del quadro, la descrizione, il video in cui l'artista la racconta, le sue parole, le eventuali critiche, dove vederla dal vivo e, se è stata venduta, chi l'ha acquistata (solo con il suo permesso).</li>
    <li><b>Recensioni</b>: dopo aver sbloccato un'opera puoi lasciare un commento scritto, una foto, un audio o un videomessaggio. Se vuoi, compare come recensione nella pagina dell'artista, con il tuo nome.</li>
    <li><b>La stessa mostra in tante città</b>: l'artista può portarla a Trieste, a New York e in Australia nello stesso momento.</li>
    <li><b>Da dove si parte</b>: sulla mappa, prima dell'opera 1, c'è il cartello <b>🖼️ Ingresso mostra</b>. Toccalo per leggere la presentazione, poi segui i numeri.</li>
    <li><b>Diritti d'autore</b>: le opere appartengono all'artista. Non si possono salvare, copiare, riprodurre o usare senza la sua autorizzazione scritta; nelle pagine d'arte la pressione lunga non offre «Salva immagine».</li>
    <li>Trovi tutto in home → <b>🎨 Ubi Arte</b>. Sei un artista? Tocca <b>«Proponi la tua mostra»</b> nella pagina Ubi Arte, oppure scrivici su WhatsApp al 351 666 1495: la mostra la costruiamo con te.</li></ul>`],
  ['💗 Ubi Dating', `<ol>
    <li>Riservato ai <b>maggiorenni</b>. Si entra da <b>💗 Ubi Dating</b> in home: indichi genere e data di nascita e accetti i consensi. Sei responsabile di ciò che pubblichi e degli incontri che fai.</li>
    <li>Lasci un <b>biglietto</b> in un luogo che ami (meglio un video dal vivo): sulla mappa appare con un pallino <b>rosa</b> (lei) o <b>azzurro</b> (lui), visibile a tutti.</li>
    <li>Lo può aprire e rispondere solo chi è iscritto e <b>arriva sul posto</b>: avrete già una passione in comune.</li>
    <li>Siete <b>anonimi</b>: vi scoprite solo se entrambi toccate <b>«Voglio conoscerti»</b>. Da lì vedete i nomi e potete scrivervi.</li>
    <li>In <b>Le mie foto</b> puoi caricare fino a <b>6 foto</b>: le vede solo chi ha fatto con te il doppio sì («📷 Le sue foto»).</li>
    <li>Incontratevi solo in luoghi pubblici e segnalate abusi a info@ubipin.it.</li></ol>`],
  ['🏔️ Montagna · radioamatori e S.O.S. LoRa', `<ul>
    <li><b>Dove si trova</b>: dalla home tocca <b>🏔️ Montagna</b>: trovi le due sezioni dedicate a chi va in quota.</li>
    <li><b>📡 Radioamatori · firma sulla cima</b>: sei in cima? Lascia il tuo <b>callsign, il nome della cima e la quota</b> sulla mappa di Ubi. Chi arriva in quel punto vedrà chi ci è stato prima. Puoi aggiungere il riferimento <b>SOTA</b> (I/LO-001 e simili), la banda e il modo. Il pin è pubblico, usa l'icona 📡 e si trova con il filtro <b>#radio</b>.</li>
    <li><b>🏔️ S.O.S. Montagna</b>: una webapp indipendente per escursionisti che usano <b>Meshtastic</b> e radio <b>LoRa</b>. Prepara un messaggio di emergenza strutturato (tipo, coordinate, numero persone, note) e lo passa all'app Meshtastic per inviarlo sul canale privato <b>SOSMONTAGNA</b>. Si apre in una nuova scheda e funziona offline dopo la prima visita. <b>In pericolo immediato, se hai campo, chiama subito il 112</b>: S.O.S. Montagna serve quando il telefono non prende, non avvisa il 112 da sola e non è un sistema di soccorso certificato.</li>
    <li><b>SOTA</b>: Summits On The Air — programma internazionale per radioamatori che attivano le cime. Ogni cima ha un codice univoco. Sito ufficiale: <a href="https://www.sota.org.uk" target="_blank" rel="noopener">sota.org.uk</a>.</li></ul>
    ${videoBtn('radio')}${videoBtn('sosmontagna')}`],
  ['💍 Matrimonio · pin privati per gli ospiti', `<ul>
    <li><b>Dove si trova</b>: dalla home tocca <b>🎉 Eventi → 💍 Matrimonio</b>.</li>
    <li>Crei un <b>pin privato</b> per il tuo matrimonio, nel luogo del ricevimento: i tuoi ospiti lo aprono sul posto e lasciano un messaggio <b>video, foto o testo</b> — un ricordo geo-localizzato per sempre.</li>
    <li>Inserisci nome del matrimonio, data, luogo e il messaggio di benvenuto per gli ospiti. Aggiungi le loro <b>email</b>: ricevono una notifica e solo loro possono aprire il pin.</li>
    <li>Il pin è <b>privato</b>: non compare sulla mappa pubblica. Lo apri sempre dalla lista <b>I miei contenuti</b>.</li>
    <li>Al termine trovi il <b>link del pin</b> copiato automaticamente: condividilo con gli ospiti via WhatsApp o email.</li></ul>
    ${videoBtn('wedding')}`],
  ['7 · Account e accesso', `<ul>
    <li>Resti collegato finché non tocchi <b>Esci</b>: lo trovi in alto nella home, accanto alla lingua, e nella pagina del profilo.</li>
    <li><b>Lingua</b>: tocca <b>🌐</b> in alto a destra (c'è in ogni pagina) e scegli italiano, inglese, spagnolo, tedesco o francese. La scelta resta salvata. Per mandare Ubi a chi parla un'altra lingua usa <b>ubipin.it/?lang=en</b> (oppure es, de, fr).</li>
    <li><b>Password dimenticata?</b> In <i>Accedi</i> scrivi l'email e tocca il pulsante: ti arriva un link per sceglierne una nuova. Aprilo con lo <b>stesso browser</b> in cui usi Ubi.</li>
    <li>Se usi Ubi dalla schermata Home su iPhone, la prima volta dovrai accedere anche lì.</li></ul>`],
  ['8 · Privacy e sicurezza', `<ul>
    <li>La posizione del telefono è usata <b>solo mentre usi l'app</b> e non viene salvata nel profilo.</li>
    <li>I file sono in un archivio privato: chi non è autorizzato <b>non può scaricarli</b>, neanche conoscendo il link.</li>
    <li>La distanza e la password sono <b>verificate dal server</b>, non solo dal telefono.</li>
    <li>Pubblica solo contenuti <b>tuoi</b> e con il permesso delle persone riprese.</li>
    <li>Il <b>pensiero</b> che scrivi quando regali un dono lo legge solo chi lo riceve, quando lo apre. Il negozio vede solo i numeri e il codice del premio.</li></ul>`],
  ['Limiti utili da sapere', `<ul>
    <li>Video: massimo <b>60 secondi</b> (per i più lunghi usa un <i>Link</i> a YouTube o a un altro sito).</li>
    <li>Gli indirizzi web scritti nei testi e negli indizi diventano <b>cliccabili</b>.</li>
    <li>File: massimo <b>50 MB</b>, <b>uno per contenuto</b>. Testo: <b>2000</b> caratteri. Tag: <b>8</b> per contenuto.</li>
    <li><b>Più foto nello stesso pin?</b> Crea un album condiviso e lascia il suo <i>Link</i>:<br>
      Google Foto: apri l'album → <b>Condividi</b> → <b>Crea link</b> → copia.<br>
      iPhone: app Foto → album condiviso → <b>Persone</b> → attiva <b>Sito web pubblico</b> → copia il link.<br>
      Google Drive: cartella → <b>Condividi</b> → «Chiunque abbia il link» → copia.<br>
      Il link si apre solo a chi sblocca il pin, ma chiunque lo riceva in altro modo può vederlo: non condividerlo altrove.</li>
    <li>Raggio di sblocco: da 10 a 500 metri.</li></ul>`],
];
// video tutorial in fondo alle voci della guida
{ const FV = { '3 · Lascia un contenuto': 'lascia', '4 · Condividi': 'condividi', '5 · Sblocca un contenuto': 'pin', '6 · Gestisci i tuoi contenuti': 'gestisci',
  '6c · Rispondere a un pin': 'rispondi', '👥 Gruppi della rubrica: mandare un pin a più persone insieme': 'gruppi', '📤 Condividere su WhatsApp, Facebook, TikTok, Telegram e Instagram': 'whatsapp',
  '📸 Mettere un post o un reel di Instagram in un pin': 'social', '💗 Ubi Dating': ['dating', 'dating2'], '🎪 Ubi alla fiera: come funziona': 'fiera' };
  FAQ_GUIDE.forEach((x) => { const k = FV[x[0]]; if (k && Array.isArray(x) && x.length === 2) x[1] += [].concat(k).map((y) => videoBtn(y)).join(''); }); }


const FAQ_IDEAS = [
  ['🏫 Scuola', 'scuola, docenti, caccia al tesoro, cultura', `<ul>
    <li><b>Caccia al tesoro culturale</b>: 12 tappe nel cortile e nei campi, domande di storia, scienze, musica, educazione civica.</li>
    <li><b>Risposte che si trovano sul posto</b>: cartoncini numerati appesi dal docente, per non poterle cercare su Internet.</li>
    <li><b>Un voto come in interrogazione</b>: il regalo è il voto, il codice finale si verifica in app.</li>
    <li><b>Gratis e riutilizzabile</b>: ogni anno si cambiano solo le domande, senza spostare le tappe.</li></ul>`],
  ['🏋️ Sport e personal trainer', 'sport, allenamento, percorso', `<ul>
    <li><b>Il tuo percorso in un parco</b>: 8 stazioni, un esercizio per ognuna, con video e consiglio. Le prime 5 sono gratis, poi il tuo shop.</li>
    <li><b>Una palestra o un dojo</b>: un percorso di prova nel parco vicino fa conoscere la scuola a chi passa.</li>
    <li><b>Per un gruppo</b>: lo stesso percorso per il tuo corso, con la scheda in ogni stazione.</li>
    <li><b>Dalla tua pagina</b>: condividi il link del percorso sui social e metti il link del tuo shop per i corsi completi.</li></ul>
    <p><a href="#/sport/candidati">📝 Candidati come trainer</a> · <a href="#/guida/trainer">📘 Guida per trainer</a></p>`],
  ['👨‍👩‍👧 Famiglia', 'famiglia, ricordo, anniversario', `<ul>
    <li><b>Auguri sul posto</b>: un video di buon compleanno o di anniversario da aprire al ristorante della festa o nel luogo del "sì".</li>
    <li><b>Ricordi per i figli</b>: un video nel parco dove giocavano da piccoli, da scoprire quando ci torneranno da grandi.</li>
    <li><b>Regali</b>: un indizio in ogni stanza o nel quartiere che porta al regalo nascosto.</li>
    <li><b>Istruzioni</b>: nella casa al mare, "come accendere lo scaldabagno" o "dove si buttano i rifiuti", da aprire solo lì. (Mai codici di allarmi o casseforti!)</li>
    <li><b>Messaggi dei nonni</b>: un audio con una storia di famiglia nel paese d'origine.</li></ul>`],
  ['❤️ Coppia', 'amore, anniversario', `<ul>
    <li>Una dedica sulla panchina del primo appuntamento, con password = la data in cui vi siete conosciuti.</li>
    <li>Una proposta di matrimonio: il video si sblocca solo arrivati al belvedere.</li>
    <li>Una mappa dei vostri luoghi: un contenuto per ogni tappa della vostra storia.</li></ul>`],
  ['📷 Fotografi', 'fotografia, panorama, tramonto', `<ul>
    <li><b>Farsi conoscere</b>: lascia le tue foto migliori, <i>pubbliche</i>, nei punti in cui le hai scattate, con nel testo il link al tuo sito o profilo. Chi passa di lì scopre il tuo lavoro.</li>
    <li><b>"Replica lo scatto"</b>: usa il tipo <i>Testo</i> (o una foto con indizio) e scrivi:
      <ol><li>punto esatto e <b>direzione</b> (es. "verso nord-ovest, la cupola allineata al lampione");</li>
      <li><b>ora e luce</b> (es. "20 minuti dopo il tramonto, ottobre");</li>
      <li><b>attrezzatura</b>: obiettivo e lunghezza focale;</li>
      <li><b>impostazioni</b>: ISO, tempo, diaframma, filtri, cavalletto sì/no;</li>
      <li>un consiglio di composizione.</li></ol></li>
    <li><b>Workshop</b>: un percorso di tappe con un esercizio fotografico in ognuna.</li></ul>`],
  ['⚽ Sport', 'sport, amici, ricordo', `<ul>
    <li>Il <b>tuo</b> video della partita girato dagli spalti, lasciato fuori dallo stadio: chi c'era può rivivere il gol.</li>
    <li>Il <b>gol di tuo figlio</b> al campetto, da riscoprire tra qualche anno.</li>
    <li>Gare di motori (es. Formula 1 a Monza): il tuo racconto <b>audio</b> della gara vista da una curva, lasciato in quella curva.</li>
    <li>Una <b>premiazione emblematica</b>: foto e ricordi della squadra nel luogo della festa.</li>
    <li>Percorsi di corsa o bici: un consiglio a ogni tappa ("qui inizia la salita, gestisci il fiato").</li>
    <li>⚠️ Usa solo video e foto <b>girati da te</b>: le riprese TV e le immagini ufficiali sono protette dal diritto d'autore.</li></ul>`],
  ['🗺️ Caccia al tesoro', 'caccia al tesoro, amici, famiglia', `<ol>
    <li>Scegli <b>4–8 tappe</b> raggiungibili a piedi e il premio finale.</li>
    <li>Per ogni tappa crea un contenuto <i>Testo</i> (o un audio/video) con <b>l'indizio della tappa successiva</b>.</li>
    <li>Nel campo <b>Indizio</b> (visibile prima dello sblocco) scrivi un aiuto per trovare il punto esatto.</li>
    <li>Usa un <b>raggio piccolo</b> (20–30 m) e il tag <b>#caccia al tesoro</b>.</li>
    <li>Visibilità: <i>Persone scelte</i> con le email dei giocatori, oppure <i>Tutti</i> con una <b>password</b> che si trova nella tappa precedente.</li>
    <li>Dai ai giocatori <b>solo il link della prima tappa</b>: il resto lo scopriranno camminando.</li>
    <li>Prova il percorso tu prima di lanciarlo (tu vedi sempre i tuoi contenuti).</li></ol>`],
  ['📚 Scrittori', 'libro, scrittore, autore, libreria, editoria', `<ul>
    <li><b>Il libro davanti alla libreria</b>: lascia un pin pubblico davanti alla libreria che preferisci, in qualsiasi città italiana, con un breve video (fino a 60 secondi) in cui racconti il libro.</li>
    <li><b>L'autore si presenta</b>: chi sei, come lavori, come è nato il libro. Oppure spiega <b>perché hai scritto quel soggetto</b>.</li>
    <li><b>L'anteprima</b>: aggiungi il pulsante «Apri il link» con l'indirizzo di un <b>estratto del libro</b>: chi è sul posto guarda il video e legge subito un pezzetto.</li>
    <li><b>Lo stesso video in tante città</b>: clona il pin e spostalo davanti a un'altra libreria. Scegli l'icona Libro 📖.</li>
    <li>Per gli scrittori il <b>negozio su Ubi è gratuito</b>: scrivici su WhatsApp al 351 666 1495.</li></ul>`],
  ['🍽️ Ristoranti', 'ristorante, trattoria, cibo, menu, locale', `<ul>
    <li><b>La vetrina</b>: un pin dentro il locale con la foto o il video del piatto del giorno e un'offerta («mostra questo pin alla cassa: il caffè è offerto da noi»). Si sblocca solo entrando.</li>
    <li><b>Il piatto da ordinare</b>: un breve video dello chef o del cameriere davanti al locale. Puoi aggiungere il link al <b>menu</b> o alla prenotazione con «Apri il link».</li>
    <li><b>Regali da consumare</b>: una campagna regalo o una consumazione da regalare a un amico, che torna da te per ritirarla.</li>
    <li><b>Il bancone</b>: un adesivo NFC «Avvicina il telefono qui» porta il cliente a un pin con l'offerta.</li>
    <li>Scrivici su WhatsApp al 351 666 1495 e prepariamo il negozio con te.</li></ul>`],
  ['🛍️ Negozi', 'negozio, commercio, regalo, offerta, vetrina', `<ul>
    <li><b>La vetrina</b>: un pin dentro il negozio con un'offerta piccola (uno sconto, un assaggio). Il banner in home fa venire voglia, il pin porta il cliente sul posto.</li>
    <li><b>Campagna regalo</b>: tanti regali sulla mappa, uno per ogni cliente, con premi a sorpresa e un codice da mostrare in cassa.</li>
    <li><b>Passaparola</b>: i clienti possono regalare il biglietto ad amici e parenti, che arrivano da te per ritirarlo.</li>
    <li><b>Caccia al tesoro</b> nel quartiere: ogni tappa è un negozio, il premio finale lo dà l'ultimo.</li>
    <li><b>I numeri</b>: nella tua Cassa vedi quanti biglietti sono stati attivati, regalati e ritirati.</li></ul>`],
  ['🌿 Garden e fioristi', 'garden, vivaio, fiori, piante, natale', `<ul>
    <li><b>Alberi di Natale sulla mappa</b>: una campagna regalo con un albero per ogni cliente. Il premio può essere una pianta, uno sconto o una stella di Natale.</li>
    <li><b>Il reparto giusto</b>: scegli tu l'area dove il cliente deve andare a sbloccare il regalo (per esempio il reparto decorazioni).</li>
    <li><b>Consigli di cura</b>: un breve video davanti alla pianta o all'aiuola, con come curarla nella stagione.</li>
    <li><b>Le stagioni</b>: lascia ogni mese un pin nuovo con la fioritura del momento.</li>
    <li><b>Icona sulla mappa</b>: scegli la Stella di Natale, l'albero o il fiore, per farti riconoscere.</li></ul>`],
  ['🏛️ Guide e turismo', 'guida, monumento, storia, arte', `<ul>
    <li>Un breve video o audio di spiegazione davanti a ogni punto di interesse (es. ingressi e dettagli del Colosseo).</li>
    <li>Testi con curiosità che si aprono solo sul posto: il visitatore guarda il monumento mentre legge.</li>
    <li>Presto: tour a tappe che le guide potranno vendere.</li></ul>`],
  ['✈️ Viaggi e quotidiano', 'ricordo, natura, mare, montagna, trekking, sentiero, passeggiata, mappa interattiva, cibo', `<ul>
    <li>Un diario di viaggio: un contenuto "Solo io" in ogni luogo visitato, da ritrovare sulla mappa.</li>
    <li>Il piatto da ordinare in quella trattoria, il sentiero giusto per la cima, il punto migliore per il tramonto.</li>
    <li><b>Trekking</b>: all'inizio del sentiero lascia un <i>Link</i> alla mappa interattiva del percorso (Wikiloc, Komoot…) e, lungo la strada, consigli sui bivi e sui punti panoramici.</li>
    <li>Lo stesso luogo nelle quattro stagioni: torna e lascia una foto ogni volta.</li></ul>`],
];

// Pagina di arrivo dal link "non voglio più ricevere avvisi" presente nelle email.
function viewOptout(esito) {
  const T = {
    ok: ['✓ Fatto', 'Non riceverai più avvisi email da Ubi. Potrai comunque aprire i contenuti che ti vengono condivisi, entrando in Ubi.'],
    'non-valido': ['Link non valido', 'Il link di disiscrizione è incompleto o è stato modificato. Usa quello presente in fondo all\'email.'],
    errore: ['Qualcosa è andato storto', 'Non siamo riusciti a registrare la richiesta. Riprova tra qualche minuto.'],
  };
  const [t, d] = T[esito] || T['non-valido'];
  app.innerHTML = `<div class="hero"><span class="pin"></span><h1>${t}</h1><p class="muted">${d}</p></div>
    <a class="btn full" href="#/">Vai a Ubi</a>`;
}


// ======================= GUIDA PER SETTORE (#/guida, #/guida/<settore>) =======================
const WA_UBI = 'https://wa.me/393516661495';
const GUIDE_ROLES = [
  { k: 'persone', e: '👤', n: 'Per le persone', d: 'Lascia un ricordo e scopri i luoghi degli altri.',
    steps: ['Registrati: bastano un soprannome e un\'e-mail. Si usa dal browser, senza scaricare nulla.', 'Tocca <b>Lascia un contenuto in un luogo</b>: foto, video fino a 60 secondi, audio, testo o link.', 'Scegli <b>chi può aprirlo</b> (tutti, persone scelte o solo tu) e il raggio di apertura.', 'Condividi il link o il QR: chi lo riceve lo apre solo arrivando sul posto.', 'Aggiungi amici e segui i creator: nella pagina <b>Novità</b> vedi i loro pin.'],
    faq: ['1 ·', '2 ·', '3 ·', '4 ·', '5 ·', '6 ·', '⏳ Capsula', '🤝 Amici', '👥 Gruppi di Ubi', '🗺️ Caccia'], vid: ['pin', 'lascia', 'condividi', 'capsula', 'gruppi'], act: [['#/new', '📍 Lascia un contenuto']] },
  { k: 'negozio', e: '🏪', n: 'Negozi, garden e fioristi', d: 'Porta i clienti dentro il negozio con un regalo.',
    steps: [`Ti attiviamo noi: scrivici su <a href="${WA_UBI}" target="_blank" rel="noopener">WhatsApp 351 666 1495</a> o a info@ubipin.it e prepariamo vetrina, regali e Cruscotto.`, '<b>Vetrina</b>: un pin dentro il negozio con la tua offerta. Chi passa lo vede sulla mappa, chi entra lo apre e lo mostra in cassa.', '<b>Campagne regalo</b>: biglietti con QR da dare in cassa, o regali da ritirare solo nel negozio.', '<b>Cassa</b>: apri il link del Cruscotto, scrivi il PIN e controlla i codici. Su un regalo valido tocca <b>Segna come ritirato</b>.', '<b>Cruscotto</b>: sblocchi, condivisioni, aperture dei link e andamento degli ultimi 30 giorni, con il Report mensile in PDF. Solo totali, nessun dato dei clienti.', 'Per un garden: un pin per ogni pianta, con descrizione e link al video del giardiniere, e un percorso tra i reparti.'],
    faq: ['🏪 Per negozi', '🏪 La vetrina', '🎁 Regali', '📱 «Avvicina', '🌈', '🙋', '⚖️', '📣 Pubblicità', '🎨 Scegliere l\'icona'], vid: ['pinnegozi', 'campagne', 'cassa', 'nfc'], act: [['#/business', '⭐ Pagina per le attività']] },
  { k: 'locali', e: '🍺', n: 'Bar, pub e ristoranti', d: 'Consumazioni regalate, cacce al tesoro e il banco che parla.',
    steps: [`Ti attiviamo noi: scrivici su <a href="${WA_UBI}" target="_blank" rel="noopener">WhatsApp 351 666 1495</a> e prepariamo il tuo Cruscotto e la Cassa.`, '<b>Regala una consumazione</b>: il cliente paga al banco e manda il regalo a chi vuole, da ritirare da te.', '<b>Caccia al tesoro del locale</b>: tappe in sequenza e un premio finale con codice unico, da ritirare in cassa.', '<b>Cartoncino NFC e QR</b> sul bancone: si avvicina il telefono e si apre la tua vetrina.', 'Alla <b>Cassa</b> controlli i codici con il PIN e segni i regali ritirati. Il <b>Cruscotto</b> mostra i numeri.'],
    faq: ['🗺️ Caccia', '🎁 Regali', '🏪 Per negozi', '📱 «Avvicina', '⚖️', '🙋'], vid: ['consumazione', 'caccia', 'nfc', 'cassa'], act: [['#/business', '⭐ Pagina per le attività']] },
  { k: 'creator', e: '⭐', n: 'Creator e food blogger', d: 'La tua pagina pubblica, i tuoi percorsi e i tuoi numeri.',
    steps: ['Dalla home tocca <b>Creator</b> e manda la candidatura: l\'amministrazione attiva il tuo spazio.', 'Nasce la tua pagina pubblica <b>ubipin.it/#/creator/nome</b>: mettila nella bio dei tuoi social.', 'Lascia pin con video, foto e link nei tuoi luoghi; per le collaborazioni a pagamento usa l\'icona <b>ADV</b>.', 'Crea <b>percorsi</b> con più tappe (per esempio gastronomici) dal tuo cruscotto.', 'Con lo <b>sciame</b> copi lo stesso pin su molti luoghi in un colpo solo.', 'Nel <b>cruscotto</b> vedi follower, visite, nuovi iscritti dai tuoi pin e da dove arrivano le persone.'],
    faq: ['⭐ Sei un creator', '⭐ Cosa sono', '🐝 Sciame', '🔗 Ogni pin', '📸 Mettere', '📤 Condividere', '🤝 Amici'], vid: ['creatorsciame', 'lascia', 'condividi', 'social'], act: [['#/creator', '⭐ Area creator'], ['#/sciame', '🐝 Sciame']] },
  { k: 'museo', e: '🏛️', n: 'Musei e gallerie', d: 'Un pin per ogni sala o opera, con la voce del curatore.',
    steps: [`Ti attiviamo noi: scrivici su <a href="${WA_UBI}" target="_blank" rel="noopener">WhatsApp 351 666 1495</a> e prepariamo il Cruscotto del museo.`, 'Un <b>pin per ogni sala o opera</b>: video del curatore, testo, link alla scheda o al restauro.', 'Un <b>percorso in ordine</b> o una caccia al tesoro per le scuole, con il premio finale.', 'Nel <b>Cruscotto</b> vedi quali sale e opere interessano di più, sala per sala, senza dati personali.', 'Dentro gli edifici il GPS è meno preciso: usa raggi di apertura più larghi.'],
    faq: ['🏛️ Ubi in un museo', '🗺️ Caccia', '🎨 Ubi Arte'], vid: ['museo', 'caccia', 'a_caccia'], act: [['#/business', '⭐ Pagina per le attività']] },
  { k: 'fiera', e: '🎪', n: 'Fiere ed espositori', d: 'L\'ente vede tutta la fiera, ogni stand vede il suo.',
    steps: [`Ti attiviamo noi: scrivici su <a href="${WA_UBI}" target="_blank" rel="noopener">WhatsApp 351 666 1495</a> con il nome della fiera e degli stand.`, 'L\'<b>ente fiera</b> riceve il link del Cruscotto e il PIN: vede il totale e la tabella <b>Per stand e sale</b>.', 'Ogni <b>espositore</b> riceve il proprio link e PIN e vede solo i numeri del suo stand.', 'Con <b>Report mensile</b> l\'espositore scarica il PDF da mostrare ai clienti.', 'I dati servono per gli sponsor e per la prossima edizione.'],
    faq: ['🎪 Ubi alla fiera'], vid: ['fiera'], act: [['#/business', '⭐ Pagina per le attività']] },
  { k: 'pittori', e: '🎨', n: 'Pittori e mostre', d: 'La tua mostra a cielo aperto, in qualsiasi città.',
    steps: ['Vai su <b>Ubi Arte</b> e tocca <b>Proponi la tua mostra</b>: raccontaci chi sei e le tue opere.', 'Prepariamo la tua <b>pagina d\'autore</b> con biografia, social e opere.', 'Le opere diventano <b>cornici numerate</b> sulla mappa, in un percorso che scegli tu: ognuna si apre solo sul posto.', 'La <b>stessa mostra</b> si copia in altre città con un tocco, adattando il percorso allo spazio.', 'Dal <b>pannello</b> vedi sblocchi, commenti e recensioni dei visitatori.', 'Le opere non si possono salvare né riprodurre senza permesso: i diritti restano tuoi.'],
    faq: ['🎨 Ubi Arte'], vid: [], act: [['#/arte/candidati', '📝 Proponi la tua mostra'], ['#/arte', '🎨 Ubi Arte']] },
  { k: 'trainer', e: '🏋️', n: 'Sport e personal trainer', d: 'Il tuo percorso di allenamento all\'aperto: 5 stazioni gratis, poi il tuo shop.',
    steps: [`Iscriviti a Ubi e compila <a href="#/sport/candidati">«Candidati come trainer»</a> (oppure scrivici su <a href="${SP_WA}" target="_blank" rel="noopener">WhatsApp 351 666 1495</a>): attiviamo la tua pagina da trainer e colleghiamo il tuo account Ubi.`, 'Dalla tua pagina tocca <b>Nuovo percorso</b>: scegli il luogo sulla mappa e quante stazioni (da 1 a 40).', 'In ogni <b>stazione</b> scrivi il nome dell\'esercizio, ripetizioni, livello e durata, spiega come si fa e incolla il link del <b>video dimostrativo</b> (YouTube, Instagram, TikTok…).', '<b>Provalo tu</b>: su ogni stazione il pulsante <b>«Guarda l\'esercizio (anteprima)»</b> la apre da casa, senza essere sul posto.', '<b>Pubblica</b>: in <i>Gestisci il percorso</i> tocca <b>Pubblica</b>. Il percorso compare sulla mappa quando anche il tuo profilo trainer è acceso da noi.', 'Le <b>prime 5 stazioni sono gratuite</b>. Dalla sesta, chi arriva vede un avviso con il pulsante verso il tuo shop.', '<b>Per vendere un percorso:</b> nel tuo shop crea una pagina dedicata a quel percorso e incolla il suo link in <b>Gestisci il percorso › Shop: link di questo percorso</b>. Così il pulsante porta l\'utente dritto alla pagina di acquisto di quel percorso.', 'Se non hai una pagina per ogni percorso, metti la <b>home del tuo shop</b>: puoi vendere, per esempio, un abbonamento.', 'Se non metti nessun link, <b>tutte le stazioni restano gratuite</b>.', '<b>Sicurezza:</b> ogni stazione ricorda di allenarsi secondo le proprie condizioni e di sentire un medico in caso di dubbi. Scegli luoghi sicuri, lontani dal traffico.'],
    faq: ['🏋️ Ubi Sport'], vid: ['trainer'], act: [['#/sport', '🏋️ Ubi Sport']] },
  { k: 'scrittori', e: '📚', n: 'Scrittori e case editrici', d: 'Il libro davanti alla libreria, con il video dell\'autore.',
    steps: ['Scegli i luoghi: le librerie dove vuoi far trovare il libro.', 'Nel pin metti il <b>video dell\'autore</b>, un estratto e il <b>link</b> per acquistare.', 'Con lo <b>sciame</b> lo stesso pin può comparire davanti a molte librerie in un colpo solo.', 'Vedi quante persone aprono il pin e il link, senza nomi né e-mail.'],
    faq: ['📚 Per scrittori', '🐝 Sciame'], vid: [], act: [['#/sciame', '🐝 Sciame']] },
  { k: 'eventi', e: '💍', n: 'Eventi e matrimoni', d: 'Pin privati per gli ospiti, da aprire sul posto.',
    steps: ['Apri la sezione <b>Eventi</b> dalla home e scegli <b>Matrimonio</b>.', 'Lascia pin privati per gli ospiti: messaggi, video, foto dei luoghi del giorno.', 'Gli invitati ricevono un avviso e-mail e aprono i pin solo arrivando sul posto.', 'Per feste e cerimonie puoi usare anche una caccia al tesoro.'],
    faq: ['💍 Matrimonio', '🗺️ Caccia'], vid: ['wedding', 'eventi'], act: [['#/eventi', '💍 Eventi']] },
  { k: 'montagna', e: '🏔️', n: 'Montagna e emergenza', d: 'Firma la cima e strumenti per i luoghi isolati.',
    steps: ['<b>Hai campo? Chiama subito il 112.</b> Gli strumenti di Ubi non sostituiscono i soccorsi e non sono certificati.', 'I <b>radioamatori</b> lasciano la firma sulla cima: callsign, cima, quota e riferimento SOTA.', 'La sezione <b>S.O.S. Montagna</b> spiega come usare la radio LoRa quando non c\'è campo.', 'In <b>Emergenza</b> trovi numeri utili e puoi lasciare pin SOS.'],
    faq: ['🏔️ Montagna', '📍 La posizione'], vid: ['montagna', 'radio', 'sosmontagna'], act: [['#/montagna', '🏔️ Montagna']] },
];
const guideBtn = (k, label) => `<a class="btn full ghost guidebtn" style="margin-top:8px" href="#/guida/${esc(k)}">📘 ${esc(label || 'Guida per il tuo settore')}</a>`;
function viewGuide(arg) {
  stopWatch();
  const r = GUIDE_ROLES.find((x) => x.k === arg);
  if (!r) {
    app.innerHTML = `<h1>📘 Guida per il tuo settore</h1><p class="muted">Scegli chi sei: trovi i passi per iniziare, i video e le risposte giuste per te.</p>
      ${GUIDE_ROLES.map((x) => `<a class="card guidecard" style="display:block;text-decoration:none;color:inherit" href="#/guida/${x.k}"><b style="font-size:17px">${x.e} ${esc(x.n)}</b><div class="small muted">${esc(x.d)}</div></a>`).join('')}
      <p class="center"><a href="#/faq">Tutta la guida e le idee</a> · <a href="#/">Torna alla mappa</a></p>`;
    window.scrollTo(0, 0); return;
  }
  const faq = r.faq.map((p) => FAQ_GUIDE.find((x) => x[0].startsWith(p))).filter(Boolean);
  app.innerHTML = `<h1>${r.e} ${esc(r.n)}</h1><p class="muted">${esc(r.d)}</p>
    <div class="card"><h2>Come iniziare</h2><ol>${r.steps.map((x) => `<li>${x}</li>`).join('')}</ol></div>
    ${r.vid.length ? `<div class="card"><h2>▶️ Video</h2>${r.vid.map((k) => videoBtn(k)).join('')}</div>` : ''}
    ${r.act.map(([h, l], i) => `<a class="btn full${i ? ' ghost' : ' accent'}" style="margin-top:8px" href="${h}">${l}</a>`).join('')}
    ${faq.length ? `<h2>Domande e risposte</h2>${faq.map(([q, a]) => `<details class="faq"><summary>${q}</summary><div>${a}</div></details>`).join('')}` : ''}
    <p class="small muted">Serve una mano? Scrivici su <a href="${WA_UBI}" target="_blank" rel="noopener">WhatsApp</a> o a info@ubipin.it.</p>
    <a class="btn full ghost" href="#/guida" style="margin-top:12px">← Tutte le guide</a>`;
  window.scrollTo(0, 0);
}
function viewFaq(arg) {
  stopWatch();
  // Salva la pagina da cui si arriva (prima di sovrascrivere l'hash con #/faq/…)
  const _prev = store.get('ubi_faq_back');
  const det = ([q, a], open = false) => {
    const id = q.startsWith('📍 La posizione') ? 'posizione' : q.startsWith('📣 Pubblicità') ? 'pubblicita' : q.startsWith('🏪 Per negozi') ? 'negozi' : q.startsWith('🎁 Regali') ? 'regali' : '';
    return `<details class="faq"${id ? ` id="faq-${id}"` : ''}${open || (id && arg === id) ? ' open' : ''}><summary>${q}</summary><div>${a}</div></details>`;
  };
  const backHref = _prev || '#/';
  app.innerHTML = `
    <h1>Guida e idee</h1>
    <p class="muted">Tutto quello che serve per usare Ubi, passo passo, e qualche idea per iniziare.</p>
    <div class="card small" id="faqlang" translate="no"><p><b>🌐 Lingua · Language · Idioma · Sprache · Langue</b></p>
      <p>🇮🇹 Per cambiare lingua tocca <b>🌐</b> in alto.<br>🇬🇧 To change language, tap <b>🌐</b> at the top.<br>🇪🇸 Para cambiar de idioma, toca <b>🌐</b> arriba.<br>🇩🇪 Um die Sprache zu ändern, tippe oben auf <b>🌐</b>.<br>🇫🇷 Pour changer de langue, touchez <b>🌐</b> en haut.</p>
      <button type="button" class="ghost full" id="faqlangbtn">🌐 Language</button></div>
    ${guideBtn('', 'Guida per il tuo settore: negozio, creator, museo, sport…')}
    ${guideBtn('trainer', 'Guida per Sport e personal trainer')}
    <div class="seg" id="faqtabs"><button class="on" data-t="g">Come si usa</button><button data-t="i">Idee</button></div>
    <div id="faq-g">${FAQ_GUIDE.map((x, i) => det(x, i === 0)).join('')}</div>
    <div id="faq-i" hidden>${FAQ_IDEAS.map(([t, tags, body]) => `<details class="faq"><summary>${t}</summary><div>${body}
      <p class="muted small">Tag consigliati: ${tags.split(', ').map((x) => '#' + x).join(' ')}</p></div></details>`).join('')}</div>
    <div class="card center" style="margin-top:16px"><h2 style="margin:0 0 4px">${T2('Assistenza', 'Support')}</h2><p class="muted small" style="margin:0 0 12px">${T2('Non trovi la risposta? Scrivici.', 'Can\'t find the answer? Write to us.')}</p>
      <div style="display:flex;gap:18px;justify-content:center">
        <a href="${WA_UBI}?text=${encodeURIComponent(T2('Ciao, ho una domanda su Ubi', 'Hi, I have a question about Ubi'))}" target="_blank" rel="noopener" aria-label="WhatsApp" style="width:64px;height:64px;border-radius:50%;background:#25d366;color:#fff;display:flex;align-items:center;justify-content:center;font-size:32px;text-decoration:none">💬</a>
        <a href="mailto:info@ubipin.it?subject=${encodeURIComponent(T2('Assistenza Ubi', 'Ubi support'))}" aria-label="Email" style="width:64px;height:64px;border-radius:50%;background:#1f3a5f;color:#fff;display:flex;align-items:center;justify-content:center;font-size:30px;text-decoration:none">✉️</a></div>
      <p class="small muted" style="margin:10px 0 0">WhatsApp 351 666 1495 · info@ubipin.it</p></div>
    <a class="btn full" href="${backHref}" id="faq-back" style="margin-top:16px">← Torna indietro</a>`;
  $('#faq-back').onclick = () => store.set('ubi_faq_back', null);
  $('#faqlangbtn').onclick = openLangMenu;
  $('#faqtabs').onclick = (e) => {
    const b = e.target.closest('button'); if (!b) return;
    [...$('#faqtabs').children].forEach((x) => x.classList.toggle('on', x === b));
    $('#faq-g').hidden = b.dataset.t !== 'g'; $('#faq-i').hidden = b.dataset.t !== 'i';
  };
  if (arg && $(`#faq-${arg}`)) $(`#faq-${arg}`).scrollIntoView({ block: 'start' }); else window.scrollTo(0, 0);
}

// ======================= UBI ARTE =======================
// Mostre a cielo aperto: un percorso di opere (pin numerati) in un luogo, clonabile ovunque.
// Le opere sono pin normali con tag «arte» e «art-N» (numero visibile sulla mappa) e una scheda (contents.art).
const setArtTheme = (on, sport = false) => { document.body.classList.toggle('artt', !!on); document.body.classList.toggle('sport', !!on && !!sport); };
// Diritti d'autore: avviso sotto le opere e niente «salva immagine» con la pressione lunga o il tasto destro
const artCopyright = (name) => `<p class="artcopy">© ${esc(name || T2("l'artista", 'the artist'))} · ${T2('Tutti i diritti riservati.', 'All rights reserved.')} ${T2("Le immagini delle opere non possono essere salvate, copiate, riprodotte, modificate, condivise o usate in alcun modo senza l'autorizzazione scritta dell'autore.", "Artwork images may not be saved, copied, reproduced, altered, shared or used in any way without the author's written permission.")}</p>`;
document.addEventListener('contextmenu', (e) => { if (document.body.classList.contains('artt') && e.target.tagName === 'IMG') e.preventDefault(); });
document.addEventListener('dragstart', (e) => { if (document.body.classList.contains('artt') && e.target.tagName === 'IMG') e.preventDefault(); });
const artSrc = () => { try { const a = JSON.parse(store.get('ubi_art_src') || 'null'); return a && Date.now() - (a.t || 0) < 7 * 864e5 ? a : null; } catch { return null; } };
const ART_KINDS = { pittore: 'Pittore', scultore: 'Scultore', fotografo: 'Fotografo', illustratore: 'Illustratore', artista: 'Artista', trainer: 'Trainer' };
const ART_SOCIALS = [['instagram', 'Instagram', '📸'], ['facebook', 'Facebook', '📘'], ['youtube', 'YouTube', '▶️'], ['tiktok', 'TikTok', '🎵'], ['linkedin', 'LinkedIn', '💼'], ['sito', 'Sito', '🌐'], ['stampa', 'Kit stampa', '📰']];
const ART_WA = 'https://wa.me/393516661495?text=' + encodeURIComponent('Ciao, sono un artista e vorrei la mia mostra su Ubi Arte.');
const artStepOf = (c) => { const t = (c.tags || []).find((x) => /^art-\d+$/.test(x)); return t ? +t.slice(4) : null; };
const isArt = (c) => (c.tags || []).includes('arte');
const artBadge = (n, extra = '') => `<span class="tico artb ${extra}" title="Opera${n ? ' ' + n : ''}">${n || '🎨'}</span>`;
const artAvatar = (a, cls = 'artav') => (a && a.photo_url ? `<img class="${cls}" src="${esc(a.photo_url)}" alt="">` : `<span class="${cls} artav0">${isTr(a) ? '🏋️' : '🎨'}</span>`);
const artSocialBtns = (a, slug = '') => {
  const s = a.socials || {};
  const btns = ART_SOCIALS.filter(([k]) => s[k]).map(([k, n, e]) => `<a class="btn ghost artsoc" href="${esc(s[k])}" target="_blank" rel="noopener" data-artclick="${k}" data-artist="${esc(a.id || '')}" data-slug="${esc(slug)}">${e} ${n}</a>`).join('');
  return btns ? `<div class="artsocs">${btns}</div>` : '';
};
const artShopBtn = (a, slug = '') => (a.shop_url ? `<a class="btn full artshop" href="${esc(a.shop_url)}" target="_blank" rel="noopener" data-artclick="shop" data-artist="${esc(a.id || '')}" data-slug="${esc(slug)}">🛒 ${isTr(a) ? T2('Lo shop di', 'The shop of') : T2('Le opere in vendita di', 'Artworks for sale by')} ${esc(a.name)}</a>` : '');
document.addEventListener('click', (e) => { const a = e.target.closest('[data-artclick]'); if (a && a.dataset.artist) B.artClick(a.dataset.artist, a.dataset.artclick, a.dataset.slug || null); });
// righe della scheda visibili a tutti
const artFacts = (x) => [x.year, x.technique, x.size].filter(Boolean).map(esc).join(' · ');

// Intestazione di un'opera: artista, mostra, numero
function artHead(art, slug) {
  const a = art.artist; const e = art.exhibition || {};
  return `<a class="artstrip" href="#/artista/${esc(a.slug)}">${artAvatar(a)}<span><b>${esc(a.name)}</b><small>${esc(ART_KINDS[a.kind] || '')}</small></span><span class="artgo">›</span></a>
    <div class="msg info small artline">${isTr(a) ? '🏋️ ' + T2('Stazione', 'Station') : '🎨 ' + T2('Opera', 'Artwork')} <b>${art.step || '?'}</b> ${T2('di', 'of')} ${art.steps} · ${isTr(a) ? T2('percorso', 'route') : T2('mostra', 'exhibition')} <a href="#/mostra/${esc(e.id)}">«${esc(e.title || '')}»</a>${e.place_name ? ` · ${esc(e.place_name)}` : ''}</div>
    ${art.step === 1 ? `<a class="btn ghost full" href="#/mostra/${esc(e.id)}">📖 ${isTr(a) ? T2('Leggi la presentazione del percorso', 'Read the route introduction') : T2('Leggi la presentazione della mostra', 'Read the exhibition introduction')}</a>` : ''}
    ${artFacts(art.art || {}) ? `<p class="artfacts">${artFacts(art.art)}</p>` : ''}
    ${art.can_preview ? `<button class="ghost full artprev" id="artprev" type="button">👁 ${isTr(art.artist) ? T2("Guarda l'esercizio (anteprima)", 'Watch the exercise (preview)') : T2("Anteprima dell'artista: apri da qui", "Artist preview: open from here")}</button>` : ''}`;
}

// Scheda completa dopo lo sblocco
async function artSheet(slug, box) {
  if (!box) return;
  const art = await B.artInfo(slug); if (!art || !document.body.contains(box)) return;
  if (isTr(art.artist)) return sportSheet(art, box, slug);
  const x = art.art || {}; const a = art.artist;
  const vid = x.video ? renderMedia('link', { external_url: x.video }) : '';
  const nx = art.next;
  box.innerHTML = `${artCopyright(a.name)}
    ${vid ? `<div class="card media artvid"><h3>🎬 ${T2("L'opera raccontata", 'The artwork explained')}</h3>${vid}</div>` : ''}
    ${x.comment ? `<div class="card artq"><h3>🖌️ ${T2("Le parole dell'artista", "The artist's words")}</h3><blockquote>${linkify(x.comment)}</blockquote><p class="muted small">— ${esc(a.name)}</p></div>` : ''}
    ${x.critic ? `<div class="card artq"><h3>📰 ${T2('La critica', 'The review')}</h3><blockquote>${linkify(x.critic)}</blockquote>${x.critic_by ? `<p class="muted small">— ${esc(x.critic_by)}</p>` : ''}</div>` : ''}
    ${x.sold_to ? `<div class="card artsold">🏛️ ${T2('Opera acquistata da', 'Artwork acquired by')} <b>${esc(x.sold_to)}</b></div>` : ''}
    ${x.live ? `<div class="card"><h3>📍 ${T2('Dove vederla dal vivo', 'Where to see it live')}</h3><p>${linkify(x.live)}</p></div>` : ''}
    <div class="card artfollow"><h3>${T2('Ti è piaciuta?', 'Did you like it?')}</h3><p class="muted small">${T2('Segui', 'Follow')} ${esc(a.name)}${T2(' e scopri le sue altre mostre.', ' and discover the other exhibitions.')}</p>
      ${artSocialBtns(a, slug)}${artShopBtn(a, slug)}<a class="btn ghost full" href="#/artista/${esc(a.slug)}">🎨 ${T2('La pagina di', 'The page of')} ${esc(a.name)}</a>
      <p class="small center" style="margin:8px 0 0"><a href="#/arte/candidati">${T2('Sei un artista? Porta la tua mostra su Ubi', 'Are you an artist? Bring your exhibition to Ubi')} →</a></p></div>
    ${nx ? `<div class="card artnext"><h3>➡️ ${T2('Prossima opera', 'Next artwork')}: ${nx.step}</h3><p><b>${esc(nx.title)}</b></p>
      <a class="btn full accent" href="#/c/${esc(nx.slug)}">${T2('Vai alla prossima opera', 'Go to the next artwork')}</a>
      <a class="btn ghost full" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${nx.lat},${nx.lng}&travelmode=walking">${T2('Indicazioni a piedi', 'Walking directions')} ↗</a></div>`
      : `<div class="card artnext center"><h3>🎉 ${T2('Hai visto tutta la mostra!', 'You have seen the whole exhibition!')}</h3><p class="small"><a href="#/arte/candidati">🎨 ${T2('Sei un artista? Porta anche tu la tua mostra su Ubi', 'Are you an artist? Bring your exhibition to Ubi')}</a></p><p class="muted small">${T2('Lascia una recensione qui sotto: la leggerà anche chi verrà dopo di te.', 'Leave a review below: the next visitors will read it too.')}</p></div>`}`;
}


// ---------- Ubi Sport: scheda di una stazione (esercizio) e avviso verso lo shop dalla sesta
async function sportSheet(art, box, slug) {
  const x = art.art || {}; const a = art.artist; const e = art.exhibition || {}; const nx = art.next;
  const shop = spShopOf(e, a); const okKey = 'ubi_sport_ok_' + (e.id || '');
  const gated = !!shop && art.step > SP_FREE && !store.get(okKey) && !art.can_preview;
  const vid = x.video ? (/\.mp4(\?|$)/i.test(x.video) ? `<video src="${esc(x.video)}" controls playsinline loop preload="metadata" style="width:100%;border-radius:12px"></video>` : renderMedia('link', { external_url: x.video })) : '';
  const warn = `<p class="msg info small">⚠️ ${T2('Allenati secondo le tue condizioni. In caso di dubbi sulla tua salute, consulta un medico.', 'Train according to your own condition. If in doubt about your health, see a doctor.')}</p>`;
  const notice = `<div class="card spnotice center"><h3>🏅 ${T2(`Hai completato le prime ${SP_FREE} stazioni gratuite!`, `You completed the first ${SP_FREE} free stations!`)}</h3>
      <p>${T2('Il resto del percorso è nello shop di', 'The rest of the route is in the shop of')} <b>${esc(a.name)}</b>.</p>
      <a class="btn full accent" href="${esc(shop)}" target="_blank" rel="noopener" data-artclick="shop" data-artist="${esc(a.id || '')}" data-slug="${esc(slug)}">🛒 ${T2('Vai allo shop', 'Go to the shop')}</a>
      <button class="ghost full" id="spok" type="button" style="margin-top:8px">${T2('Ho già acquistato: continua', 'I already bought it: continue')}</button></div>`;
  const body = `${vid ? `<div class="card media artvid"><h3>🎬 ${T2('Come si fa', 'How to do it')}</h3>${vid}</div>` : ''}
    ${x.comment ? `<div class="card artq"><h3>💬 ${T2('Il consiglio del trainer', "The trainer's tip")}</h3><blockquote>${linkify(x.comment)}</blockquote><p class="muted small">— ${esc(a.name)}</p></div>` : ''}
    ${warn}
    <div class="card artfollow"><h3>${T2('Ti è piaciuto?', 'Did you like it?')}</h3><p class="muted small">${T2('Segui', 'Follow')} ${esc(a.name)}${T2(' e scopri gli altri percorsi.', ' and discover the other routes.')}</p>
      ${artSocialBtns(a, slug)}${artShopBtn(a, slug)}<a class="btn ghost full" href="#/artista/${esc(a.slug)}">🏋️ ${T2('La pagina di', 'The page of')} ${esc(a.name)}</a></div>
    ${nx ? `<div class="card artnext"><h3>➡️ ${T2('Prossima stazione', 'Next station')}: ${nx.step}</h3><p><b>${esc(nx.title)}</b></p>
      <a class="btn full accent" href="#/c/${esc(nx.slug)}">${T2('Vai alla prossima stazione', 'Go to the next station')}</a>
      <a class="btn ghost full" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${nx.lat},${nx.lng}&travelmode=walking">${T2('Indicazioni a piedi', 'Walking directions')} ↗</a></div>`
      : `<div class="card artnext center"><h3>🎉 ${T2('Percorso completato!', 'Route completed!')}</h3><p class="muted small">${T2('Lascia una risposta qui sotto: la leggerà anche chi verrà dopo di te.', 'Leave a reply below: those who come after you will read it.')}</p></div>`}`;
  box.innerHTML = gated ? notice : body;
  const ok = box.querySelector('#spok'); if (ok) ok.onclick = () => { store.set(okKey, '1'); sportSheet(art, box, slug); };
}

// ---------- Sezione Arte
async function viewArte() {
  setArtTheme(true);
  app.innerHTML = '<p class="muted center">…</p>';
  const list = (await B.artistsList()).filter((a) => !isTr(a));
  app.innerHTML = `<section class="arthero"><p class="artk">UBI ARTE</p><h1>${T2('Mostre a cielo aperto', 'Open-air exhibitions')}</h1>
      <p>${T2("Le opere degli artisti nascoste in piazze, parchi e boschi. Le scopri solo quando ci arrivi: una alla volta, dalla prima all'ultima.", 'Artworks hidden in squares, parks and woods. You discover them only when you get there, one by one.')}</p></section>
    <h2>🖼️ ${T2('Pittori', 'Painters')}</h2>
    ${list.length ? list.map((a) => `<a class="card artcard" href="#/artista/${esc(a.slug)}">${artAvatar(a, 'artav lg')}<span><b>${esc(a.name)}</b><small>${esc(a.tagline || ART_KINDS[a.kind] || '')}</small>
      <small class="muted">${a.exhibitions} ${a.exhibitions === 1 ? T2('mostra', 'exhibition') : T2('mostre', 'exhibitions')}</small></span><span class="artgo">›</span></a>`).join('')
      : `<div class="card muted center">${T2('Le prime mostre stanno arrivando.', 'The first exhibitions are coming.')}</div>`}
    <div class="card artjoin"><h3>${T2('Sei un artista?', 'Are you an artist?')}</h3><p class="small">${T2('Porta le tue opere in una piazza, in un parco o in un locale, anche in più città insieme. Ti aiutiamo noi a costruire la mostra.', 'Bring your artworks to a square, a park or a venue, even in many cities at once. We help you build the exhibition.')}</p>
      <a class="btn full accent" href="#/arte/candidati">📝 ${T2('Proponi la tua mostra', 'Propose your exhibition')}</a>
      <a class="btn full ghost" href="${ART_WA}" target="_blank" rel="noopener" style="margin-top:8px">💬 ${T2('Scrivici su WhatsApp', 'Message us on WhatsApp')}</a></div>
    <a class="btn ghost full" href="#/">${T2('Torna a Ubi', 'Back to Ubi')}</a>`;
}


// ---------- Sezione Sport: trainer e percorsi di allenamento
async function viewSport() {
  setArtTheme(true, true);
  app.innerHTML = '<p class="muted center">…</p>';
  const list = (await B.artistsList()).filter((a) => isTr(a));
  app.innerHTML = `<section class="arthero"><p class="artk">UBI SPORT</p><h1>${T2('Allenati all\'aperto, stazione dopo stazione', 'Train outdoors, station after station')}</h1>
      <p>${T2("Percorsi di allenamento creati dai trainer: in ogni stazione, che si apre solo arrivando sul posto, trovi l'esercizio spiegato in video. Le prime 5 stazioni sono gratuite.", 'Training routes made by trainers: at each station, which opens only when you arrive, you find the exercise explained in a video. The first 5 stations are free.')}</p></section>
    <h2>🏋️ ${T2('I trainer', 'The trainers')}</h2>
    ${list.length ? list.map((a) => `<a class="card artcard" href="#/artista/${esc(a.slug)}">${artAvatar(a, 'artav lg')}<span><b>${esc(a.name)}</b><small>${esc(a.tagline || 'Trainer')}</small>
      <small class="muted">${a.exhibitions} ${a.exhibitions === 1 ? T2('percorso', 'route') : T2('percorsi', 'routes')}</small></span><span class="artgo">›</span></a>`).join('')
      : `<div class="card muted center">${T2('I primi percorsi stanno arrivando.', 'The first routes are coming.')}</div>`}
    <div class="card artjoin"><h3>${T2('Sei un trainer?', 'Are you a trainer?')}</h3><p class="small">${T2('Crea il tuo percorso di allenamento in un parco o in una piazza: esercizi spiegati in video, le prime 5 stazioni gratis e poi il tuo shop. Ti aiutiamo noi a cominciare.', 'Create your training route in a park or a square: exercises explained in video, the first 5 stations free and then your shop. We help you get started.')}</p>
      <a class="btn full accent" href="#/sport/candidati">📝 ${T2('Candidati come trainer', 'Apply as a trainer')}</a>
      <a class="btn full ghost" href="${SP_WA}" target="_blank" rel="noopener">💬 ${T2('Oppure scrivici su WhatsApp', 'Or message us on WhatsApp')}</a>
      ${guideBtn('trainer', T2('Guida per trainer', 'Guide for trainers'))}</div>
    <a class="btn ghost full" href="#/">${T2('Torna a Ubi', 'Back to Ubi')}</a>`;
}

// ---------- Pagina dell'artista
async function viewArtist(slug, user) {
  setArtTheme(true);
  app.innerHTML = '<p class="muted center">…</p>';
  const p = await B.artistPage(slug);
  if (!p) { app.innerHTML = `<div class="card center"><h2>${T2('Pagina non disponibile', 'Page not available')}</h2><a class="btn" href="#/arte">Ubi Arte</a></div>`; return; }
  const a = p.artist; const tr = isTr(a); setArtTheme(true, tr);
  if (!user) { store.set('ubi_art_src', JSON.stringify({ slug: a.slug, name: a.name, photo_url: a.photo_url, t: Date.now() })); if (!store.get('ubi_from_pin')) store.set('ubi_from_pin', 'artista:' + a.slug); }
  const works = (a.works || []).filter((w) => w && w.url).slice(0, 3);
  const exs = p.exhibitions || [], places = p.places || [];
  app.innerHTML = `
    ${p.is_me ? `<div class="msg info small">${a.active ? '' : '🔒 ' + T2('Pagina non ancora pubblica: la vedete solo tu e l\'amministratore.', 'Not public yet.') + ' '}<a href="#/arte-pannello/${esc(a.slug)}"><b>📊 ${T2('Apri il pannello', 'Open the dashboard')}</b></a></div>` : ''}
    <section class="arthero artist">${artAvatar(a, 'artav xl')}<p class="artk">${esc((ART_KINDS[a.kind] || '').toUpperCase())}</p><h1>${esc(a.name)}</h1>
      ${a.tagline ? `<p class="arttag">${esc(a.tagline)}</p>` : ''}</section>
    ${artSocialBtns(a)}
    ${works.length ? `<div class="artworks n${works.length}">${works.map((w) => `<figure><img src="${esc(w.url)}" alt=""><figcaption>${esc(w.title || '')}</figcaption></figure>`).join('')}</div>` : ''}
    ${a.bio ? `<div class="card artbio">${linkify(a.bio)}</div>` : ''}
    ${works.length ? artCopyright(a.name) : ''}
    <h2>${tr ? '🏃 ' + T2('I percorsi su Ubi', 'Routes on Ubi') : '🗺️ ' + T2('Le mostre su Ubi', 'Exhibitions on Ubi')}</h2>
    ${exs.length ? `<div id="amap" class="map"></div><div id="exlist">${exs.map((e) => `<a class="card artex" href="#/mostra/${esc(e.id)}" data-lat="${e.lat || ''}" data-lng="${e.lng || ''}">
        <b>${esc(e.title)}</b><small>${esc(e.place_name || '')} · ${e.steps} ${tr ? T2('stazioni', 'stations') : T2('opere', 'artworks')}${e.published ? '' : ' · 🔒 ' + T2('non pubblicata', 'not published')}</small><span class="edist"></span></a>`).join('')}</div>`
      : `<div class="card muted">${tr ? T2('Nessun percorso pubblicato per ora.', 'No routes yet.') : T2('Nessuna mostra pubblicata per ora.', 'No exhibitions yet.')}</div>`}
    ${places.length ? `<h2>🏛️ ${T2('Le opere dal vivo', 'See the artworks live')}</h2>${places.map((x) => `<div class="card artplace"><b>${esc(x.name)}</b>
        ${x.works ? `<p class="small">${esc(x.works)}</p>` : ''}<p class="muted small">${esc(x.address || '')}${x.from_date || x.to_date ? ` · ${x.from_date ? T2('dal', 'from') + ' ' + new Date(x.from_date).toLocaleDateString(LOC) : ''} ${x.to_date ? T2('al', 'to') + ' ' + new Date(x.to_date).toLocaleDateString(LOC) : ''}` : ''}</p>
        <div class="row">${x.lat != null ? `<a class="btn ghost" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${x.lat},${x.lng}">${T2('Indicazioni', 'Directions')} ↗</a>` : ''}${x.link ? `<a class="btn ghost" href="${esc(x.link)}" target="_blank" rel="noopener">${T2('Info', 'Info')} ↗</a>` : ''}</div></div>`).join('')}` : ''}
    <a class="btn full ghost" href="#/recensioni/${esc(a.slug)}">⭐ ${T2('Le recensioni', 'Reviews')} (${p.reviews || 0})</a>
    ${artShopBtn(a)}
    <a class="btn ghost full" href="${tr ? '#/sport' : '#/arte'}" style="margin-top:10px">← ${tr ? 'Ubi Sport' : 'Ubi Arte'}</a>`;
  if (exs.length) waitLeaflet().then(() => {
    const el = $('#amap'); if (!el || !document.body.contains(el)) return;
    const pts = exs.filter((e) => e.lat != null);
    const map = makeMap(el, pts[0]?.lat || 42.5, pts[0]?.lng || 12.5, pts.length ? 12 : 5); if (!map) return;
    pts.forEach((e) => L.marker([e.lat, e.lng], { icon: L.divIcon({ className: '', iconSize: [34, 34], iconAnchor: [17, 17], html: artBadge('') }), title: e.title }).on('click', () => { location.hash = `#/mostra/${e.id}`; }).addTo(map));
    places.filter((x) => x.lat != null).forEach((x) => L.marker([x.lat, x.lng], { icon: L.divIcon({ className: '', iconSize: [30, 30], iconAnchor: [15, 15], html: '<span class="tico" style="background:#1d1a16">🏛️</span>' }), title: x.name }).addTo(map));
    if (pts.length > 1) map.fitBounds(pts.map((e) => [e.lat, e.lng]), { padding: [30, 30], maxZoom: 15 });
  });
  getPos().then((pos) => {   // la mostra più vicina in cima
    const cards = [...document.querySelectorAll('#exlist .artex')]; if (!cards.length) return;
    cards.forEach((c) => { if (c.dataset.lat) { const d = distanceM(pos.lat, pos.lng, +c.dataset.lat, +c.dataset.lng); c.dataset.d = d; c.querySelector('.edist').textContent = fmtDist(d); } });
    cards.sort((x, y) => (+x.dataset.d || 1e12) - (+y.dataset.d || 1e12)).forEach((c) => $('#exlist').append(c));
  }).catch(() => {});
}

async function viewArtReviews(slug) {
  setArtTheme(true);
  const [p, rows] = await Promise.all([B.artistPage(slug), B.artistReviews(slug).catch(() => [])]);
  const a = p?.artist || { name: '' };
  const kind = { photo: '📷 ' + T2('ha lasciato una foto', 'left a photo'), video: '🎥 ' + T2('ha lasciato un videomessaggio', 'left a video message'), audio: '🎙 ' + T2('ha lasciato un audio', 'left an audio') };
  app.innerHTML = `<a class="artstrip" href="#/artista/${esc(slug)}">${artAvatar(a)}<span><b>${esc(a.name)}</b><small>${T2('Recensioni dalle mostre', 'Reviews from the exhibitions')}</small></span><span class="artgo">›</span></a>
    <h1>⭐ ${T2('Recensioni', 'Reviews')} (${rows.length})</h1>
    ${rows.length ? rows.map((r) => `<div class="card review"><div class="replyhead"><b>${esc(r.author)}</b> <span class="muted small">· ${fmtDate(r.created_at)}</span></div>
      ${r.text_body ? `<blockquote>${linkify(r.text_body)}</blockquote>` : ''}${r.media_type !== 'text' ? `<p class="muted small">${kind[r.media_type] || ''}</p>` : ''}
      <p class="muted small">🎨 «${esc(r.title)}»${r.place_name ? ` · ${esc(r.place_name)}` : ''}</p></div>`).join('')
      : `<div class="card muted center">${T2('Ancora nessuna recensione. Sblocca un\'opera e lascia la prima!', 'No reviews yet.')}</div>`}
    <a class="btn ghost full" href="#/artista/${esc(slug)}">← ${esc(a.name)}</a>`;
}

// ---------- Anteprima privata di una mostra (link segreto: tutte le opere, da qualsiasi luogo, senza iscriversi)
async function viewArtPreview(token) {
  setArtTheme(true);
  app.innerHTML = '<p class="muted center">…</p>';
  let p = null; try { p = await B.exhibitionByToken(token); } catch { /* link non valido */ }
  if (!p) { app.innerHTML = `<div class="card center"><h2>${T2('Anteprima non disponibile', 'Preview not available')}</h2><p class="muted">${T2('Il link è scaduto o è stato disattivato.', 'The link has expired or was turned off.')}</p><a class="btn" href="#/">Ubi</a></div>`; return; }
  const e = p.exhibition, a = p.artist, stops = p.stops || [];
  const works = (a.works || []).filter((w) => w && w.url).slice(0, 3);
  const det = (x) => [x.year, x.technique, x.size].filter(Boolean).map(esc).join(' · ');
  app.innerHTML = `<div class="msg info small">🔒 ${T2('Anteprima privata: la mostra non è ancora pubblica. Per favore non condividere questo link.', 'Private preview: not public yet. Please do not share this link.')}</div>${artCopyright(a.name)}
    <section class="arthero artist">${artAvatar(a, 'artav xl')}<p class="artk">${esc((ART_KINDS[a.kind] || '').toUpperCase())}</p><h1>${esc(a.name)}</h1>${a.tagline ? `<p class="arttag">${esc(a.tagline)}</p>` : ''}</section>
    ${artSocialBtns({ ...a, id: null })}
    ${works.length ? `<div class="artworks n${works.length}">${works.map((w) => `<figure><img src="${esc(w.url)}" alt=""><figcaption>${esc(w.title || '')}</figcaption></figure>`).join('')}</div>` : ''}
    ${a.bio ? `<div class="card artbio">${linkify(a.bio)}</div>` : ''}
    <section class="arthero ex"><p class="artk">${T2('MOSTRA A CIELO APERTO', 'OPEN-AIR EXHIBITION')}${e.place_name ? ' · ' + esc(e.place_name.toUpperCase()) : ''}</p><h1>${esc(e.title)}</h1>
      ${e.subtitle ? `<p class="arttag">${esc(e.subtitle)}</p>` : ''}<p class="small">${stops.length} ${T2('opere', 'artworks')} · ${T2('sul posto si aprono una alla volta, arrivando vicino', 'on site they open one by one as you get close')}</p></section>
    <div id="pvintro">${e.intro ? `<div class="card artbio">${linkify(e.intro)}</div>` : ''}</div>
    <div id="pvmap" class="map tall"></div><p class="small muted center">${T2('Tocca un numero sulla mappa per vedere l\'opera.', 'Tap a number on the map to see the artwork.')}</p>
    ${stops.map((s) => { const x = s.art || {}; return `<div class="card pvwork" id="pv-${s.step}">${artBadge(s.step, 'sm')}<h2>${esc(s.title)}</h2>${det(x) ? `<p class="small muted">${det(x)}</p>` : ''}
      ${s.url ? `<img class="pvimg" src="${esc(s.url)}" alt="${esc(s.title)}" loading="lazy">` : `<p class="muted small">${T2('Foto in arrivo', 'Photo coming soon')}</p>`}
      ${s.text ? `<p>${linkify(s.text)}</p>` : ''}${x.comment ? `<p class="small"><b>${T2('L\'artista', 'The artist')}:</b> ${linkify(x.comment)}</p>` : ''}
      ${x.critic ? `<p class="small"><i>${linkify(x.critic)}</i>${x.critic_by ? ` — ${esc(x.critic_by)}` : ''}</p>` : ''}
      ${x.video ? `<a class="btn ghost" href="${esc(x.video)}" target="_blank" rel="noopener">🎬 Video</a>` : ''}</div>`; }).join('')}
    ${artCopyright(a.name)}
    <div class="card center"><p>${T2('Ti piace? Su Ubi le opere si scoprono camminando, nei luoghi veri.', 'On Ubi artworks are discovered by walking, in real places.')}</p><a class="btn accent" href="#/">📍 ${T2('Scopri Ubi', 'Discover Ubi')}</a></div>`;
  waitLeaflet().then(() => {
    const el = $('#pvmap'); if (!el || !document.body.contains(el) || !stops.length) return;
    const map = makeMap(el, stops[0].lat, stops[0].lng, 17); if (!map) return;
    const go = (sel) => { const c = $(sel); if (!c) return; c.scrollIntoView({ behavior: 'smooth', block: 'start' }); c.classList.remove('pvhi'); void c.offsetWidth; c.classList.add('pvhi'); };
    stops.forEach((s) => L.marker([s.lat, s.lng], { icon: L.divIcon({ className: '', iconSize: [30, 30], iconAnchor: [15, 15], html: artBadge(s.step, '') }), title: s.title }).on('click', () => go(`#pv-${s.step}`)).addTo(map));
    const g = artEntrance(stops[0], stops[1]);
    L.marker([g.lat, g.lng], { icon: artEntranceIcon({ ...g, id: e.id, title: e.title, artist: a.name, kind: a.kind, steps: stops.length }, false), zIndexOffset: 2000 }).on('click', () => go('#pvintro')).addTo(map);
    if (stops.length > 1) L.polyline(stops.map((s) => [s.lat, s.lng]), { color: '#b08a3e', weight: 2, dashArray: '4 6' }).addTo(map);
    { const g = artEntrance(stops[0], stops[1]); map.fitBounds([...stops.map((s) => [s.lat, s.lng]), [g.lat, g.lng]], g.lng < g.s_lng ? { paddingTopLeft: [130, 60], paddingBottomRight: [30, 30], maxZoom: 19 } : { paddingTopLeft: [30, 60], paddingBottomRight: [130, 30], maxZoom: 19 }); }
  });
}

// ---------- Pagina di una mostra
// Pagina di presentazione dei percorsi a tappe (Cammino di Santiago, Via Francigena): numeri sulla mappa + elenco tappe
const PERCORSI = {
  'cammino-santiago': { tag: 'cammino-santiago', emoji: '🐚',
    title: ['Cammino di Santiago · Cammino Francese', 'Camino de Santiago · French Way'],
    sub: ['Sette tappe, da Roncisvalle a Santiago di Compostela', 'Seven stages, from Roncesvalles to Santiago de Compostela'],
    intro: ['Il Cammino Francese è la strada più battuta dai pellegrini verso la tomba di san Giacomo. Qui trovi sette tappe sulla mappa: a ognuna scopri la storia del luogo.', 'The French Way is the most popular pilgrim road to the tomb of Saint James. Here are seven stages on the map: at each one you discover the story of the place.'] },
  'via-francigena': { tag: 'via-francigena', emoji: '🥾',
    title: ['Via Francigena · il tratto italiano', 'Via Francigena · the Italian stretch'],
    sub: ['Otto tappe, da Aosta a Roma', 'Eight stages, from Aosta to Rome'],
    intro: ['La Via Francigena portava i pellegrini dall\'Europa occidentale fino a Roma. Qui trovi otto tappe sulla mappa, da Aosta a Piazza San Pietro: a ognuna scopri la storia del luogo.', 'The Via Francigena led pilgrims from western Europe to Rome. Here are eight stages on the map, from Aosta to St Peter\'s Square: at each one you discover the story of the place.'] },
};
async function viewPercorso(key) {
  const P = PERCORSI[key];
  if (!P) { app.innerHTML = `<div class="card center"><h2>${T2('Percorso non disponibile', 'Route not available')}</h2><a class="btn" href="#/">Ubi</a></div>`; return; }
  const [ti, tien] = P.title, [su, suen] = P.sub, [intro, introen] = P.intro;
  app.innerHTML = `<div class="card center muted">${T2('Carico…', 'Loading…')}</div>`;
  let l = []; try { l = await B.pinsByTag(P.tag); } catch { l = []; }
  l = l.map((c) => ({ ...c, n: routeStepOf(c) || 99 })).sort((a, b) => a.n - b.n);
  const nm = (t) => String(t || '').replace(/^.*? · \d+\/\d+ · /, '');
  app.innerHTML = `<div class="card center"><div style="font-size:64px">${P.emoji}</div><h1>${esc(T2(ti, tien))}</h1><p class="muted">${esc(T2(su, suen))}</p></div>
    <div class="card"><p>${esc(T2(intro, introen))}</p>
      <ul class="small"><li>${T2('Ogni tappa si apre solo sul posto.', 'Each stage opens only on the spot.')}</li>
      <li>${T2('Puoi partire da quella che vuoi: sbloccata una tappa, trovi il percorso su Google Maps da lì in avanti.', 'You can start from any stage: once you unlock one, you get the route in Google Maps from there onwards.')}</li>
      <li>📸 ${T2('Sei stato qui? Rispondi al pin e lascia il tuo video o la tua foto.', 'Been here? Reply to the pin and leave your video or photo.')}</li></ul></div>
    <div class="card"><h2>${T2('Le tappe', 'The stages')}</h2>${l.length ? l.map((c) => `<a class="btn ghost full" style="margin-top:8px;text-align:left;display:flex;gap:12px;align-items:center" href="#/c/${esc(c.share_slug)}">${routeBadge(c.n)} <span>${esc(nm(c.title))}</span></a>`).join('') : `<p class="muted center">${T2('Nessuna tappa disponibile.', 'No stages available.')}</p>`}</div>
    <a class="btn ghost full" href="#/" style="margin-top:10px">${T2('← Torna alla mappa', '← Back to the map')}</a>`;
}

async function viewExhibition(id) {
  setArtTheme(true);
  app.innerHTML = '<p class="muted center">…</p>';
  const v = await B.exhibitionView(id);
  if (!v) { app.innerHTML = `<div class="card center"><h2>${T2('Mostra non disponibile', 'Exhibition not available')}</h2><a class="btn" href="#/arte">Ubi Arte</a></div>`; return; }
  const e = v.exhibition, a = v.artist, stops = v.stops || []; const tr = isTr(a); setArtTheme(true, tr);
  const shopU = tr ? spShopOf(e, a) : '';
  const done = stops.filter((s) => s.unlocked).length;
  app.innerHTML = `<a class="artstrip" href="#/artista/${esc(a.slug)}">${artAvatar(a)}<span><b>${esc(a.name)}</b><small>${T2('presenta', 'presents')}</small></span><span class="artgo">›</span></a>
    <section class="arthero ex"><p class="artk">${tr ? T2('PERCORSO DI ALLENAMENTO', 'TRAINING ROUTE') : T2('MOSTRA A CIELO APERTO', 'OPEN-AIR EXHIBITION')}${e.place_name ? ' · ' + esc(e.place_name.toUpperCase()) : ''}</p><h1>${esc(e.title)}</h1>
      ${e.subtitle ? `<p class="arttag">${esc(e.subtitle)}</p>` : ''}<p class="small">${stops.length} ${tr ? T2('stazioni', 'stations') : T2('opere', 'artworks')} · ${done ? `${T2('ne hai viste', 'you have seen')} <b>${done}</b>` : T2('sbloccale una alla volta, sul posto', 'unlock them one by one, on site')}</p></section>
    ${v.mine ? `<div class="msg info small">${e.published ? '🟢 ' + T2('Pubblicata', 'Published') : '🔒 ' + T2('Bozza: la vedete solo voi', 'Draft: only you can see it')} · <a href="#/mostra-gestisci/${esc(e.id)}"><b>⚙️ ${tr ? T2('Gestisci il percorso', 'Manage the route') : T2('Gestisci la mostra', 'Manage')}</b></a></div>` : ''}
    ${e.intro ? `<div class="card artbio">${linkify(e.intro)}</div>` : ''}
    <div id="emap" class="map tall"></div>
    <div class="card"><h3>${tr ? '🏃' : '🖼️'} ${T2('Il percorso', 'The route')}</h3>${stops.map((s) => `<a class="exstop" href="#/c/${esc(s.slug)}" data-lat="${s.lat}" data-lng="${s.lng}">${artBadge(s.step, 'sm')}<span>${esc(s.title)}</span><small class="edist">${s.unlocked ? '✓' : '🔒'}</small></a>`).join('')}</div>
    ${stops.length ? `<a class="btn full accent" target="_blank" rel="noopener" href="https://www.google.com/maps/dir/?api=1&destination=${stops[0].lat},${stops[0].lng}&travelmode=walking">🚶 ${tr ? T2('Vai alla stazione 1', 'Go to station 1') : T2("Vai all'opera 1", 'Go to artwork 1')}</a>` : ''}
    ${tr ? `<div class="card"><p class="small">🏅 ${shopU ? T2(`Le prime ${SP_FREE} stazioni sono gratuite. Per continuare c'è lo shop del trainer.`, `The first ${SP_FREE} stations are free. To continue there is the trainer's shop.`) : T2('Tutte le stazioni sono gratuite.', 'All stations are free.')}</p>${shopU ? `<a class="btn full" href="${esc(shopU)}" target="_blank" rel="noopener" data-artclick="shop" data-artist="${esc(a.id || '')}" data-slug="">🛒 ${T2('Lo shop del trainer', "The trainer's shop")}</a>` : ''}</div>` : ''}
    <div class="card"><h3>📤 ${tr ? T2('Condividi il percorso', 'Share the route') : T2('Condividi la mostra', 'Share the exhibition')}</h3><div class="linkbox">${esc(location.origin + location.pathname)}#/mostra/${esc(e.id)}</div>
      <button class="ghost full" id="exshare">📤 ${T2('Condividi', 'Share')}</button></div>
    ${artSocialBtns({ ...a, id: null })}
    ${artCopyright(a.name)}
    <a class="btn ghost full" href="#/artista/${esc(a.slug)}">${tr ? '🏋️' : '🎨'} ${esc(a.name)}</a>`;
  $('#exshare').onclick = async () => {
    const url = `${location.origin}${location.pathname}#/mostra/${e.id}`;
    const text = tr ? T2(`🏋️ «${e.title}» di ${a.name}: un percorso di allenamento all'aperto${e.place_name ? ' a ' + e.place_name : ''}. Le stazioni si aprono solo quando ci arrivi. #UbiSport`, `🏋️ "${e.title}" by ${a.name}: an outdoor training route. #UbiSport`)
      : T2(`🎨 «${e.title}» di ${a.name}: una mostra a cielo aperto${e.place_name ? ' a ' + e.place_name : ''}. Le opere si aprono solo quando ci arrivi. #UbiArte #arte`, `🎨 "${e.title}" by ${a.name}: an open-air exhibition. #UbiArte`);
    try { if (navigator.share) await navigator.share({ title: e.title, text: `${text} ${url}` }); else { await navigator.clipboard.writeText(`${text} ${url}`); $('#exshare').textContent = T2('Copiato ✓', 'Copied ✓'); } } catch { /* annullato */ }
  };
  waitLeaflet().then(() => {
    const el = $('#emap'); if (!el || !document.body.contains(el) || !stops.length) return;
    const map = makeMap(el, stops[0].lat, stops[0].lng, 17); if (!map) return;
    stops.forEach((s) => L.marker([s.lat, s.lng], { icon: L.divIcon({ className: '', iconSize: [30, 30], iconAnchor: [15, 15], html: artBadge(s.step, s.unlocked ? 'done' : '') }), title: s.title }).on('click', () => { location.hash = `#/c/${s.slug}`; }).addTo(map));
    { const g = artEntrance(stops[0], stops[1]); L.marker([g.lat, g.lng], { icon: artEntranceIcon({ ...g, id: e.id, title: e.title, artist: a.name, kind: a.kind, steps: stops.length }, false), zIndexOffset: 2000, interactive: false }).addTo(map);
}
    if (stops.length > 1) L.polyline(stops.map((s) => [s.lat, s.lng]), { color: '#b08a3e', weight: 2, dashArray: '4 6' }).addTo(map);
    { const g = artEntrance(stops[0], stops[1]); map.fitBounds([...stops.map((s) => [s.lat, s.lng]), [g.lat, g.lng]], g.lng < g.s_lng ? { paddingTopLeft: [130, 60], paddingBottomRight: [30, 30], maxZoom: 19 } : { paddingTopLeft: [30, 60], paddingBottomRight: [130, 30], maxZoom: 19 }); }
  });
  getPos().then((pos) => document.querySelectorAll('.exstop').forEach((x) => { const d = x.querySelector('.edist'); if (d.textContent === '🔒') d.textContent = fmtDist(distanceM(pos.lat, pos.lng, +x.dataset.lat, +x.dataset.lng)); })).catch(() => {});
}

// ---------- Lettura di un file .zip nel browser (kit delle mostre): niente librerie, usa DecompressionStream
async function readZip(file) {
  const buf = new Uint8Array(await file.arrayBuffer()), dv = new DataView(buf.buffer);
  let eo = -1; for (let i = buf.length - 22; i >= Math.max(0, buf.length - 65557); i--) if (dv.getUint32(i, true) === 0x06054b50) { eo = i; break; }
  if (eo < 0) throw new Error('zip');
  const count = dv.getUint16(eo + 10, true); let p = dv.getUint32(eo + 16, true); const out = [];
  const mime = (n) => (/\.png$/i.test(n) ? 'image/png' : /\.webp$/i.test(n) ? 'image/webp' : /\.heic$/i.test(n) ? 'image/heic' : /\.json$/i.test(n) ? 'application/json' : 'image/jpeg');
  for (let k = 0; k < count; k++) {
    if (dv.getUint32(p, true) !== 0x02014b50) throw new Error('zip');
    const method = dv.getUint16(p + 10, true), csize = dv.getUint32(p + 20, true), nlen = dv.getUint16(p + 28, true), xlen = dv.getUint16(p + 30, true), clen = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    const full = new TextDecoder().decode(buf.subarray(p + 46, p + 46 + nlen)); p += 46 + nlen + xlen + clen;
    const name = full.split('/').pop();
    if (!name || full.endsWith('/') || /(^|\/)(__MACOSX|\.)/.test(full)) continue;
    const start = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true), raw = buf.subarray(start, start + csize);
    let data;
    if (method === 0) data = raw;
    else if (method === 8) data = new Uint8Array(await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer());
    else continue;
    const blob = new Blob([data], { type: mime(name) });
    out.push({ name, blob, file: new File([blob], name, { type: blob.type }) });
  }
  return out;
}

// ---------- Disposizione delle postazioni (metri dal centro, poi ruotate e posate sulla mappa)
function artLayout(n, kind, size) {
  const pts = [];
  if (kind === 'cerchio') for (let i = 0; i < n; i++) { const a = (i / n) * 2 * Math.PI - Math.PI / 2; pts.push({ x: Math.cos(a) * size / 2, y: -Math.sin(a) * size / 2 }); }
  else if (kind === 'linea') for (let i = 0; i < n; i++) pts.push({ x: n > 1 ? -size / 2 + (size * i) / (n - 1) : 0, y: 0 });
  else {   // serpentina: file avanti e indietro, come i corridoi di una galleria
    const cols = Math.max(1, Math.ceil(Math.sqrt(n * 1.6))), rows = Math.ceil(n / cols);
    const dx = cols > 1 ? size / (cols - 1) : 0, dy = rows > 1 ? (size * 0.7) / (rows - 1) : 0;
    for (let i = 0; i < n; i++) { const r = Math.floor(i / cols), c = r % 2 ? cols - 1 - (i % cols) : i % cols; pts.push({ x: -size / 2 + c * dx, y: (size * 0.35) - r * dy }); }
  }
  return pts;
}
const artPlace = (center, p, rotDeg = 0, scale = 1) => {
  const r = (rotDeg * Math.PI) / 180, x = (p.x * Math.cos(r) - p.y * Math.sin(r)) * scale, y = (p.x * Math.sin(r) + p.y * Math.cos(r)) * scale;
  return { lat: +(center.lat + y / 111320).toFixed(6), lng: +(center.lng + x / (111320 * Math.cos((center.lat * Math.PI) / 180))).toFixed(6) };
};
const artRel = (center, ll) => ({ x: (ll.lng - center.lng) * 111320 * Math.cos((center.lat * Math.PI) / 180), y: (ll.lat - center.lat) * 111320 });

// mappa con anteprima delle postazioni e comandi (centro, grandezza, rotazione)
function artPlacer(box, { n, from = null, kind = 'serpentina', size = 80 }) {
  const st = { center: null, rot: 0, scale: 1, size, kind, n };
  let rel = null, base = null;
  if (from && from.length) { base = { lat: from.reduce((s, p) => s + p.lat, 0) / from.length, lng: from.reduce((s, p) => s + p.lng, 0) / from.length }; rel = from.map((p) => artRel(base, p)); }
  box.innerHTML = `<div class="mapsearch"><input id="apq" type="search" placeholder="${T2('Cerca il luogo: piazza, parco, città…', 'Search the place')}"><button type="button" id="apgo">🔎</button></div><div id="apres"></div>
    <div id="apmap" class="map tall"></div><p class="muted small">${T2('Tocca la mappa nel punto centrale della mostra.', 'Tap the map at the centre of the exhibition.')}</p>
    ${from ? '' : `<label>${T2('Disposizione', 'Layout')}</label><div class="seg" id="apkind"><button type="button" data-k="serpentina" class="on">〰️ ${T2('Percorso', 'Path')}</button><button type="button" data-k="cerchio">⭕ ${T2('Cerchio', 'Circle')}</button><button type="button" data-k="linea">➖ ${T2('Linea', 'Line')}</button></div>`}
    <label>${from ? T2('Grandezza', 'Scale') : T2('Larghezza', 'Width')} <span class="range-out" id="apsz">${from ? '100%' : size + ' m'}</span></label><input type="range" id="apsize" ${from ? 'min="20" max="400" value="100"' : `min="10" max="600" value="${size}"`}>
    <label>${T2('Rotazione', 'Rotation')} <span class="range-out" id="aprt">0°</span></label><input type="range" id="aprot" min="0" max="359" value="0">`;
  let map = null, layer = null;
  const pts = () => {
    if (!st.center) return [];
    if (rel) return rel.map((p) => artPlace(st.center, p, st.rot, st.scale));
    return artLayout(st.n, st.kind, st.size).map((p) => artPlace(st.center, p, st.rot));
  };
  const draw = () => {
    if (!map || !layer) return; layer.clearLayers();
    if (from) from.forEach((p, i) => L.marker([p.lat, p.lng], { icon: L.divIcon({ className: '', iconSize: [22, 22], iconAnchor: [11, 11], html: `<span class="tico artb old sm">${i + 1}</span>` }) }).addTo(layer));
    const ps = pts(); ps.forEach((p, i) => L.marker([p.lat, p.lng], { icon: L.divIcon({ className: '', iconSize: [26, 26], iconAnchor: [13, 13], html: artBadge(i + 1, 'sm') }) }).addTo(layer));
    if (ps.length > 1) L.polyline(ps.map((p) => [p.lat, p.lng]), { color: '#b08a3e', weight: 2, dashArray: '4 6' }).addTo(layer);
  };
  waitLeaflet().then(() => {
    const el = $('#apmap'); if (!el) return;
    map = makeMap(el, base?.lat || 45.6503, base?.lng || 13.7676, base ? 16 : 17); if (!map) return;
    layer = L.layerGroup().addTo(map);
    map.on('click', (e) => { st.center = { lat: e.latlng.lat, lng: e.latlng.lng }; draw(); box.dispatchEvent(new Event('change')); });
    draw();
  });
  const search = async () => {
    const q = $('#apq').value.trim(); if (!q) return;
    const c = parseCoords(q); if (c && map) { map.setView([c.lat, c.lng], 18); return; }
    try { const r = await (await fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=${LANG}&q=${encodeURIComponent(q)}`)).json();
      if (r[0] && map) map.setView([+r[0].lat, +r[0].lon], 18); else $('#apres').innerHTML = `<p class="muted small">${T2('Non trovato.', 'Not found.')}</p>`; } catch { $('#apres').innerHTML = `<p class="muted small">${T2('Ricerca non disponibile.', 'Search unavailable.')}</p>`; }
  };
  $('#apgo').onclick = search; $('#apq').onkeydown = (e) => { if (e.key === 'Enter') { e.preventDefault(); search(); } };
  $('#apsize').oninput = () => { const v = +$('#apsize').value; if (from) { st.scale = v / 100; $('#apsz').textContent = v + '%'; } else { st.size = v; $('#apsz').textContent = v + ' m'; } draw(); };
  $('#aprot').oninput = () => { st.rot = +$('#aprot').value; $('#aprt').textContent = st.rot + '°'; draw(); };
  if ($('#apkind')) $('#apkind').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; st.kind = b.dataset.k; [...$('#apkind').children].forEach((x) => x.classList.toggle('on', x === b)); draw(); };
  return { points: pts, setN: (n) => { st.n = n; draw(); }, ready: () => !!st.center };
}

// ---------- Nuova mostra (amministratore o artista)
async function viewExhibitionNew(artistSlug) {
  setArtTheme(true);
  const p = await B.artistPage(artistSlug);
  if (!p || !p.is_me) { app.innerHTML = `<div class="card center">${T2('Pagina riservata.', 'Restricted page.')} <a href="#/arte">Ubi Arte</a></div>`; return; }
  const a = p.artist; const tr = isTr(a); setArtTheme(true, tr);
  app.innerHTML = `<h1>${tr ? '🏋️ ' + T2('Nuovo percorso di', 'New route by') : '🖼️ ' + T2('Nuova mostra di', 'New exhibition by')} ${esc(a.name)}</h1>
    <div class="card"><label>${T2('Titolo della mostra', 'Title')}</label><input id="xt" maxlength="120" placeholder="Es. Abiti Tradizionali Sardi">
      <label>${T2('Sottotitolo', 'Subtitle')} <span class="muted small">(${T2('facoltativo', 'optional')})</span></label><input id="xs" maxlength="200">
      <label>${T2('Luogo', 'Place')}</label><input id="xp" maxlength="120" placeholder="Es. Piazza Unità d'Italia, Trieste">
      <label>${T2('Presentazione', 'Introduction')} <span class="muted small">(${T2('facoltativa', 'optional')})</span></label><textarea id="xi" rows="4" maxlength="3000"></textarea>
      <label>${T2('Quante opere', 'How many artworks')} <span class="range-out" id="xnv">20</span></label>
      <div class="row"><button type="button" class="ghost" id="xminus">−</button><input id="xn" type="number" min="1" max="40" value="20" style="text-align:center"><button type="button" class="ghost" id="xplus">+</button></div>
      <p class="muted small">${T2('Partiamo da 20 postazioni già pronte: puoi toglierne o aggiungerne anche dopo.', 'We start from 20 ready stations: you can remove or add some later.')}</p></div>
    <div class="card"><h3>📍 ${T2('Dove', 'Where')}</h3><div id="xplace"></div></div>
    <div id="xm"></div><button class="full accent" id="xgo">✨ ${T2('Crea la mostra', 'Create the exhibition')}</button>
    <a class="btn ghost full" href="#/artista/${esc(a.slug)}" style="margin-top:10px">${T2('Annulla', 'Cancel')}</a>`;
  const placer = artPlacer($('#xplace'), { n: tr ? 8 : 20 });
  if (tr) { $('#xn').value = 8; $('#xnv').textContent = 8; document.querySelector('label[for=xn]'); const lbs = [...document.querySelectorAll('#app label')]; lbs.forEach((l) => { l.innerHTML = l.innerHTML.replace('Titolo della mostra', 'Titolo del percorso').replace('Quante opere', 'Quante stazioni').replace('How many artworks', 'How many stations').replace(/\bTitle\b/, 'Route title'); }); const ps = document.querySelector('#xn').closest('.card').querySelector('p.muted'); if (ps) ps.textContent = T2('Partiamo da 8 stazioni già pronte: puoi toglierne o aggiungerne anche dopo.', 'We start from 8 ready stations: you can remove or add later.'); const go = $('#xgo'); go.innerHTML = '✨ ' + T2('Crea il percorso', 'Create the route'); }
  const setN = (v) => { const n = Math.max(1, Math.min(40, +v || 20)); $('#xn').value = n; $('#xnv').textContent = n; placer.setN(n); };
  $('#xminus').onclick = () => setN(+$('#xn').value - 1); $('#xplus').onclick = () => setN(+$('#xn').value + 1); $('#xn').oninput = () => setN($('#xn').value);
  $('#xgo').onclick = async () => {
    const title = $('#xt').value.trim();
    if (title.length < 2) return msg($('#xm'), T2('Scrivi il titolo della mostra.', 'Write the title.'));
    if (!placer.ready()) return msg($('#xm'), T2('Tocca la mappa nel punto dove vuoi la mostra.', 'Tap the map where you want the exhibition.'));
    const b = $('#xgo'); b.disabled = true; b.textContent = T2('Preparo le postazioni…', 'Preparing…');
    try {
      const e = await B.exhibitionCreate({ artist: a, title, subtitle: $('#xs').value.trim(), place_name: $('#xp').value.trim(), intro: $('#xi').value.trim(), points: placer.points() });
      location.hash = `#/mostra-gestisci/${e.id}`;
    } catch (err) { msg($('#xm'), errText(err)); b.disabled = false; b.textContent = T2('Crea la mostra', 'Create'); }
  };
}

// ---------- Gestione della mostra: le postazioni, pubblica, clona
async function viewExhibitionManage(id) {
  setArtTheme(true);
  const v = await B.exhibitionView(id);
  if (!v || !v.mine) { app.innerHTML = `<div class="card center">${T2('Pagina riservata.', 'Restricted page.')} <a href="#/arte">Ubi Arte</a></div>`; return; }
  const e = v.exhibition, a = v.artist; const tr = isTr(a); setArtTheme(true, tr);
  const stops = await B.exhibitionStops(id);
  const ready = stops.filter((s) => s.media_path).length;
  app.innerHTML = `<h1>⚙️ ${esc(e.title)}</h1><p class="muted">${esc(a.name)}${e.place_name ? ' · ' + esc(e.place_name) : ''}</p>
    <div class="card"><p><b>${ready}</b> ${T2('di', 'of')} ${stops.length} ${T2('opere con la foto', 'artworks with a photo')}.</p>
      <div class="row"><button id="xpub" class="${e.published ? 'ghost' : 'accent'}">${e.published ? '🔒 ' + T2('Nascondi', 'Hide') : '🟢 ' + T2('Pubblica la mostra', 'Publish')}</button><a class="btn ghost" href="#/mostra/${esc(e.id)}">👁 ${T2('Vedi', 'View')}</a></div>
      <p class="muted small">${e.published ? T2('La mostra è visibile sulla mappa a tutti.', 'Visible to everyone.') : T2('Bozza: la vedete solo voi. Pubblicala quando le opere sono pronte (e l\'artista ha dato il suo consenso).', 'Draft: only you can see it.')}</p><div id="xpm"></div></div>
    <div class="card"><h3>🖼️ ${T2('Le postazioni', 'Stations')}</h3>${stops.map((s) => `<div class="item exman"><div class="ico">${artBadge(s.exhibition_step, 'sm')}</div><div style="flex:1"><div class="t">${esc(s.title)}</div>
        <div class="small ${s.media_path ? 'ok' : 'muted'}">${s.media_path ? '✓ ' + T2('foto', 'photo') : '○ ' + T2('da completare', 'to complete')}${(s.art || {}).video ? ' · 🎬' : ''}${(s.art || {}).sold_to ? ' · 🏛️' : ''}</div></div>
        <a class="btn ghost" href="#/opera/${esc(s.share_slug)}">${T2('Modifica', 'Edit')}</a></div>`).join('')}
      <div class="row" style="margin-top:8px"><button class="ghost" id="xadd">＋ ${T2('Aggiungi una postazione', 'Add a station')}</button><button class="ghost danger" id="xdel" ${stops.length > 1 ? '' : 'disabled'}>− ${T2("Togli l'ultima", 'Remove the last')}</button></div><div id="xam"></div></div>
    <div class="card"><h3>📥 ${T2('Carica tutto insieme', 'Bulk upload')}</h3>
      <p class="small muted">${T2('Foto: scegline più di una, vanno alle postazioni in ordine (1, 2, 3…); il nome del file diventa il titolo se l\'opera non ne ha uno. Schede: un file .json preparato da noi con titoli, anni, tecniche, misure e descrizioni.', 'Photos go to the stations in order; a .json file fills the cards.')}</p>
      <label>${T2('Foto delle opere', 'Artwork photos')}</label><input type="file" id="xbulk" accept="image/*,.zip,application/zip" multiple><p class="small muted">${T2('Va bene anche il kit .zip: foto e schede insieme.', 'A .zip kit works too: photos and cards together.')}</p>
      <label>${T2('Schede (.json)', 'Cards (.json)')}</label><input type="file" id="xjson" accept=".json,application/json"><div id="xbm"></div></div>
    <div class="card"><h3>🔗 ${T2('Anteprima privata', 'Private preview')}</h3>
      <p class="small muted">${T2('Un link segreto per far vedere tutta la mostra, da qualsiasi luogo e senza iscriversi, anche se non è pubblicata: per l\'artista, una galleria, uno sponsor. Puoi disattivarlo quando vuoi.', 'A secret link to show the whole exhibition from anywhere, without signing up, even if unpublished.')}</p><div id="xprev"></div></div>
    <div class="card"><h3>🌍 ${T2('Porta la mostra in un altro luogo', 'Bring it somewhere else')}</h3><p class="small muted">${T2('Copia tutte le opere con lo stesso percorso in qualsiasi luogo del mondo: puoi ruotarlo e allargarlo per adattarlo allo spazio.', 'Copy all the artworks with the same route anywhere in the world.')}</p>
      <a class="btn full" href="#/mostra-clona/${esc(e.id)}">🌍 ${T2('Clona la mostra', 'Clone the exhibition')}</a></div>
    <a class="btn ghost full" href="#/arte-pannello/${esc(a.slug)}">📊 ${T2('Pannello di', 'Dashboard of')} ${esc(a.name)}</a>${tr ? guideBtn('trainer', T2('Guida per trainer', 'Guide for trainers')) : guideBtn('pittori', 'Guida per pittori e mostre')}`;
  if (tr) {
    const first = document.querySelector('#app .card'); if (first) first.insertAdjacentHTML('afterend', `<div class="card"><h3>🛒 ${T2('Shop: link di questo percorso', 'Shop: link of this route')}</h3>
      <p class="small muted">${T2(`Le prime ${SP_FREE} stazioni sono gratuite. Dalla sesta chi arriva vede un avviso con il pulsante verso il tuo shop. Incolla qui il link della pagina del TUO shop dedicata a questo percorso. Se non ce l'hai, metti la home del tuo shop (per esempio con un abbonamento). Se lasci vuoto, tutte le stazioni restano gratuite.`, `The first ${SP_FREE} stations are free. From the sixth, visitors see a notice with a button to your shop. Paste the link of YOUR shop page for this route. If you do not have one, use your shop home page (for example with a subscription). If empty, all stations stay free.`)}</p>
      <input id="xshop" type="url" placeholder="https://…" value="${esc(e.shop_url || '')}" maxlength="300"><div id="xshm"></div><button class="full" id="xshs">💾 ${T2('Salva il link', 'Save the link')}</button></div>`);
    document.querySelector('#xpub').innerHTML = e.published ? '🔒 ' + T2('Nascondi', 'Hide') : '🟢 ' + T2('Pubblica il percorso', 'Publish the route');
    const WORDS = [["Pubblica la mostra", "Pubblica il percorso"], ["La mostra è visibile sulla mappa a tutti", "Il percorso è visibile sulla mappa a tutti"], ["opere con la foto", "stazioni con la foto"], ["La mostra è visibile", "Il percorso è visibile"], ["Le postazioni", "Le stazioni"], ["postazione", "stazione"], ["Foto delle opere", "Foto delle stazioni"], ["tutta la mostra", "tutto il percorso"], ["Porta la mostra", "Porta il percorso"], ["Clona la mostra", "Clona il percorso"], ["Copia tutte le opere", "Copia tutte le stazioni"], ["Pubblicala quando le opere sono pronte (e l'artista ha dato il suo consenso)", "Pubblicalo quando le stazioni sono pronte (e il trainer ha dato il suo consenso)"], ["per l'artista, una galleria, uno sponsor", "per il trainer o uno sponsor"], ["artworks with a photo", "stations with a photo"], ["Bring it somewhere else", "Bring the route somewhere else"]];
    const walker = document.createTreeWalker(document.getElementById('app'), NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) { if (n.parentElement.closest('.exman')) continue; let t = n.nodeValue; WORDS.forEach(([a, b]) => { t = t.split(a).join(b); }); if (t !== n.nodeValue) n.nodeValue = t; }
    $('#xshs').onclick = async () => { const u = $('#xshop').value.trim(); if (u && !/^https:\/\//.test(u)) return msg($('#xshm'), T2('Il link deve iniziare con https://', 'The link must start with https://')); try { await B.exhibitionShop(e.id, u); msg($('#xshm'), '✓ ' + T2('Salvato', 'Saved'), 'ok'); } catch (err) { msg($('#xshm'), errText(err)); } };
  }
  const titleOf = (name) => name.replace(/\.[a-z0-9]+$/i, '').replace(/^\d+[\s._-]*/, '').replace(/[-_]+/g, ' ').trim().replace(/^./, (c) => c.toUpperCase());
  const applyCards = async (list) => {
    let n = 0;
    for (const o of list) {
      const c = stops.find((x) => x.exhibition_step === +o.n); if (!c) continue;
      const art = { ...(c.art || {}) }; ['year', 'technique', 'size', 'video', 'comment', 'critic', 'critic_by', 'live'].forEach((k) => { if (o[k]) art[k] = o[k]; });
      await B.artStopSave(c, { title: o.title || c.title, text_body: o.description || c.text_body, art, lat: c.lat, lng: c.lng, radius: c.unlock_radius_m }, null); n++;
    }
    return n;
  };
  const cardsOf = (data) => (Array.isArray(data) ? data : data.opere || []);
  $('#xbulk').onchange = async (ev) => {
    let files = [], cards = null;
    try {
      for (const f of ev.target.files) {
        if (/\.zip$/i.test(f.name) || /zip/.test(f.type)) {
          msg($('#xbm'), T2('Apro il file zip…', 'Opening the zip…'), 'info');
          for (const x of await readZip(f)) {
            if (/\.json$/i.test(x.name)) { try { cards = cardsOf(JSON.parse(await x.blob.text())); } catch { /* scheda non valida: la salto */ } }
            else if (/\.(jpe?g|png|webp|heic)$/i.test(x.name)) files.push(x.file);
          }
        } else files.push(f);
      }
    } catch (err) { return msg($('#xbm'), T2('Non riesco ad aprire lo zip: estrailo nell\'app File e scegli le foto.', 'Cannot open the zip: extract it and pick the photos.')); }
    files.sort((x, y) => x.name.localeCompare(y.name, undefined, { numeric: true }));
    if (!files.length && !cards) return msg($('#xbm'), T2('Nessuna foto trovata.', 'No photos found.'));
    let n = 0;
    for (let i = 0; i < files.length && i < stops.length; i++) {
      const c = stops[i]; msg($('#xbm'), `${T2('Carico', 'Uploading')} ${i + 1} ${T2('di', 'of')} ${Math.min(files.length, stops.length)}…`, 'info');
      try { await B.artStopSave(c, { title: /^Opera \d+$/.test(c.title) ? titleOf(files[i].name) : c.title, text_body: c.text_body, art: c.art || {}, lat: c.lat, lng: c.lng, radius: c.unlock_radius_m }, await fitImage(files[i], 2000)); n++; }
      catch (err) { msg($('#xbm'), errText(err)); return; }
    }
    let k = 0; if (cards) { try { k = await applyCards(cards); } catch (err) { return msg($('#xbm'), errText(err)); } }
    msg($('#xbm'), `✓ ${n} ${T2('foto caricate', 'photos uploaded')}${k ? ` · ${k} ${T2('schede compilate', 'cards filled')}` : ''}${files.length > stops.length ? ` · ${files.length - stops.length} ${T2('in più: aggiungi prima le postazioni', 'extra: add stations first')}` : ''}`, 'ok');
    setTimeout(() => viewExhibitionManage(id), 900);
  };
  $('#xjson').onchange = async (ev) => {
    const f = ev.target.files[0]; if (!f) return;
    let data; try { data = JSON.parse(await f.text()); } catch { return msg($('#xbm'), T2('File non valido.', 'Invalid file.')); }
    try { const n = await applyCards(cardsOf(data)); msg($('#xbm'), `✓ ${n} ${T2('schede compilate', 'cards filled')}`, 'ok'); setTimeout(() => viewExhibitionManage(id), 900); }
    catch (err) { msg($('#xbm'), errText(err)); }
  };
  const prevBox = async () => {
    const box = $('#xprev'); if (!box) return;
    let tok = null; try { tok = await B.exhibitionPreviewGet(e.id); } catch { box.innerHTML = `<div class="msg info small">${T2('Esegui il SQL 20261122130000_arte_anteprima.sql.', 'Run the preview SQL.')}</div>`; return; }
    const url = tok ? `${location.origin}${location.pathname}#/anteprima/${tok}` : '';
    box.innerHTML = tok ? `<div class="linkbox">${esc(url)}</div><div class="row" style="flex-wrap:wrap;gap:6px"><button class="ghost" id="pvcopy">📋 ${T2('Copia', 'Copy')}</button>
        <a class="btn ghost" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(T2('Ecco l\'anteprima privata della mostra «', 'Private preview of «') + e.title + '»: ' + url)}">💬 WhatsApp</a><a class="btn ghost" href="#/anteprima/${esc(tok)}">👁 ${T2('Apri', 'Open')}</a>
        <button class="ghost" id="pvnew">🔄 ${T2('Nuovo link', 'New link')}</button><button class="ghost danger" id="pvoff">✕ ${T2('Disattiva', 'Turn off')}</button></div><div id="pvm"></div>`
      : `<button class="full" id="pvon">🔗 ${T2('Crea il link di anteprima', 'Create preview link')}</button><div id="pvm"></div>`;
    const set = async (on) => { try { await B.exhibitionPreviewSet(e.id, on); prevBox(); } catch (err) { msg($('#pvm'), errText(err)); } };
    $('#pvon') && ($('#pvon').onclick = () => set(true));
    $('#pvnew') && ($('#pvnew').onclick = () => { if (confirm(T2('Il link vecchio smetterà di funzionare. Continuo?', 'The old link will stop working. Continue?'))) set(true); });
    $('#pvoff') && ($('#pvoff').onclick = () => set(false));
    $('#pvcopy') && ($('#pvcopy').onclick = async () => { try { await navigator.clipboard.writeText(url); msg($('#pvm'), T2('Link copiato ✓', 'Link copied ✓'), 'ok'); } catch { msg($('#pvm'), url, 'info'); } });
  };
  prevBox();
  $('#xpub').onclick = async () => { $('#xpub').disabled = true; try { await B.exhibitionPublish(e.id, !e.published); viewExhibitionManage(id); } catch (err) { msg($('#xpm'), errText(err)); $('#xpub').disabled = false; } };
  $('#xadd').onclick = async () => {
    const last = stops[stops.length - 1];
    try { await B.exhibitionAddStop(e, { lat: last ? last.lat + 0.00008 : 45.6503, lng: last ? last.lng + 0.00008 : 13.7676 }, a); viewExhibitionManage(id); } catch (err) { msg($('#xam'), errText(err)); }
  };
  $('#xdel').onclick = async () => {
    const b = $('#xdel'); const last = stops[stops.length - 1];
    if (b.dataset.confirm !== '1') { b.dataset.confirm = '1'; b.textContent = T2('Conferma: elimina', 'Confirm: delete') + ` «${last.title}»`; return; }
    try { await B.remove(last); viewExhibitionManage(id); } catch (err) { msg($('#xam'), errText(err)); }
  };
}

// ---------- Scheda di un'opera (postazione)
async function viewArtStop(slug) {
  setArtTheme(true);
  const c = await B.getForEdit(slug);
  if (!c || !c.exhibition_id) { app.innerHTML = `<div class="card center">${T2('Non puoi modificare questa opera.', 'You cannot edit this artwork.')} <a href="#/arte">Ubi Arte</a></div>`; return; }
  const x = c.art || {};
  const evw = await B.exhibitionView(c.exhibition_id).catch(() => null); const tr = isTr(evw && evw.artist); setArtTheme(true, tr);
  const st = { file: null, lat: c.lat, lng: c.lng };
  const f = (id, label, val, ph = '', max = 200) => `<label for="${id}">${label}</label><input id="${id}" maxlength="${max}" value="${esc(val || '')}" placeholder="${esc(ph)}">`;
  const ta = (id, label, val, ph = '', rows = 4) => `<label for="${id}">${label}</label><textarea id="${id}" rows="${rows}" maxlength="3000" placeholder="${esc(ph)}">${esc(val || '')}</textarea>`;
  app.innerHTML = `<h1>${artBadge(c.exhibition_step)} ${T2('Opera', 'Artwork')} ${c.exhibition_step}</h1>
    <div class="card"><h3>🖼️ ${T2("L'opera", 'The artwork')}</h3>
      <div id="ophoto" class="preview">${c.media_path ? `<p class="muted small">✓ ${T2('Foto già caricata. Sceglierne un\'altra la sostituisce.', 'Photo uploaded. Choosing another replaces it.')}</p>` : ''}</div>
      <input type="file" id="ofile" accept="image/*">
      ${f('ot', T2('Titolo', 'Title'), /^(Opera|Stazione) \d+$/.test(c.title) ? '' : c.title, 'Es. Abito di Nuoro', 120)}
      <div class="row3">${f('oy', T2('Anno', 'Year'), x.year, '2024', 10)}${f('otc', T2('Tecnica', 'Technique'), x.technique, 'Olio su tela', 60)}${f('osz', T2('Misure', 'Size'), x.size, '60×60 cm', 30)}</div>
      ${ta('od', T2('Descrizione e spiegazione dell\'opera', 'Description'), /in preparazione$/.test(c.text_body || '') ? '' : c.text_body, T2('Cosa rappresenta, la storia, i dettagli da guardare…', 'What it shows…'), 6)}
      ${f('ov', T2('Video che spiega l\'opera', 'Video about the artwork') + ' <span class="muted small">(YouTube, Instagram, TikTok…)</span>', x.video, 'https://…', 300)}</div>
    <div class="card"><h3>🖌️ ${T2('Parole e critica', 'Words and review')}</h3>
      ${ta('oc', T2("Commento dell'artista", "Artist's comment"), x.comment)}
      ${ta('ocr', T2('Recensione o critica', 'Review'), x.critic, T2('Il testo di un critico o di un giornalista, con il suo permesso.', 'With permission.'))}
      ${f('ocb', T2('Firma della critica', 'Review by'), x.critic_by, 'Nome, testata', 120)}</div>
    <div class="card"><h3>🏛️ ${T2('Vendita e dal vivo', 'Sold and live')}</h3>
      ${f('os', T2('Opera acquistata da', 'Acquired by'), x.sold_to, 'Es. Fondazione…', 120)}
      <label class="inline"><input type="checkbox" id="osok" ${x.sold_to ? 'checked' : ''}> ${T2("Chi l'ha acquistata ha autorizzato a scrivere il suo nome", 'The buyer agreed to show the name')}</label>
      ${ta('ol', T2('Dove vederla dal vivo', 'Where to see it live'), x.live, T2('Es. Museo…, via…, fino al 31 marzo', 'E.g. Museum…'), 2)}</div>
    <div class="card"><h3>📍 ${T2('Posizione', 'Position')}</h3><div id="omap" class="map"></div><p class="muted small">${T2('Trascina il segnaposto o tocca la mappa.', 'Drag the marker or tap the map.')}</p>
      <label>${T2('Si sblocca entro', 'Unlocks within')} <span class="range-out" id="orv">${c.unlock_radius_m} m</span></label><input id="or" type="range" min="5" max="100" step="5" value="${c.unlock_radius_m}"></div>
    <div id="om"></div><button class="full accent" id="osave">💾 ${T2('Salva l\'opera', 'Save')}</button>
    <a class="btn ghost full" href="#/mostra-gestisci/${esc(c.exhibition_id)}" style="margin-top:10px">← ${T2('Torna alla mostra', 'Back')}</a>`;
  if (tr) {   // Ubi Sport: stesse schede, parole da allenamento
    const L2 = (sel, t) => { const el = document.querySelector(sel); if (el) el.innerHTML = t; };
    document.querySelector('h1').innerHTML = `${artBadge(c.exhibition_step)} ${T2('Stazione', 'Station')} ${c.exhibition_step}`;
    const cards = [...document.querySelectorAll('#app .card')];
    cards[0].querySelector('h3').innerHTML = `🏋️ ${T2("L'esercizio", 'The exercise')}`;
    L2('label[for=ot]', T2("Nome dell'esercizio", 'Exercise name')); L2('label[for=oy]', T2('Ripetizioni', 'Reps')); L2('label[for=otc]', T2('Livello', 'Level')); L2('label[for=osz]', T2('Durata', 'Duration'));
    $('#oy').placeholder = '3×12'; $('#otc').placeholder = T2('Base', 'Beginner'); $('#osz').placeholder = '1 min'; $('#ot').placeholder = 'Es. Squat a corpo libero';
    L2('label[for=od]', T2("Come si esegue l'esercizio", 'How to do the exercise')); L2('label[for=ov]', T2('Video dimostrativo', 'Demo video') + ' <span class="muted small">(YouTube, Instagram, TikTok…)</span>');
    cards[1].querySelector('h3').innerHTML = `💬 ${T2('Consiglio del trainer', 'Trainer tip')}`; L2('label[for=oc]', T2('Consiglio, errori da evitare, variante più facile o più difficile', 'Tip, mistakes to avoid, easier or harder variant'));
    ['ocr', 'ocb'].forEach((id) => { const e2 = document.getElementById(id); const lb = document.querySelector(`label[for=${id}]`); if (e2) e2.style.display = 'none'; if (lb) lb.style.display = 'none'; });
    cards[2].style.display = 'none';
    const back = document.querySelector('a.btn.ghost.full'); if (back) back.innerHTML = `← ${T2('Torna al percorso', 'Back to the route')}`;
  }
  $('#ofile').onchange = async (e) => { const fl = e.target.files[0]; if (!fl) return; st.file = await fitImage(fl, 2000); $('#ophoto').innerHTML = `<img src="${URL.createObjectURL(st.file)}" alt="" style="max-width:100%;border-radius:10px">`; };
  $('#or').oninput = () => { $('#orv').textContent = $('#or').value + ' m'; };
  waitLeaflet().then(() => {
    const el = $('#omap'); if (!el) return; const map = makeMap(el, c.lat, c.lng, 19); if (!map) return;
    const mk = L.marker([c.lat, c.lng], { draggable: true, icon: L.divIcon({ className: '', iconSize: [30, 30], iconAnchor: [15, 15], html: artBadge(c.exhibition_step) }) }).addTo(map);
    const set = (ll) => { st.lat = +ll.lat.toFixed(6); st.lng = +ll.lng.toFixed(6); mk.setLatLng([st.lat, st.lng]); };
    mk.on('dragend', () => set(mk.getLatLng())); map.on('click', (e) => set(e.latlng));
  });
  $('#osave').onclick = async () => {
    const title = $('#ot').value.trim() || c.title;
    if ($('#os').value.trim() && !$('#osok').checked) return msg($('#om'), T2("Per scrivere il nome di chi ha acquistato l'opera serve il suo permesso: spunta la casella.", 'The buyer must agree.'));
    const art = { year: $('#oy').value.trim(), technique: $('#otc').value.trim(), size: $('#osz').value.trim(), video: $('#ov').value.trim(), comment: $('#oc').value.trim(),
      critic: $('#ocr').value.trim(), critic_by: $('#ocb').value.trim(), sold_to: $('#os').value.trim(), live: $('#ol').value.trim() };
    Object.keys(art).forEach((k) => { if (!art[k]) delete art[k]; });
    const b = $('#osave'); b.disabled = true; b.textContent = st.file ? T2('Carico la foto…', 'Uploading…') : T2('Salvo…', 'Saving…');
    try {
      await B.artStopSave(c, { title, text_body: $('#od').value.trim() || null, art, lat: st.lat, lng: st.lng, radius: +$('#or').value }, st.file);
      msg($('#om'), '✓ ' + T2('Salvata', 'Saved'), 'ok'); setTimeout(() => { location.hash = `#/mostra-gestisci/${c.exhibition_id}`; }, 700);
    } catch (err) { msg($('#om'), errText(err)); b.disabled = false; b.textContent = T2("Salva l'opera", 'Save'); }
  };
}

// ---------- Clona la mostra in un altro luogo
async function viewExhibitionClone(id) {
  setArtTheme(true);
  const v = await B.exhibitionView(id);
  if (!v || !v.mine) { app.innerHTML = `<div class="card center">${T2('Pagina riservata.', 'Restricted page.')}</div>`; return; }
  const e = v.exhibition; const stops = await B.exhibitionStops(id);
  app.innerHTML = `<h1>🌍 ${T2('Clona', 'Clone')} «${esc(e.title)}»</h1>
    <div class="card"><label>${T2('Nuovo luogo', 'New place')}</label><input id="cp" maxlength="120" placeholder="Es. Central Park, New York">
      <label>${T2('Titolo', 'Title')}</label><input id="ct" maxlength="120" value="${esc(e.title)}"></div>
    <div class="card"><p class="small muted">${T2('Cerca il nuovo luogo e tocca la mappa: le opere vecchie sono grigie, le nuove dorate. Ruota e allarga il percorso per adattarlo allo spazio.', 'Find the new place and tap the map.')}</p><div id="cplace"></div></div>
    <div id="cm"></div><button class="full accent" id="cgo">🌍 ${T2('Crea la copia', 'Create the copy')} (${stops.length} ${T2('opere', 'artworks')})</button>
    <a class="btn ghost full" href="#/mostra-gestisci/${esc(id)}" style="margin-top:10px">${T2('Annulla', 'Cancel')}</a>`;
  const placer = artPlacer($('#cplace'), { n: stops.length, from: stops.map((s) => ({ lat: s.lat, lng: s.lng })) });
  $('#cgo').onclick = async () => {
    if (!placer.ready()) return msg($('#cm'), T2('Tocca la mappa nel punto dove vuoi la copia.', 'Tap the map.'));
    const b = $('#cgo'); b.disabled = true; b.textContent = T2('Copio le opere…', 'Copying…');
    try { const ne = await B.exhibitionClone(e, stops, { title: $('#ct').value.trim() || e.title, place_name: $('#cp').value.trim(), points: placer.points() }); location.hash = `#/mostra-gestisci/${ne.id}`; }
    catch (err) { msg($('#cm'), errText(err)); b.disabled = false; b.textContent = T2('Crea la copia', 'Create the copy'); }
  };
}

// ---------- Pannello dell'artista: numeri, recensioni, opere dal vivo, Excel
async function viewArtDashboard(slug) {
  setArtTheme(true);
  const p = await B.artistPage(slug);
  if (p && p.artist && isTr(p.artist)) setArtTheme(true, true);
  if (!p || !p.is_me) { app.innerHTML = `<div class="card center">${T2('Pannello riservato all\'artista.', 'Dashboard reserved to the artist.')} <a href="#/arte">Ubi Arte</a></div>`; return; }
  const a = p.artist;
  app.innerHTML = '<p class="muted center">…</p>';
  const [rows, clicks, pageSign, reviews, places] = await Promise.all([B.artStats(a.id).catch(() => []), B.artClickStats(a.id), B.artPageSignups(a.id), B.artistReviews(a.slug).catch(() => []), B.artPlaces(a.id).catch(() => [])]);
  const sum = (k) => rows.reduce((s, r) => s + (+r[k] || 0), 0);
  const byEx = new Map(); rows.forEach((r) => { const x = byEx.get(r.exhibition_id) || { title: r.exhibition, place: r.place_name, unlocks: 0, replies: 0, signups: 0, n: 0 }; x.unlocks += +r.unlocks; x.replies += +r.replies; x.signups += +r.signups; x.n++; byEx.set(r.exhibition_id, x); });
  const top = [...rows].sort((x, y) => y.unlocks - x.unlocks || y.replies - x.replies).slice(0, 5);
  const ck = Object.fromEntries(clicks.map((c) => [c.kind, c]));
  const social = ART_SOCIALS.map(([k, n, e]) => ck[k] ? `<div><b>${ck[k].clicks}</b><span>${e} ${n}</span></div>` : '').join('') + (ck.shop ? `<div><b>${ck.shop.clicks}</b><span>🛒 Shop</span></div>` : '');
  app.innerHTML = `<a class="artstrip" href="#/artista/${esc(a.slug)}">${artAvatar(a)}<span><b>${esc(a.name)}</b><small>📊 ${T2('Pannello', 'Dashboard')}</small></span><span class="artgo">›</span></a>
    <div class="artkpi"><div><b>${sum('unlocks')}</b><span>${T2('opere sbloccate', 'artworks unlocked')}</span></div><div><b>${sum('replies')}</b><span>${T2('commenti', 'comments')}</span></div>
      <div><b>${sum('public_reviews')}</b><span>${T2('recensioni pubbliche', 'public reviews')}</span></div><div><b>${sum('signups') + (+pageSign || 0)}</b><span>${T2('nuovi iscritti a Ubi grazie a te', 'new Ubi members thanks to you')}</span></div></div>
    <div class="card"><h3>🗺️ ${T2('Le mostre', 'Exhibitions')}</h3>${byEx.size ? `<table class="arttab"><tr><th>${T2('Mostra', 'Exhibition')}</th><th>${T2('Sblocchi', 'Unlocks')}</th><th>${T2('Commenti', 'Comments')}</th><th>${T2('Iscritti', 'Sign-ups')}</th></tr>
      ${[...byEx.entries()].map(([id, x]) => `<tr><td><a href="#/mostra-gestisci/${esc(id)}"><b>${esc(x.place || x.title)}</b></a><br><small class="muted">${esc(x.title)} · ${x.n} ${T2('opere', 'works')}</small></td><td>${x.unlocks}</td><td>${x.replies}</td><td>${x.signups}</td></tr>`).join('')}</table>` : `<p class="muted">${T2('Nessuna mostra ancora.', 'No exhibitions yet.')}</p>`}
      <a class="btn full" href="#/mostra-nuova/${esc(a.slug)}">＋ ${T2('Nuova mostra', 'New exhibition')}</a></div>
    ${top.length && sum('unlocks') ? `<div class="card"><h3>🏆 ${T2('Le opere più viste', 'Most viewed artworks')}</h3>${top.map((r) => `<div class="exstop">${artBadge(r.step, 'sm')}<span>${esc(r.title)} <small class="muted">· ${esc(r.place_name || '')}</small></span><small>${r.unlocks} 👁 · ${r.replies} 💬</small></div>`).join('')}</div>` : ''}
    <div class="card"><h3>👥 ${T2('I tuoi social', 'Your socials')}</h3>${social ? `<div class="artkpi sm">${social}</div>` : `<p class="muted small">${T2('Ancora nessun clic sui tuoi social o sullo shop.', 'No clicks yet.')}</p>`}</div>
    <button class="full" id="dxls">📥 ${T2('Scarica la tabella per Excel', 'Download for Excel')}</button>
    <div class="card"><h3>⭐ ${T2('Ultime recensioni', 'Latest reviews')}</h3>${reviews.length ? reviews.slice(0, 5).map((r) => `<blockquote>${esc(r.text_body || '')}<br><small class="muted">— ${esc(r.author)} · «${esc(r.title)}»</small></blockquote>`).join('') + `<a class="btn ghost full" href="#/recensioni/${esc(a.slug)}">${T2('Tutte le recensioni', 'All reviews')}</a>` : `<p class="muted small">${T2('Ancora nessuna recensione pubblica.', 'No public reviews yet.')}</p>`}</div>
    <div class="card"><h3>🏛️ ${T2('Dove vedere le tue opere dal vivo', 'Where to see your works live')}</h3><div id="plist">${places.map((x) => `<div class="item"><div style="flex:1"><b>${esc(x.name)}</b><div class="small muted">${esc(x.works || '')} ${x.to_date ? '· ' + T2('fino al', 'until') + ' ' + new Date(x.to_date).toLocaleDateString(LOC) : ''}</div></div><button class="ghost danger" data-del="${esc(x.id)}">✕</button></div>`).join('') || `<p class="muted small">${T2('Aggiungi i musei, le fondazioni e le gallerie dove sono esposte le tue opere: chi ha visto la mostra su Ubi potrà andarle a vedere.', 'Add the places where your works are on show.')}</p>`}</div>
      <label>${T2('Luogo', 'Place')}</label><input id="pn" maxlength="120" placeholder="Es. Museo Diocesano">
      <label>${T2('Indirizzo', 'Address')}</label><input id="pa" maxlength="200" placeholder="Via…, città">
      <label>${T2('Opere esposte', 'Works on show')}</label><input id="pw" maxlength="500" placeholder="Es. Abito di Nuoro, Gente di Barbagia">
      <div class="row"><div style="flex:1"><label>${T2('Dal', 'From')}</label><input id="pf" type="date"></div><div style="flex:1"><label>${T2('Al', 'To')}</label><input id="pt" type="date"></div></div>
      <label>Link <span class="muted small">(${T2('facoltativo', 'optional')})</span></label><input id="pl" placeholder="https://…">
      <div id="pm"></div><button class="full" id="padd">＋ ${T2('Aggiungi il luogo', 'Add place')}</button></div>
    <a class="btn ghost full" href="#/artista/${esc(a.slug)}">🎨 ${T2('La tua pagina', 'Your page')}</a>`;
  if (isTr(a)) {
    const WORDS = [['opere sbloccate', 'stazioni aperte'], ['Le opere più viste', 'Le stazioni più viste'], ['Le mostre', 'I percorsi'], ['Nuova mostra', 'Nuovo percorso'], ['Nessuna mostra ancora.', 'Nessun percorso ancora.'], ['Sblocchi', 'Aperture'], ['Mostra', 'Percorso'], ['opere', 'stazioni'], ['Pannello dell\'artista', 'Pannello del trainer'], ['La tua pagina', 'La tua pagina trainer'], ['🎨', '🏋️'], ['🗺️ I percorsi', '🏃 I percorsi'],
      ['artworks unlocked', 'stations opened'], ['Most viewed artworks', 'Most viewed stations'], ['Exhibitions', 'Routes'], ['New exhibition', 'New route'], ['No exhibitions yet.', 'No routes yet.'], ['Unlocks', 'Opens'], ['Exhibition', 'Route'], ['works', 'stations']];
    const walker = document.createTreeWalker(app, NodeFilter.SHOW_TEXT);
    for (let n = walker.nextNode(); n; n = walker.nextNode()) { let t = n.nodeValue; WORDS.forEach(([x, y]) => { t = t.split(x).join(y); }); if (t !== n.nodeValue) n.nodeValue = t; }
    const live = $('#plist') && $('#plist').closest('.card'); if (live) live.hidden = true;   // «Dove vedere le tue opere dal vivo» non serve a un trainer
  }
  $('#dxls').onclick = () => {
    const head = ['Mostra', 'Luogo', 'N.', 'Opera', 'Sblocchi', 'Commenti', 'Recensioni pubbliche', 'Nuovi iscritti', 'Link'];
    const lines = [head, ...rows.map((r) => [r.exhibition, r.place_name || '', r.step, r.title, r.unlocks, r.replies, r.public_reviews, r.signups, `https://ubipin.it/#/c/${r.slug}`])];
    lines.push([], ['Clic', 'Totale', 'Ultimi 30 giorni'], ...clicks.map((c) => [c.kind, c.clicks, c.last_30_days]), [], ['Iscritti dalla pagina artista', pageSign || 0]);
    const csv = '﻿' + lines.map((l) => l.map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const l = document.createElement('a'); l.href = url; l.download = `Ubi-Arte-${a.slug}-${new Date().toISOString().slice(0, 10)}.csv`; document.body.append(l); l.click(); l.remove();
  };
  $('#plist').onclick = async (e) => { const b = e.target.closest('[data-del]'); if (!b) return; if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = T2('Elimina?', 'Delete?'); return; } await B.artPlaceDelete(b.dataset.del); viewArtDashboard(slug); };
  $('#padd').onclick = async () => {
    const name = $('#pn').value.trim(); if (name.length < 2) return msg($('#pm'), T2('Scrivi il nome del luogo.', 'Write the place name.'));
    const link = $('#pl').value.trim(); if (link && !/^https:\/\//.test(link)) return msg($('#pm'), T2('Il link deve iniziare con https://', 'Link must start with https://'));
    const address = $('#pa').value.trim(); let pos = {};
    if (address) { try { const r = await (await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(address)}`)).json(); if (r[0]) pos = { lat: +r[0].lat, lng: +r[0].lon }; } catch { /* senza mappa */ } }
    try { await B.artPlaceSave({ artist_id: a.id, name, address: address || null, works: $('#pw').value.trim() || null, from_date: $('#pf').value || null, to_date: $('#pt').value || null, link: link || null, ...pos }); viewArtDashboard(slug); }
    catch (err) { msg($('#pm'), errText(err)); }
  };
}


// ---------- Candidatura: artisti che vogliono la loro mostra su Ubi Arte
const REQ_STATUS = { nuova: ['🆕', 'Nuova'], contattato: ['📞', 'Contattato'], accettata: ['✅', 'Accettata'], rifiutata: ['✕', 'Non adatta'] };
async function viewArtApply(user) {
  setArtTheme(true);
  const intro = `<section class="arthero"><p class="artk">UBI ARTE · PER GLI ARTISTI</p><h1>${T2('La tua mostra, ovunque nel mondo', 'Your exhibition, anywhere in the world')}</h1>
    <p>${T2('Le tue opere in una piazza, in un parco o in un locale: si aprono solo quando le persone ci arrivano. La stessa mostra può essere in più città insieme. Raccontaci chi sei: la costruiamo con te.', 'Your artworks in a square, a park or a venue, unlocked on site. Tell us about you: we build it with you.')}</p></section>`;
  if (!user) {
    app.innerHTML = `${intro}<div class="card"><ul class="small"><li>${T2('La tua pagina d\'artista, con social e shop', 'Your artist page with socials and shop')}</li><li>${T2('Le mostre a cielo aperto con i tuoi quadri, i video e le tue parole', 'Open-air exhibitions with your works')}</li><li>${T2('Un pannello con i numeri: chi ti ha scoperto, dove, quali opere', 'A dashboard with your numbers')}</li></ul>
      <button class="full accent" id="alog">${T2('Registrati e invia la candidatura', 'Sign up and apply')}</button><p class="muted small center">${T2('Ubi è gratis.', 'Ubi is free.')}</p></div>`;
    $('#alog').onclick = () => { setPending('#/arte/candidati'); viewLogin('', 'signup'); };
    return;
  }
  if (!(await ensureProfile())) { setPending('#/arte/candidati'); return viewConsent(); }
  const mine = await B.artRequestMine();
  if (mine) {
    const st = REQ_STATUS[mine.status] || REQ_STATUS.nuova;
    app.innerHTML = `${intro}<div class="card center"><p style="font-size:40px;margin:0">${st[0]}</p><h2>${T2('Candidatura inviata', 'Application sent')}</h2>
      <p>${T2('L\'hai inviata il', 'Sent on')} ${new Date(mine.created_at).toLocaleDateString(LOC)} · ${T2('stato', 'status')}: <b>${st[1]}</b></p>
      <p class="muted small">${T2('Ti contattiamo noi per telefono o WhatsApp. Per qualsiasi cosa: 351 666 1495.', 'We will contact you.')}</p>
      <a class="btn full accent" href="${ART_WA}" target="_blank" rel="noopener">💬 WhatsApp</a></div><a class="btn ghost full" href="#/arte">← Ubi Arte</a>`;
    return;
  }
  const prof = await B.profile().catch(() => null);
  const f = (id, label, ph = '', type = 'text', val = '') => `<label for="${id}">${label}</label><input id="${id}" type="${type}" maxlength="200" placeholder="${esc(ph)}" value="${esc(val)}">`;
  app.innerHTML = `${intro}
    <div class="card"><h3>👤 ${T2('Chi sei', 'About you')}</h3>
      ${f('rn', T2('Nome e cognome', 'Full name') + ' *', 'Es. Maria Rossi', 'text', prof?.display_name || '')}${f('rsn', T2('Nome d\'arte', 'Artist name') + ` <span class="muted small">(${T2('se diverso', 'if different')})</span>`)}
      <label for="rk">${T2('Che artista sei', 'Kind of artist')}</label><select id="rk">${Object.entries(ART_KINDS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
      ${f('rc', T2('Città', 'City'), 'Es. Trieste')}</div>
    <div class="card"><h3>📞 ${T2('Contatti', 'Contacts')}</h3>
      ${f('rph', T2('Telefono o WhatsApp', 'Phone or WhatsApp') + ' *', '+39 …', 'tel')}${f('re', 'Email', '', 'email', user.email || '')}
      ${f('rw', T2('Sito web', 'Website'), 'https://…', 'url')}${f('rig', 'Instagram', 'https://instagram.com/…', 'url')}${f('rfb', 'Facebook', 'https://facebook.com/…', 'url')}
      ${f('ryt', T2('YouTube o TikTok', 'YouTube or TikTok'), 'https://…', 'url')}${f('rsh', T2('Shop online o opere in vendita', 'Online shop'), 'https://…', 'url')}${f('rks', T2('Kit stampa (link sul tuo sito)', 'Press kit (link)'), 'https://…', 'url')}</div>
    <div class="card"><h3>🎨 ${T2('La tua arte', 'Your art')}</h3>
      <label for="rb">${T2('Breve descrizione artistica', 'Short artistic statement')} *</label><textarea id="rb" rows="5" maxlength="1500" placeholder="${T2('Cosa dipingi o crei, la tua tecnica, cosa vuoi raccontare. Bastano poche righe.', 'What you create, your technique.')}"></textarea>
      <label>${T2('Il tuo ritratto', 'Your portrait')}</label><input type="file" id="rp" accept="image/*"><div id="rpp" class="artworks n1" style="max-width:140px"></div>
      <label>${T2('Foto delle tue opere', 'Photos of your works')} <span class="muted small">(${T2('fino a 8', 'up to 8')})</span></label><input type="file" id="ro" accept="image/*" multiple><div id="rop" class="artworks"></div></div>
    <div class="card"><label class="inline"><input type="checkbox" id="rauth"> ${T2('Dichiaro di essere l\'autore delle opere che invio', 'I am the author of these works')}</label>
      <label class="inline"><input type="checkbox" id="rcons"> ${T2('Acconsento al trattamento dei miei dati per essere ricontattato', 'I agree to be contacted')} (<a href="privacy.html" target="_blank">${T2('informativa', 'privacy')}</a>)</label>
      <p class="muted small">${T2('Le foto servono solo a valutare la proposta: nulla viene pubblicato senza un accordo firmato con te.', 'Nothing is published without a signed agreement.')}</p>
      <div id="rm"></div><button class="full accent" id="rsend">📨 ${T2('Invia la candidatura', 'Send application')}</button></div>
    <a class="btn ghost full" href="#/arte">← Ubi Arte</a>`;
  const st = { portrait: null, works: [] };
  const titleOf = (name) => name.replace(/\.[a-z0-9]+$/i, '').replace(/[-_]+/g, ' ').trim();
  $('#rp').onchange = async (e) => { const fl = e.target.files[0]; if (!fl) return; st.portrait = await fitImage(fl, 1200); $('#rpp').innerHTML = `<figure><img src="${URL.createObjectURL(st.portrait)}" alt=""></figure>`; };
  $('#ro').onchange = async (e) => {
    const files = [...e.target.files].slice(0, 8); st.works = [];
    for (const fl of files) st.works.push({ blob: await fitImage(fl, 1600), title: titleOf(fl.name) });
    $('#rop').innerHTML = st.works.map((w) => `<figure><img src="${URL.createObjectURL(w.blob)}" alt=""><figcaption>${esc(w.title)}</figcaption></figure>`).join('');
    if (e.target.files.length > 8) msg($('#rm'), T2('Ho preso le prime 8 foto.', 'I kept the first 8 photos.'), 'info');
  };
  $('#rsend').onclick = async () => {
    const v = (id) => $(id).value.trim();
    if (v('#rn').length < 2) return msg($('#rm'), T2('Scrivi nome e cognome.', 'Write your name.'));
    if (v('#rph').replace(/\D/g, '').length < 6) return msg($('#rm'), T2('Scrivi un telefono: ti contattiamo lì.', 'Write a phone number.'));
    if (v('#rb').length < 20) return msg($('#rm'), T2('Scrivi qualche riga sulla tua arte.', 'Write a few lines about your art.'));
    if (!st.works.length) return msg($('#rm'), T2('Aggiungi almeno una foto delle tue opere.', 'Add at least one photo.'));
    if (!$('#rauth').checked || !$('#rcons').checked) return msg($('#rm'), T2('Spunta le due caselle per inviare.', 'Tick both boxes.'));
    const socials = {}; [['instagram', '#rig'], ['facebook', '#rfb'], ['youtube', '#ryt'], ['stampa', '#rks']].forEach(([k, id]) => { if (v(id)) socials[k] = v(id); });
    const b = $('#rsend'); b.disabled = true; b.textContent = T2('Invio le foto…', 'Uploading…');
    try {
      await B.artRequestSend({ name: v('#rn'), stage_name: v('#rsn') || null, kind: $('#rk').value, city: v('#rc') || null, email: v('#re') || null, phone: v('#rph'),
        website: v('#rw') || null, socials, shop_url: v('#rsh') || null, bio: v('#rb'), consent: true, portrait: st.portrait, works: st.works });
      viewArtApply(user);
    } catch (err) { msg($('#rm'), errText(err)); b.disabled = false; b.textContent = T2('Invia la candidatura', 'Send application'); }
  };
}
// ---------- Candidatura: trainer che vogliono i loro percorsi su Ubi Sport
async function viewTrainerApply(user) {
  setArtTheme(true, true);
  const intro = `<section class="arthero"><p class="artk">UBI SPORT · PER I TRAINER</p><h1>${T2('Il tuo percorso di allenamento, in un parco vero', 'Your training route, in a real park')}</h1>
    <p>${T2('Esercizi spiegati in video, stazione dopo stazione: le prime 5 sono gratuite, poi chi vuole continuare passa dal tuo shop. Tutto gratis per te. Raccontaci chi sei: lo costruiamo insieme.', 'Exercises explained in video, station by station. Free for you. Tell us about you.')}</p></section>`;
  if (!user) {
    app.innerHTML = `${intro}<div class="card"><ul class="small"><li>${T2('La tua pagina da trainer, con social e shop', 'Your trainer page with socials and shop')}</li><li>${T2('Percorsi con video, ripetizioni e consigli', 'Routes with videos and tips')}</li><li>${T2('Il link al tuo shop dalla sesta stazione', 'Your shop link from station 6')}</li></ul>
      <button class="full accent" id="alog">${T2('Registrati e invia la candidatura', 'Sign up and apply')}</button><p class="muted small center">${T2('Ubi è gratis.', 'Ubi is free.')}</p></div>`;
    $('#alog').onclick = () => { setPending('#/sport/candidati'); viewLogin('', 'signup'); };
    return;
  }
  if (!(await ensureProfile())) { setPending('#/sport/candidati'); return viewConsent(); }
  const mine = await B.artRequestMine(true);
  if (mine) {
    const st = REQ_STATUS[mine.status] || REQ_STATUS.nuova;
    app.innerHTML = `${intro}<div class="card center"><p style="font-size:40px;margin:0">${st[0]}</p><h2>${T2('Candidatura inviata', 'Application sent')}</h2>
      <p>${T2("L'hai inviata il", 'Sent on')} ${new Date(mine.created_at).toLocaleDateString(LOC)} · ${T2('stato', 'status')}: <b>${st[1]}</b></p>
      <p class="muted small">${T2('Ti contattiamo noi per telefono o WhatsApp. Per qualsiasi cosa: 351 666 1495.', 'We will contact you.')}</p>
      <a class="btn full accent" href="${SP_WA}" target="_blank" rel="noopener">💬 WhatsApp</a></div><a class="btn ghost full" href="#/sport">← Ubi Sport</a>`;
    return;
  }
  const prof = await B.profile().catch(() => null);
  const f = (id, label, ph = '', type = 'text', val = '') => `<label for="${id}">${label}</label><input id="${id}" type="${type}" maxlength="200" placeholder="${esc(ph)}" value="${esc(val)}">`;
  app.innerHTML = `${intro}
    <div class="card"><h3>👤 ${T2('Chi sei', 'About you')}</h3>
      ${f('tn', T2('Nome e cognome', 'Full name') + ' *', 'Es. Maria Rossi', 'text', prof?.display_name || '')}${f('tsn', T2('Nome da trainer', 'Trainer name') + ` <span class="muted small">(${T2('se diverso', 'if different')})</span>`)}
      ${f('td', T2('Disciplina', 'Discipline') + ' *', 'Es. arti marziali, functional, yoga')}${f('tc', T2('Città', 'City'), 'Es. Bergamo')}</div>
    <div class="card"><h3>📞 ${T2('Contatti', 'Contacts')}</h3>
      ${f('tph', T2('Telefono o WhatsApp', 'Phone or WhatsApp') + ' *', '+39 …', 'tel')}${f('te', 'Email', '', 'email', user.email || '')}
      ${f('tw', T2('Sito web', 'Website'), 'https://…', 'url')}${f('tig', 'Instagram', 'https://instagram.com/…', 'url')}${f('tyt', T2('YouTube o TikTok', 'YouTube or TikTok'), 'https://…', 'url')}${f('tsh', T2('Il tuo shop online', 'Your online shop'), 'https://…', 'url')}</div>
    <div class="card"><h3>🏋️ ${T2('Il tuo allenamento', 'Your training')}</h3>
      <label for="tb">${T2('Breve presentazione', 'Short introduction')} *</label><textarea id="tb" rows="5" maxlength="1500" placeholder="${T2('Chi sei, da quanti anni alleni, che percorso vorresti creare. Bastano poche righe.', 'Who you are, experience, the route you have in mind.')}"></textarea>
      <label>${T2('La tua foto', 'Your photo')} <span class="muted small">(${T2('facoltativa', 'optional')})</span></label><input type="file" id="tp" accept="image/*"><div id="tpp" class="artworks n1" style="max-width:140px"></div></div>
    <div class="card"><label class="inline"><input type="checkbox" id="tauth"> ${T2('Dichiaro che i video e i contenuti che userò sono miei o ne ho i diritti', 'The videos and contents I use are mine or I have the rights')}</label>
      <label class="inline"><input type="checkbox" id="tcons"> ${T2('Acconsento al trattamento dei miei dati per essere ricontattato', 'I agree to be contacted')} (<a href="privacy.html" target="_blank">${T2('informativa', 'privacy')}</a>)</label>
      <p class="muted small">${T2('Nulla viene pubblicato senza il tuo accordo.', 'Nothing is published without your agreement.')}</p>
      <div id="tm"></div><button class="full accent" id="tsend">📨 ${T2('Invia la candidatura', 'Send application')}</button></div>
    <a class="btn ghost full" href="#/sport">← Ubi Sport</a>`;
  const st = { portrait: null };
  $('#tp').onchange = async (e) => { const fl = e.target.files[0]; if (!fl) return; st.portrait = await fitImage(fl, 1200); $('#tpp').innerHTML = `<figure><img src="${URL.createObjectURL(st.portrait)}" alt=""></figure>`; };
  $('#tsend').onclick = async () => {
    const v = (id) => $(id).value.trim();
    if (v('#tn').length < 2) return msg($('#tm'), T2('Scrivi nome e cognome.', 'Write your name.'));
    if (v('#td').length < 2) return msg($('#tm'), T2('Scrivi la tua disciplina.', 'Write your discipline.'));
    if (v('#tph').replace(/\D/g, '').length < 6) return msg($('#tm'), T2('Scrivi un telefono: ti contattiamo lì.', 'Write a phone number.'));
    if (v('#tb').length < 20) return msg($('#tm'), T2('Scrivi qualche riga su di te.', 'Write a few lines about you.'));
    if (!$('#tauth').checked || !$('#tcons').checked) return msg($('#tm'), T2('Spunta le due caselle per inviare.', 'Tick both boxes.'));
    const socials = {}; [['instagram', '#tig'], ['youtube', '#tyt']].forEach(([k, id]) => { if (v(id)) socials[k] = v(id); });
    const b = $('#tsend'); b.disabled = true; b.textContent = T2('Invio…', 'Sending…');
    try {
      await B.artRequestSend({ name: v('#tn'), stage_name: v('#tsn') || null, kind: 'trainer', city: v('#tc') || null, email: v('#te') || null, phone: v('#tph'),
        website: v('#tw') || null, socials, shop_url: v('#tsh') || null, bio: `Disciplina: ${v('#td')}\n${v('#tb')}`, consent: true, portrait: st.portrait, works: [] });
      viewTrainerApply(user);
    } catch (err) { msg($('#tm'), errText(err)); b.disabled = false; b.textContent = T2('Invia la candidatura', 'Send application'); }
  };
}
async function adminArtRequestsBox(box, reloadAll, sport = false) {
  let list = []; try { list = (await B.adminArtRequests()).filter((x) => (x.kind === 'trainer') === !!sport); } catch { box.innerHTML = '<div class="msg info small">Candidature: esegui il SQL 20261122110000_arte_candidature.sql.</div>'; return; }
  const nuove = list.filter((r) => r.status === 'nuova' || r.city_request).length;
  const wa = (ph) => 'https://wa.me/' + ph.replace(/\D/g, '').replace(/^(?!39)(\d{9,10})$/, '39$1');
  box.innerHTML = `<div class="card"><h3>📝 ${sport ? 'Candidature dei trainer' : 'Candidature degli artisti'} ${nuove ? `<span class="msg info small" style="display:inline;padding:2px 8px">${nuove} nuove</span>` : ''}</h3>
    <p class="small muted">${sport ? 'Arrivano dalla pagina <a href="#/sport/candidati">Ubi Sport → Candidati come trainer</a>.' : 'Arrivano dalla pagina <a href="#/arte/candidati">Ubi Arte → Proponi la tua mostra</a>.'}</p>
    ${list.length ? list.map((r) => `<div class="card" style="margin:8px 0" data-id="${esc(r.id)}"><div class="row" style="align-items:center">${r.portrait_url ? `<img class="artav lg" src="${esc(r.portrait_url)}" alt="">` : '<span class="artav lg artav0">🎨</span>'}
        <div style="flex:1"><b>${esc(r.name)}</b>${r.stage_name ? ` · <i>${esc(r.stage_name)}</i>` : ''}<div class="small muted">${esc(ART_KINDS[r.kind] || '')}${r.city ? ' · ' + esc(r.city) : ''} · ${new Date(r.created_at).toLocaleDateString(LOC)}</div></div></div>
      <p class="small">${esc(r.bio)}</p>
      ${(r.works || []).length ? `<div class="artworks">${r.works.map((w) => `<figure>${w.url ? `<a href="${esc(w.url)}" target="_blank"><img src="${esc(w.url)}" alt=""></a>` : ''}<figcaption>${esc(w.title || '')}</figcaption></figure>`).join('')}</div>` : ''}
      <div class="row small" style="flex-wrap:wrap;gap:6px"><a class="btn ghost" href="tel:${esc(r.phone)}">📞 ${esc(r.phone)}</a><a class="btn ghost" href="${wa(r.phone)}" target="_blank" rel="noopener">💬 WhatsApp</a>${r.email ? `<a class="btn ghost" href="mailto:${esc(r.email)}">✉️ Email</a>` : ''}
        ${[['sito', r.website], ...Object.entries(r.socials || {}), ['shop', r.shop_url]].filter(([, u]) => u).map(([k, u]) => `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${esc(k)} ↗</a>`).join('')}</div>
      <label>Stato</label><select data-a="st">${Object.entries(REQ_STATUS).map(([k, [e, n]]) => `<option value="${k}" ${r.status === k ? 'selected' : ''}>${e} ${n}</option>`).join('')}</select>
      <label>Note (solo per te)</label><textarea data-a="nt" rows="2">${esc(r.notes || '')}</textarea>
      <div class="row"><button class="ghost" data-a="save">Salva</button><button data-a="mk">${r.kind === 'trainer' ? '🏋️ Crea il trainer' : "🎨 Crea l'artista"}</button></div><div class="rqm"></div></div>`).join('') : '<p class="muted small">Ancora nessuna candidatura.</p>'}</div>`;
  box.querySelectorAll('[data-id]').forEach((c) => {
    const r = list.find((x) => x.id === c.dataset.id); const out = c.querySelector('.rqm');
    c.querySelector('[data-a="save"]').onclick = async () => { try { await B.adminArtRequestSet(r.id, { status: c.querySelector('[data-a="st"]').value, notes: c.querySelector('[data-a="nt"]').value.trim() || null }); msg(out, 'Salvato ✓', 'ok'); } catch (err) { msg(out, errText(err)); } };
    c.querySelector('[data-a="mk"]').onclick = async (e) => {
      const b = e.target; b.disabled = true; b.textContent = 'Preparo la pagina…';
      try {
        const copy = async (u) => (u ? B.uploadAdMedia(await fitImage(await (await fetch(u)).blob(), 1400)) : null);
        const works = []; for (const w of (r.works || []).slice(0, 3)) { const url = await copy(w.url); if (url) works.push({ url, title: w.title || '' }); }
        const name = r.stage_name || r.name;
        const slug = name.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
        const socials = { ...(r.socials || {}) }; if (r.website) socials.sito = r.website;
        await B.adminArtistSave({ name, slug, kind: r.kind, bio: r.bio, photo_url: await copy(r.portrait_url), works, socials, shop_url: /^https:\/\//.test(r.shop_url || '') ? r.shop_url : null, active: false });
        await B.adminArtRequestSet(r.id, { status: 'accettata', notes: r.notes });
        msg(out, r.kind === 'trainer' ? '✓ Trainer creato (spento). Collega il suo account e accendilo quando i video sono a posto.' : `✓ Artista creato (privato). Prima di renderlo pubblico serve l'autorizzazione firmata.`, 'ok'); setTimeout(reloadAll, 1200);
      } catch (err) { msg(out, errText(err)); b.disabled = false; b.textContent = r.kind === 'trainer' ? '🏋️ Crea il trainer' : "🎨 Crea l'artista"; }
    };
  });
}


// ---------- Creator: chi crea contenuti (food blogger e altri) si presenta; l'amministrazione attiva lo spazio
const CREATOR_KINDS = { food: 'Food blogger', viaggi: 'Viaggi', musica: 'Musica', sport: 'Sport e benessere', arte: 'Arte e fotografia', altro: 'Altro' };
const CREATOR_STATUS = { nuova: ['🆕', 'Candidatura ricevuta'], contattato: ['📞', 'Ti abbiamo contattato'], attivo: ['✅', 'Spazio attivo'], sospeso: ['⏸️', 'Spazio sospeso'], rifiutata: ['✕', 'Non adatta per ora'] };
const FOLLOW_KEYS = [['instagram', 'Instagram'], ['tiktok', 'TikTok'], ['youtube', 'YouTube'], ['facebook', 'Facebook']];
const fmtN = (n) => Number(n).toLocaleString(LOC);
function followersForm(cur = {}, pub = false) {
  return `<p class="small muted">${T2('Facoltativo. Scrivi quanti follower hai: li vede l\'amministrazione di Ubi. Se vuoi, li mostri anche sulla tua pagina come «dichiarati».', 'Optional. Enter your follower counts: Ubi admins see them. If you want, show them on your page as «declared».')}</p>
    ${FOLLOW_KEYS.map(([k, n]) => `<label for="fw_${k}">${n}</label><input id="fw_${k}" type="number" inputmode="numeric" min="0" max="1000000000" placeholder="${T2('Es. 12500', 'E.g. 12500')}" value="${cur[k] ?? ''}">`).join('')}
    <label class="inline"><input type="checkbox" id="fw_pub" ${pub ? 'checked' : ''}> ${T2('Mostra i numeri sulla mia pagina (dichiarati da me)', 'Show the numbers on my page (declared by me)')}</label>`;
}
function followersRead() {
  const o = {};
  for (const [k, n] of FOLLOW_KEYS) { const t = $('#fw_' + k).value.trim(); if (!t) continue; const x = Number(t); if (!Number.isInteger(x) || x < 0 || x > 1e9) throw new Error(T2('Numero non valido: ', 'Invalid number: ') + n); o[k] = x; }
  return [o, $('#fw_pub').checked];
}
function followersLine(f) { const e = FOLLOW_KEYS.filter(([k]) => f && f[k] != null); return e.length ? `${e.map(([k, n]) => `${n} ${fmtN(f[k])}`).join(' · ')} — ${T2('totale', 'total')} ${fmtN(e.reduce((a, [k]) => a + f[k], 0))}` : ''; }

async function viewCreatorApply(user) {
  const intro = `<h1>⭐ ${T2('Creator su Ubi', 'Creators on Ubi')}</h1>
    <p>${T2('Lasci i tuoi contenuti nei luoghi: chi ti segue li sblocca sul posto. Presentati: se sei adatto ti attiviamo il tuo spazio.', 'Leave your content in places: your followers unlock it on site. Introduce yourself: if it fits, we activate your space.')}</p>`;
  const base = `${location.origin}${location.pathname}#/creator`;
  const shareBox = (slug) => { const url = slug ? `${base}/${slug}` : base; const text = slug ? T2('Seguimi su Ubi: i miei luoghi da scoprire sul posto.', 'Follow me on Ubi: my places to discover on site.') : T2('Sei un creator? Su Ubi lasci i tuoi contenuti nei luoghi e chi ti segue li sblocca sul posto.', 'Are you a creator? On Ubi you leave your content in places and your followers unlock it on site.');
    return `<div class="card"><h3>📤 ${slug ? T2('Condividi la tua pagina', 'Share your page') : T2('Condividi con altri creator', 'Share with other creators')}</h3>${socialButtons(url, text)}</div>`; };
  const after = () => bindSocials(app);
  if (!user) {
    app.innerHTML = `${intro}${shareBox()}<div class="card"><ul class="small"><li>${T2('Pin con i tuoi video e consigli nei luoghi giusti', 'Pins with your videos and tips in the right places')}</li><li>${T2('Link e QR per ogni pin da mettere nei tuoi post', 'A link and QR for each pin')}</li><li>${T2('Il tuo spazio lo attiva l\'amministrazione di Ubi', 'Ubi staff activates your space')}</li></ul>
      <button class="full accent" id="clog">${T2('Registrati e presentati', 'Sign up and apply')}</button><p class="muted small center">${T2('Ubi è gratis.', 'Ubi is free.')}</p></div>`;
    after();
    $('#clog').onclick = () => { setPending('#/creator'); viewLogin('', 'signup'); };
    return;
  }
  if (!(await ensureProfile())) { setPending('#/creator'); return viewConsent(); }
  const mine = await B.creatorMine();
  if (mine) {
    const st = CREATOR_STATUS[mine.status] || CREATOR_STATUS.nuova;
    app.innerHTML = `${intro}${shareBox(mine.status === 'attivo' ? mine.slug : '')}<div class="card center"><p style="font-size:40px;margin:0">${st[0]}</p><h2>${st[1]}</h2>
      <p>${T2('Inviata il', 'Sent on')} ${new Date(mine.created_at).toLocaleDateString(LOC)}</p>
      <p class="muted small">${mine.status === 'attivo' ? T2('Il tuo spazio creator è attivo: la tua pagina pubblica è pronta.', 'Your creator space is active: your public page is ready.') : T2('Ti contattiamo noi per telefono o WhatsApp.', 'We will contact you.')}</p></div>
      ${mine.status === 'attivo' ? `<a class="btn full" style="margin-bottom:8px" href="#/creator-pannello">📊 ${T2('Il tuo cruscotto', 'Your dashboard')}</a>` : ''}
      ${mine.status === 'attivo' && mine.slug ? `<a class="btn full accent" style="background:var(--accent);margin-bottom:8px" href="#/creator/${esc(mine.slug)}">👁 ${T2('Vedi la tua pagina pubblica', 'See your public page')}</a>` : ''}
      ${mine.status === 'attivo' ? `<div class="card"><h3>👥 ${T2('I tuoi follower', 'Your followers')}${mine.followers_verified ? ' ✓' : ''}</h3>${followersForm(mine.followers || {}, mine.followers_public)}<div id="fwm2"></div><button class="full ghost" id="fwsave" type="button">${T2('Salva i follower', 'Save followers')}</button>${mine.followers_verified ? `<p class="small muted">${T2('Verificati dall\'amministrazione. Se cambi i numeri la verifica decade.', 'Verified by the admin. Changing the numbers removes the verification.')}</p>` : ''}</div>` : ''}
      ${mine.status === 'attivo' ? `<div class="card"><h3>📍 ${T2('Città', 'City')}: ${esc(mine.city || '—')}</h3>
        ${mine.city_request ? `<p class="small">${T2('Hai chiesto di passare a', 'You asked to switch to')} <b>${esc(mine.city_request)}</b>. ${T2('Aspetta la risposta dell\'amministrazione.', 'Wait for the admin reply.')}</p>`
        : `<p class="small muted">${T2('Se cambi città l\'amministrazione deve approvare, perché potrebbe esserci già un creator in quella città.', 'If you change city the admin must approve, as there may already be a creator there.')}</p>
        <input id="ccity" maxlength="60" placeholder="${T2('Nuova città', 'New city')}"><div id="ccm"></div><button class="full ghost" id="ccsend" type="button">${T2('Chiedi il cambio città', 'Request city change')}</button>`}</div>` : ''}
      <a class="btn ghost full" href="#/">← ${T2('Torna alla mappa', 'Back to the map')}</a>`;
    if ($('#fwsave')) $('#fwsave').onclick = async () => { try { const [fl, fpub] = followersRead(); await B.creatorFollowersSet(fl, fpub); msg($('#fwm2'), T2('Salvato ✓', 'Saved ✓'), 'ok'); } catch (err) { msg($('#fwm2'), errText(err)); } };
    if ($('#ccsend')) $('#ccsend').onclick = async () => { const v = $('#ccity').value.trim(); if (v.length < 2) return msg($('#ccm'), T2('Scrivi la città', 'Enter the city')); try { await B.creatorCityRequest(v); viewCreatorApply(user); } catch (err) { msg($('#ccm'), errText(err)); } };
    after();
    return;
  }
  const prof = await B.profile().catch(() => null);
  const f = (id, label, ph = '', type = 'text', val = '') => `<label for="${id}">${label}</label><input id="${id}" type="${type}" maxlength="200" placeholder="${esc(ph)}" value="${esc(val)}">`;
  app.innerHTML = `${intro}${shareBox()}
    <div class="card"><h3>👤 ${T2('Chi sei', 'About you')}</h3>
      ${f('cn', T2('Nome e cognome', 'Full name') + ' *', 'Es. Maria Rossi', 'text', prof?.display_name || '')}${f('cnn', T2('Il nome con cui ti conoscono', 'Your public name') + ' *', 'Es. Maria in cucina')}
      <label for="ck">${T2('Di cosa ti occupi', 'What you do')}</label><select id="ck">${Object.entries(CREATOR_KINDS).map(([k, n]) => `<option value="${k}">${n}</option>`).join('')}</select>
      ${f('cc', T2('Città', 'City'), 'Es. Trieste')}</div>
    <div class="card"><h3>📞 ${T2('Contatti e social', 'Contacts and socials')}</h3>
      ${f('cph', T2('Telefono o WhatsApp', 'Phone or WhatsApp') + ' *', '+39 …', 'tel')}${f('ce', 'Email', '', 'email', user.email || '')}
      ${f('cw', T2('Sito o blog', 'Website or blog'), 'https://…', 'url')}${f('cig', 'Instagram', 'https://instagram.com/…', 'url')}${f('ctt', 'TikTok', 'https://tiktok.com/@…', 'url')}${f('cyt', 'YouTube', 'https://youtube.com/…', 'url')}${f('cfb', 'Facebook', 'https://facebook.com/…', 'url')}</div>
    <div class="card"><h3>👥 ${T2('I tuoi follower', 'Your followers')}</h3>${followersForm()}</div>
    <div class="card"><h3>✍️ ${T2('Raccontaci', 'Tell us')}</h3>
      <label for="cb">${T2('Chi sei e cosa vorresti fare con Ubi', 'Who you are and what you want to do with Ubi')} *</label><textarea id="cb" rows="5" maxlength="1500" placeholder="${T2('Di cosa parli, dove, quanti ti seguono, che luoghi vorresti collegare ai tuoi contenuti.', 'What you cover, where, your audience, the places you want to connect.')}"></textarea></div>
    <div class="card"><h3>📜 ${T2('Condizioni per i creator', 'Creator terms')}</h3>
      <ul class="small"><li>${T2('I contenuti che pubblichi sono tuoi o hai il diritto di usarli.', 'The content you publish is yours or you have the right to use it.')}</li>
        <li>${T2('Le collaborazioni pagate o in cambio di omaggi si segnalano con l\'icona <b>ADV</b> sul pin.', 'Paid or gifted collaborations are flagged with the <b>ADV</b> icon on the pin.')}</li>
        <li>${T2('Non usi i dati degli utenti di Ubi per altri scopi.', 'You do not use the data of Ubi users for other purposes.')}</li>
        <li>${T2('L\'amministrazione può sospendere lo spazio se le regole non vengono rispettate.', 'Ubi may suspend your space if the rules are not respected.')}</li></ul>
      <label class="inline"><input type="checkbox" id="cterms"> ${T2('Accetto le condizioni e segnalerò con ADV le collaborazioni pagate', 'I accept the terms and will flag paid collaborations with ADV')}</label>
      <label class="inline"><input type="checkbox" id="ccons"> ${T2('Acconsento al trattamento dei miei dati per essere ricontattato', 'I agree to be contacted')} (<a href="privacy.html" target="_blank">${T2('informativa', 'privacy')}</a>)</label>
      <p class="muted small">${T2('Lo spazio lo attiva l\'amministrazione di Ubi: nulla è pubblico finché non lo attiviamo.', 'Nothing is public until we activate it.')}</p>
      <div id="cm"></div><button class="full accent" id="csend">📨 ${T2('Invia la candidatura', 'Send application')}</button></div>
    <a class="btn ghost full" href="#/">← ${T2('Torna alla mappa', 'Back to the map')}</a>`;
  after();
  $('#csend').onclick = async () => {
    const v = (id) => $(id).value.trim();
    if (v('#cn').length < 2) return msg($('#cm'), T2('Scrivi nome e cognome.', 'Write your name.'));
    if (v('#cnn').length < 2) return msg($('#cm'), T2('Scrivi il nome con cui ti conoscono.', 'Write your public name.'));
    if (v('#cph').replace(/\D/g, '').length < 6) return msg($('#cm'), T2('Scrivi un telefono: ti contattiamo lì.', 'Write a phone number.'));
    if (v('#cb').length < 20) return msg($('#cm'), T2('Scrivi qualche riga su di te.', 'Write a few lines about you.'));
    if (!$('#cterms').checked || !$('#ccons').checked) return msg($('#cm'), T2('Spunta le due caselle per inviare.', 'Tick both boxes.'));
    const socials = {}; [['instagram', '#cig'], ['tiktok', '#ctt'], ['youtube', '#cyt'], ['facebook', '#cfb']].forEach(([k, id]) => { if (v(id)) socials[k] = v(id); });
    for (const u of [...Object.values(socials), v('#cw')]) if (u && !/^https:\/\//.test(u)) return msg($('#cm'), T2('I link devono iniziare con https://', 'Links must start with https://'));
    let fl, fpub; try { [fl, fpub] = followersRead(); } catch (err) { return msg($('#cm'), errText(err)); }
    const b = $('#csend'); b.disabled = true;
    try {
      await B.creatorSend({ followers: fl, followers_public: fpub, name: v('#cn'), nickname: v('#cnn'), kind: $('#ck').value, city: v('#cc') || null, email: v('#ce') || null, phone: v('#cph'), website: v('#cw') || null, socials, bio: v('#cb'), consent: true, adv_ack: true, terms: 'v1' });
      viewCreatorApply(user);
    } catch (err) { msg($('#cm'), errText(err)); b.disabled = false; }
  };
}
const CH_METRICS = [['sblocchi', 'Sblocchi', 'Unlocks', '#1f3a5f'], ['aperture', 'Aperture dei link', 'Link opens', '#e8743b'], ['visite', 'Visite alla pagina', 'Page visits', '#2f7d6d'], ['follower', 'Nuovi follower', 'New followers', '#6b4fa0'], ['risposte', 'Risposte ai pin', 'Pin replies', '#8a6d00']];
function lineSvg(vals, color, w = 340, h = 150) {
  const L = 30, R = 8, T = 10, Bm = 22, pw = w - L - R, ph = h - T - Bm, n = vals.length, mx = Math.max(4, ...vals), nice = Math.ceil(mx / 4) * 4;
  const X = (i) => L + (pw * i) / (n - 1), Y = (v) => T + ph - (ph * v) / nice;
  const pts = vals.map((v, i) => `${X(i).toFixed(1)},${Y(v).toFixed(1)}`).join(' ');
  const grid = [0, 1, 2, 3, 4].map((g) => { const v = (nice * g) / 4, y = Y(v); return `<line x1="${L}" x2="${w - R}" y1="${y}" y2="${y}" stroke="#e4ded4" stroke-width="1"/><text x="${L - 5}" y="${y + 3}" font-size="9" text-anchor="end" fill="#687385">${Number.isInteger(v) ? v : v.toFixed(1)}</text>`; }).join('');
  return { n, X, Y, nice, svg: `<svg viewBox="0 0 ${w} ${h}" width="100%" role="img" style="touch-action:pan-y">${grid}
    <polyline points="${L},${Y(0)} ${pts} ${w - R},${Y(0)}" fill="${color}" fill-opacity=".08" stroke="none"/>
    <polyline points="${pts}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>
    <circle id="chdot" cx="${X(n - 1)}" cy="${Y(vals[n - 1])}" r="4" fill="${color}" stroke="#fff" stroke-width="2"/>
    <g id="chx"></g></svg>` };
}
function spark(vals, color = '#1f3a5f') {
  const w = 80, h = 22, mx = Math.max(1, ...vals), n = vals.length;
  return `<svg viewBox="0 0 ${w} ${h}" width="80" height="22" aria-hidden="true"><polyline points="${vals.map((v, i) => `${((w * i) / (n - 1)).toFixed(1)},${(h - 2 - ((h - 4) * v) / mx).toFixed(1)}`).join(' ')}" fill="none" stroke="${color}" stroke-width="1.6" stroke-linejoin="round"/></svg>`;
}
function trendChart(box, days, metrics) {
  if (days.length < 2) { box.innerHTML = ''; return; }
  let cur = metrics[0][0];
  const n = (x) => fmtN(Number(x || 0));
  const dl = (d) => new Date(d + 'T12:00:00').toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
  const draw = () => {
    const m = metrics.find((x) => x[0] === cur), vals = days.map((d) => Number(d[cur] || 0)), tot = vals.reduce((a, b) => a + b, 0);
    const half = vals.slice(0, 15).reduce((a, b) => a + b, 0), last = vals.slice(15).reduce((a, b) => a + b, 0);
    const trend = half === 0 && last === 0 ? '' : half === 0 ? T2('in crescita rispetto alle due settimane prima', 'up on the previous two weeks') : `${last >= half ? '▲' : '▼'} ${Math.abs(Math.round(((last - half) / half) * 100))}% ${T2('rispetto alle 2 settimane prima', 'vs the previous 2 weeks')}`;
    const c = lineSvg(vals, m[3]);
    box.innerHTML = `<h2>📈 ${T2('Andamento (30 giorni)', 'Trend (30 days)')}</h2>
      <div class="chips" role="tablist" style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px">${metrics.map(([k, it, en]) => `<button type="button" class="${k === cur ? '' : 'ghost'} small" data-m="${k}" style="padding:6px 10px">${T2(it, en)}</button>`).join('')}</div>
      <div class="card" style="padding:10px"><div class="small" id="chtip" style="min-height:20px"><b>${n(tot)}</b> ${T2(m[1].toLowerCase(), m[2].toLowerCase())} ${T2('negli ultimi 30 giorni', 'in the last 30 days')}${trend ? ` · <span class="muted">${trend}</span>` : ''}</div>
        <div id="chwrap">${c.svg}</div>
        <div class="small muted" style="display:flex;justify-content:space-between;padding:0 8px"><span>${dl(days[0].d)}</span><span>${dl(days[days.length - 1].d)}</span></div></div>
      <details class="small"><summary>${T2('Vedi i numeri giorno per giorno', 'See the day-by-day numbers')}</summary><div style="overflow-x:auto"><table class="tbl"><tr><th>${T2('Giorno', 'Day')}</th>${metrics.map(([, it, en]) => `<th>${T2(it, en)}</th>`).join('')}</tr>
        ${[...days].reverse().map((d) => `<tr><td>${dl(d.d)}</td>${metrics.map(([k]) => `<td>${d[k] || 0}</td>`).join('')}</tr>`).join('')}</table></div></details>`;
    box.querySelectorAll('[data-m]').forEach((b) => { b.onclick = () => { cur = b.dataset.m; draw(); }; });
    const wrap = $('#chwrap'), tip = $('#chtip'), svg = wrap.querySelector('svg'), dot = wrap.querySelector('#chdot');
    const at = (ev) => { const r = svg.getBoundingClientRect(), x = ((ev.clientX - r.left) / r.width) * 340, i = Math.max(0, Math.min(days.length - 1, Math.round(((x - 30) / (340 - 38)) * (days.length - 1))));
      dot.setAttribute('cx', c.X(i)); dot.setAttribute('cy', c.Y(vals[i])); tip.innerHTML = `<b>${dl(days[i].d)}</b>: ${vals[i]} ${T2(m[1].toLowerCase(), m[2].toLowerCase())}`; };
    svg.addEventListener('pointermove', at); svg.addEventListener('pointerdown', at);
  };
  draw();
}
async function creatorCharts(box) {
  let ser; try { ser = await B.creatorSeries(); } catch { box.innerHTML = ''; return; }
  trendChart(box, ser.days || [], CH_METRICS);
  const pins = ser.pins || [];
  if (pins.length) { const ex = $('#cppins'); if (ex) pins.forEach((p) => { const cell = ex.querySelector(`[data-sp="${p.slug}"]`); if (cell) cell.innerHTML = spark(p.s || []); }); }
}

// ---------- Report mensile (stampa / salva PDF): creator e negozi ----------
function showReport(title, sub, inner) {
  document.querySelector('.repov')?.remove();
  const ov = document.createElement('div'); ov.className = 'repov';
  ov.innerHTML = `<div class="repbar noprint"><button type="button" class="ghost" id="repclose">← ${T2('Chiudi', 'Close')}</button><button type="button" class="accent" id="repprint">📄 ${T2('Salva come PDF', 'Save as PDF')}</button></div>
    <div class="rep"><div class="rephead"><img src="icon-192.png" alt="" width="44" height="44"><div><div class="reptitle">${esc(title)}</div><div class="small muted">${sub}</div></div></div>${inner}
    <p class="small muted repfoot">${T2('Numeri generati da Ubi (ubipin.it). Solo conteggi: nessun nome, email o dato personale degli utenti. Visite e aperture dei link si contano dal 28/11/2026, le condivisioni per canale dal 05/12/2026.', 'Numbers generated by Ubi (ubipin.it). Counts only: no names, emails or personal data. Visits and link opens are counted since 28/11/2026, shares by channel since 05/12/2026.')}</p></div>`;
  document.body.append(ov); document.body.classList.add('repopen'); ov.scrollTop = 0;
  const close = () => { ov.remove(); document.body.classList.remove('repopen'); };
  ov.querySelector('#repclose').onclick = close;
  ov.querySelector('#repprint').onclick = () => { try { window.print(); } catch { /* */ } };
}
const repKpi = (v, l) => `<div class="repkpi"><div class="repv">${fmtN(Number(v || 0))}</div><div class="small muted">${l}</div></div>`;
function repChart(title, days, key, color) {
  const vals = days.map((d) => Number(d[key] || 0)), tot = vals.reduce((a, b) => a + b, 0), c = lineSvg(vals, color);
  const dl = (d) => new Date(d + 'T12:00:00').toLocaleDateString(LOC, { day: 'numeric', month: 'short' });
  return `<div class="repbox"><div class="small"><b>${title}</b> · ${fmtN(tot)} ${T2('in 30 giorni', 'in 30 days')}</div>${c.svg}<div class="small muted" style="display:flex;justify-content:space-between;padding:0 8px"><span>${dl(days[0].d)}</span><span>${dl(days[days.length - 1].d)}</span></div></div>`;
}
async function creatorReport(mine) {
  const [st, ser, sh] = await Promise.all([B.creatorStats(), B.creatorSeries(), B.creatorShares().catch(() => [])]);
  const days = ser.days || [], pins = st.pins || [], tot = (k) => pins.reduce((a, r) => a + Number(r[k] || 0), 0);
  const per = days.length ? `${new Date(days[0].d + 'T12:00:00').toLocaleDateString(LOC)} – ${new Date(days[days.length - 1].d + 'T12:00:00').toLocaleDateString(LOC)}` : '';
  showReport(`${mine.nickname} · ${T2('Report su Ubi', 'Report on Ubi')}`, `${T2('Ultimi 30 giorni', 'Last 30 days')} · ${per}`, `
    <div class="repkpis">${repKpi(st.followers, T2('follower su Ubi', 'followers on Ubi'))}${repKpi(st.visits_30, T2('visite alla pagina', 'page visits'))}${repKpi(Number(st.page_signups) + tot('iscritti'), T2('nuovi iscritti portati', 'new sign-ups brought'))}${repKpi(tot('aperture'), T2('aperture dei link dei pin', 'pin link opens'))}${repKpi(tot('sblocchi'), T2('pin sbloccati', 'pins unlocked'))}</div>
    ${days.length > 1 ? repChart(T2('Sblocchi dei pin', 'Pin unlocks'), days, 'sblocchi', '#1f3a5f') + repChart(T2('Aperture dei link', 'Link opens'), days, 'aperture', '#e8743b') + repChart(T2('Visite alla pagina', 'Page visits'), days, 'visite', '#2f7d6d') : ''}
    <h3>${T2('Da dove arrivano le persone', 'Where people come from')}</h3>${shareBars(sh)}
    ${pins.length ? `<h3>${T2('I pin', 'Pins')}</h3><table class="tbl"><tr><th>Pin</th><th>${T2('Aperture', 'Opens')}</th><th>${T2('Sblocchi', 'Unlocks')}</th><th>${T2('Iscritti', 'Sign-ups')}</th></tr>${pins.map((r) => `<tr><td>${esc(r.title)}</td><td>${fmtN(r.aperture)}</td><td>${fmtN(r.sblocchi)}</td><td>${fmtN(r.iscritti)}</td></tr>`).join('')}</table>` : ''}`);
}
async function cashierReport(token, pin, name) {
  const [sr, sh] = await Promise.all([B.cashierSeries(token, pin), B.cashierShares(token, pin)]);
  if (!sr || sr.status !== 'ok') throw new Error(T2('Numeri non disponibili.', 'Numbers not available.'));
  const days = sr.days || [], sum = (k) => days.reduce((a, d) => a + Number(d[k] || 0), 0);
  const hasG = (sr.campaigns || []).length > 0 || sum('ritirati') + sum('sbloccati') + sum('attivati') > 0;   // musei, fiere, eventi senza regali: niente numeri sui regali
  const per = days.length ? `${new Date(days[0].d + 'T12:00:00').toLocaleDateString(LOC)} – ${new Date(days[days.length - 1].d + 'T12:00:00').toLocaleDateString(LOC)}` : '';
  showReport(`${name} · ${T2('Cruscotto · Report su Ubi', 'Dashboard · Report on Ubi')}`, `${T2('Ultimi 30 giorni', 'Last 30 days')} · ${per}`, `
    <div class="repkpis">${hasG ? repKpi(sum('ritirati'), T2('regali ritirati in negozio', 'gifts collected in store')) + repKpi(sum('sbloccati'), T2('regali sbloccati', 'gifts unlocked')) : ''}${repKpi(sum('pin_sblocchi'), T2('pin sbloccati', 'pins unlocked'))}${repKpi(sum('aperture'), T2('aperture dei link', 'link opens'))}${repKpi(sum('iscritti'), T2('nuovi iscritti', 'new sign-ups'))}${repKpi(sum('nfc'), T2('tocchi NFC', 'NFC taps'))}</div>
    ${days.length > 1 ? (hasG ? repChart(T2('Regali ritirati', 'Gifts collected'), days, 'ritirati', '#2f7d6d') : '') + repChart(T2('Sblocchi dei pin', 'Pin unlocks'), days, 'pin_sblocchi', '#1f3a5f') + repChart(T2('Aperture dei link', 'Link opens'), days, 'aperture', '#e8743b') : ''}
    ${(sr.campaigns || []).length ? `<h3>${T2('Confronto tra campagne', 'Campaign comparison')}</h3><table class="tbl"><tr><th>${T2('Campagna', 'Campaign')}</th><th>${T2('Regali', 'Gifts')}</th><th>${T2('Sbloccati', 'Unlocked')}</th><th>${T2('Ritirati', 'Redeemed')}</th><th>${T2('Ritiro', 'Rate')}</th></tr>${sr.campaigns.map((c) => `<tr><td>${esc(c.title)}</td><td>${c.totale}</td><td>${c.sbloccati}</td><td>${c.ritirati}</td><td>${c.totale ? Math.round((c.ritirati / c.totale) * 100) + '%' : '—'}</td></tr>`).join('')}</table>` : ''}
    ${sh && sh.status === 'ok' && (sh.channels || []).length ? `<h3>${T2('Da dove arrivano le persone', 'Where people come from')}</h3>${shareBars(sh.channels)}` : ''}`);
}

// ---------- Percorsi gastronomici dei creator ----------
const routeSlugOf = (t) => (t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'percorso') + '-' + Math.random().toString(36).slice(2, 6);
const routeUrl = (slug) => `${location.origin}${location.pathname}#/percorso/${slug}`;
async function viewRoute(slug, user) {
  app.innerHTML = '<p class="muted center">Carico…</p>';
  let r; try { r = await B.routeGet(slug); } catch (err) { app.innerHTML = `<div class="msg err">${esc(errText(err))}</div>`; return; }
  if (!r) { app.innerHTML = `<div class="card center"><h2>${T2('Percorso non disponibile', 'Route not available')}</h2><p class="muted">${T2('Non esiste o non è ancora pubblicato.', 'It does not exist or is not published yet.')}</p><a class="btn" href="#/">${T2('Torna alla mappa', 'Back to the map')}</a></div>`; return; }
  if (!user && !store.get('ubi_from_pin')) store.set('ubi_from_pin', 'creator:' + r.creator.slug);
  const st = r.stops || [];
  const dir = st.length ? `https://www.google.com/maps/dir/?api=1&travelmode=walking&destination=${st[st.length - 1].lat},${st[st.length - 1].lng}${st.length > 1 ? `&origin=${st[0].lat},${st[0].lng}` : ''}${st.length > 2 ? `&waypoints=${st.slice(1, -1).slice(0, 8).map((x) => `${x.lat},${x.lng}`).join('|')}` : ''}` : '';
  app.innerHTML = `<h1>🍽️ ${esc(r.title)}</h1>
    <p class="muted small">${T2('Un percorso di', 'A route by')} <a href="#/creator/${esc(r.creator.slug)}"><b>${esc(r.creator.nickname)}</b></a>${r.city ? ' · ' + esc(r.city) : ''} · ${st.length} ${T2('tappe', 'stops')}</p>
    ${!r.published ? `<div class="msg warn small">${T2('Bozza: la vedi solo tu. Pubblicala dalla modifica del percorso.', 'Draft: only you can see it. Publish it from the route editor.')}</div>` : ''}
    ${r.intro ? `<p>${linkify(r.intro)}</p>` : ''}
    ${st.length ? '<div id="rtmap" class="map" style="height:260px"></div>' : ''}
    ${dir ? `<a class="btn full accent" style="background:var(--accent);margin:8px 0" href="${esc(dir)}" target="_blank" rel="noopener">🧭 ${T2('Tutto il percorso in Google Maps', 'Whole route in Google Maps')}</a>` : ''}
    <div class="msg info small">${T2('Di ogni tappa vedi titolo e indizio da lontano; il contenuto si apre quando arrivi sul posto.', 'For each stop you see the title and hint from afar; the content opens when you get there.')}</div>
    ${st.map((x, i) => `<a class="card item pinrow" href="#/c/${esc(x.slug)}"><div class="ico"><span class="rtn">${i + 1}</span></div><div><div class="t">${esc(x.title)}</div>${x.note ? `<div class="small muted">${esc(x.note)}</div>` : ''}</div></a>`).join('') || `<p class="muted">${T2('Questo percorso non ha ancora tappe.', 'This route has no stops yet.')}</p>`}
    <div class="card"><h3>📤 ${T2('Condividi il percorso', 'Share the route')}</h3>${socialButtons(routeUrl(r.slug), T2(`Un percorso gastronomico su Ubi: ${r.title}`, `A food route on Ubi: ${r.title}`))}</div>
    ${r.is_owner ? `<a class="btn ghost full" href="#/percorso-modifica/${esc(r.id)}">✏️ ${T2('Modifica il percorso', 'Edit route')}</a>` : ''}
    <p class="center"><a href="#/">${T2('Torna alla mappa', 'Back to the map')}</a></p>`;
  bindSocials(app);
  if (st.length) { await waitLeaflet(); const el = $('#rtmap'); if (el && window.L) {
    const map = makeMap(el, st[0].lat, st[0].lng, 15);
    if (map) { const pts = st.map((x) => [x.lat, x.lng]);
      if (L.polyline) L.polyline(pts, { color: '#e8743b', weight: 3, dashArray: '6 8', opacity: 0.9 }).addTo(map);
      st.forEach((x, i) => L.marker([x.lat, x.lng], { icon: L.divIcon({ className: '', iconSize: [30, 30], iconAnchor: [15, 15], html: `<span class="rtn big">${i + 1}</span>` }), title: x.title }).addTo(map).on('click', () => { location.hash = `#/c/${x.slug}`; }));
      if (pts.length > 1 && map.fitBounds) map.fitBounds(pts, { padding: [30, 30], maxZoom: 16 }); } } }
}
async function viewRouteEdit(arg, user) {
  if (!user) { setPending('#/percorso-modifica'); return viewLogin('', 'login'); }
  app.innerHTML = '<p class="muted center">Carico…</p>';
  let mine, pins, cur = null;
  try { mine = await B.creatorMine(); if (!mine || mine.status !== 'attivo') throw new Error(T2('I percorsi si creano dopo l\'attivazione del tuo spazio creator.', 'Routes are created once your creator space is active.'));
    pins = (await B.listMine()).filter((c) => c.visibility === 'public' && !c.is_dating);
    if (arg && arg !== 'nuovo') { cur = await B.routeLoad(arg); if (!cur) throw new Error(T2('Percorso non trovato.', 'Route not found.')); } } catch (err) { app.innerHTML = `<div class="msg err">${esc(errText(err))}</div><a class="btn" href="#/creator">← Creator</a>`; return; }
  const byId = new Map(pins.map((c) => [c.id, c]));
  let stops = cur ? cur.stops.filter((x) => byId.has(x.content_id)).map((x) => ({ content_id: x.content_id, note: x.note || '' })) : [];
  const draw = () => {
    const chosen = new Set(stops.map((x) => x.content_id)), q = ($('#rfilter')?.value || '').trim().toLowerCase();
    $('#rstops').innerHTML = stops.length ? stops.map((x, i) => { const c = byId.get(x.content_id); return `<div class="card" style="margin:6px 0"><div class="row" style="align-items:center"><span class="rtn">${i + 1}</span><b style="flex:1">${esc(c.title)}</b>
        <button type="button" class="ghost small" data-up="${i}" ${i ? '' : 'disabled'} aria-label="Su">▲</button><button type="button" class="ghost small" data-dn="${i}" ${i < stops.length - 1 ? '' : 'disabled'} aria-label="Giù">▼</button><button type="button" class="ghost small" data-rm="${i}" aria-label="Togli">✕</button></div>
        <input data-note="${i}" maxlength="200" placeholder="${T2('Una riga su questa tappa (cosa ordinare, perché ci vai…)', 'One line about this stop (what to order, why go…)')}" value="${esc(x.note)}"></div>`; }).join('') : `<p class="muted small">${T2('Nessuna tappa: aggiungine dalla lista qui sotto.', 'No stops yet: add some from the list below.')}</p>`;
    const free = pins.filter((c) => !chosen.has(c.id) && (!q || c.title.toLowerCase().includes(q)));
    $('#rfree').innerHTML = free.slice(0, 40).map((c) => `<button type="button" class="ghost full" style="text-align:left;margin:4px 0" data-add="${esc(c.id)}">＋ ${esc(c.title)}</button>`).join('') || `<p class="muted small">${pins.length ? T2('Nessun altro pin pubblico.', 'No other public pins.') : T2('Non hai ancora pin pubblici: lasciane uno dalla home, poi torna qui.', 'You have no public pins yet: leave one from the home screen, then come back.')}</p>`;
    app.querySelectorAll('[data-note]').forEach((i) => { i.oninput = () => { stops[+i.dataset.note].note = i.value; }; });
    app.querySelectorAll('[data-up]').forEach((b) => { b.onclick = () => { const i = +b.dataset.up; [stops[i - 1], stops[i]] = [stops[i], stops[i - 1]]; draw(); }; });
    app.querySelectorAll('[data-dn]').forEach((b) => { b.onclick = () => { const i = +b.dataset.dn; [stops[i + 1], stops[i]] = [stops[i], stops[i + 1]]; draw(); }; });
    app.querySelectorAll('[data-rm]').forEach((b) => { b.onclick = () => { stops.splice(+b.dataset.rm, 1); draw(); }; });
    app.querySelectorAll('[data-add]').forEach((b) => { b.onclick = () => { if (stops.length >= 30) return; stops.push({ content_id: b.dataset.add, note: '' }); draw(); }; });
  };
  app.innerHTML = `<h1>🍽️ ${cur ? T2('Modifica il percorso', 'Edit route') : T2('Nuovo percorso gastronomico', 'New food route')}</h1>
    <div class="card"><label for="rt">${T2('Titolo', 'Title')} *</label><input id="rt" maxlength="80" placeholder="${T2('Es. 5 posti dove mangiare a Trieste', 'E.g. 5 places to eat in Trieste')}" value="${esc(cur?.title || '')}">
      <label for="rc">${T2('Città', 'City')}</label><input id="rc" maxlength="60" value="${esc(cur?.city || mine.city || '')}">
      <label for="ri">${T2('Presentazione', 'Intro')}</label><textarea id="ri" rows="3" maxlength="500" placeholder="${T2('Di che percorso si tratta, a chi lo consigli…', 'What the route is about and who it is for…')}">${esc(cur?.intro || '')}</textarea></div>
    <h2>${T2('Le tappe, in ordine', 'Stops, in order')}</h2><div id="rstops"></div>
    <h3>${T2('Aggiungi un tuo pin pubblico', 'Add one of your public pins')}</h3>
    <input id="rfilter" type="search" placeholder="🔍 ${T2('Cerca tra i tuoi pin', 'Search your pins')}"><div id="rfree"></div>
    <div class="card"><label class="inline"><input type="checkbox" id="rpub" ${cur?.published ? 'checked' : ''}> ${T2('Pubblica il percorso (visibile a tutti)', 'Publish the route (visible to everyone)')}</label></div>
    <div id="rm"></div><button class="full accent" id="rsave" type="button">${T2('Salva', 'Save')}</button>
    ${cur ? `<button class="full ghost" id="rdel" type="button" style="margin-top:8px">🗑 ${T2('Elimina il percorso', 'Delete route')}</button>` : ''}
    <p class="center"><a href="#/creator-pannello">← ${T2('Area creator', 'Creator area')}</a></p>`;
  draw(); $('#rfilter').oninput = draw;
  $('#rsave').onclick = async () => {
    const title = $('#rt').value.trim(); if (title.length < 3) return msg($('#rm'), T2('Scrivi un titolo (almeno 3 lettere).', 'Write a title (3+ letters).'));
    if ($('#rpub').checked && !stops.length) return msg($('#rm'), T2('Per pubblicarlo servono almeno una tappa.', 'Add at least one stop to publish.'));
    const b = $('#rsave'); b.disabled = true;
    try { const id = await B.routeSave({ id: cur?.id, slug: cur?.slug || routeSlugOf(title), title, city: $('#rc').value.trim(), intro: $('#ri').value.trim(), published: $('#rpub').checked, stops });
      const slug = cur?.slug || (await B.routeMine()).find((x) => x.id === id)?.slug; location.hash = `#/percorso/${slug}`; }
    catch (err) { msg($('#rm'), errText(err)); b.disabled = false; }
  };
  if ($('#rdel')) $('#rdel').onclick = async (e) => { const b = e.target; if (b.dataset.c !== '1') { b.dataset.c = '1'; b.textContent = T2('Conferma: elimina', 'Confirm: delete'); return; }
    try { await B.routeDelete(cur.id); location.hash = '#/creator-pannello'; } catch (err) { msg($('#rm'), errText(err)); } };
}


// ======================= SCIAME: lo stesso pin copiato su molti luoghi (creator attivi e amministrazione) =======================
const SW_MAX = 50;
const swTag = (name) => 'sciame-' + String(name).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 17).replace(/-+$/, '');
const swName = (tag) => tag.slice(7).replace(/-/g, ' ');
async function geoPoint(line) {
  const c = parseCoords(line); if (c) return { lat: c.lat, lng: c.lng, label: `${c.lat.toFixed(5)}, ${c.lng.toFixed(5)}` };
  const r = await withTimeout(fetch(`https://nominatim.openstreetmap.org/search?format=jsonv2&limit=1&accept-language=${LANG}&q=${encodeURIComponent(line)}`, { headers: { accept: 'application/json' } }), 15000);
  const l = r.ok ? await r.json() : []; if (!l.length) return null;
  return { lat: +l[0].lat, lng: +l[0].lon, label: l[0].display_name };
}
async function swZone(lat, lng) {   // città/provincia del punto, con memoria locale (Nominatim: una richiesta al secondo)
  const k = `${lat.toFixed(3)},${lng.toFixed(3)}`; let cache = {}; try { cache = JSON.parse(localStorage.getItem('ubi_swzone') || '{}'); } catch { /* */ }
  if (cache[k]) return cache[k];
  const r = await withTimeout(fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&zoom=10&accept-language=${LANG}&lat=${lat}&lon=${lng}`, { headers: { accept: 'application/json' } }), 15000);
  const j = r.ok ? await r.json() : {}; const ad = j.address || {};
  const z = ad.city || ad.town || ad.village || ad.municipality || ad.county || ad.state || 'Zona sconosciuta';
  cache[k] = z; try { localStorage.setItem('ubi_swzone', JSON.stringify(cache)); } catch { /* */ } await new Promise((res) => setTimeout(res, 1100)); return z;
}
const swDay = (v) => { if (!v) return ''; const d = new Date(v), p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`; };
const swIso = (d, end) => (d ? new Date(d + (end ? 'T23:59:59' : 'T00:00:00')).toISOString() : null);
async function viewSwarm(user) {
  if (!user) { setPending('#/sciame'); return viewLogin('', 'login'); }
  app.innerHTML = `<p class="muted center">${T2('Carico…', 'Loading…')}</p>`;
  const [adm, cr] = await Promise.all([B.isAdmin(), B.creatorMine().catch(() => null)]);
  if (!adm && !(cr && cr.status === 'attivo')) { app.innerHTML = `<div class="card center"><h2>🐝 ${T2(`Sciame`, `Swarm`)}</h2><p class="muted">${T2(`Lo sciame è riservato ai creator con lo spazio attivo e all'amministrazione.`, `The swarm is for creators with an active space and for the admin.`)}</p><a class="btn" href="#/creator">⭐ Creator</a></div>`; return; }
  const items = await B.listMine();
  const isSw = (c) => (c.tags || []).some((t) => t.startsWith('sciame-'));
  const swarms = new Map(); items.filter(isSw).forEach((c) => (c.tags || []).filter((t) => t.startsWith('sciame-')).forEach((t) => { if (!swarms.has(t)) swarms.set(t, []); swarms.get(t).push(c); }));
  const tpl = items.filter((c) => !isSw(c) && !c.hunt_id && !c.is_dating && !(c.tags || []).includes('arte'));
  const tplOpts = tpl.map((c) => `<option value="${esc(c.share_slug)}">${esc(c.title)}</option>`).join('');
  const lblNow = (l) => { const x = l[0]; return x && x.swarm_label ? `🏷️ «${esc(x.swarm_label)}»${x.swarm_from || x.swarm_to ? ` · ${esc(swDay(x.swarm_from) || '…')} → ${esc(swDay(x.swarm_to) || '…')}` : ''}` : `${T2(`Nessuna etichetta`, `No label`)}`; };
  app.innerHTML = `<h1>🐝 ${T2(`Sciame`, `Swarm`)}</h1>
    <div class="card"><p>${T2(`Lo <b>sciame</b> copia lo stesso pin in tanti luoghi con un solo comando: per esempio davanti a ogni libreria di una catena o a ogni tappa di un tour.`, `The <b>swarm</b> copies the same pin to many places in one go: for example in front of every bookshop of a chain or at every stop of a tour.`)}</p>
    <ol class="small">${T2(`<li>Scegli uno dei tuoi pin come <b>modello</b> (video, testo, link e raggio vengono copiati).</li><li>Dai un nome allo sciame, se vuoi un'<b>etichetta</b> con le date, e incolla i luoghi: <b>uno per riga</b>, indirizzo o coordinate (massimo ${SW_MAX}).</li><li>Controlla i luoghi trovati e crea i pin.</li>`, `<li>Pick one of your pins as the <b>template</b> (video, text, link and radius are copied).</li><li>Name the swarm, add a <b>label</b> with dates if you like, and paste the places: <b>one per line</b>, address or coordinates (max ${SW_MAX}).</li><li>Check the places found and create the pins.</li>`)}</ol></div>
    ${tpl.length ? `<div class="card"><label for="swtpl">${T2(`1 · Pin modello`, `1 · Template pin`)}</label><select id="swtpl">${tplOpts}</select>
      <label for="swname">${T2(`2 · Nome dello sciame`, `2 · Swarm name`)}</label><input id="swname" maxlength="40" placeholder="${T2(`es. Libri di dicembre`, `e.g. December books`)}">
      <label for="swlab">${T2(`Etichetta sulla mappa (facoltativa)`, `Label on the map (optional)`)}</label><input id="swlab" maxlength="40" placeholder="${T2(`es. In evidenza`, `e.g. Featured`)}">
      <div class="row"><div><label for="swfrom">Dal</label><input id="swfrom" type="date"></div><div><label for="swto">Al</label><input id="swto" type="date"></div></div>
      <p class="small muted">${T2(`L'etichetta compare accanto a ogni pin dello sciame solo tra queste date. Se la lasci vuota non compare nulla.`, `The label appears next to each pin of the swarm only between these dates. If you leave it empty, nothing appears.`)}</p>
      <label for="swpts">${T2(`3 · Luoghi (uno per riga)`, `3 · Places (one per line)`)}</label><textarea id="swpts" rows="6" placeholder="${T2(`Via Roma 1, Bergamo&#10;45.6983, 9.6773&#10;Piazza Unità d'Italia, Trieste`, `10 Downing Street, London&#10;Tower Bridge, London&#10;51.5007, -0.1246`)}"></textarea>
      <button class="full ghost" id="swcheck" type="button" style="margin-top:8px">${T2(`🔎 Controlla i luoghi`, `🔎 Check the places`)}</button><div id="swlist"></div><div id="swmsg"></div></div>`
      : `<div class="card center muted">${T2(`Per creare uno sciame serve almeno un tuo pin da usare come modello. Lascia prima un pin dalla home.`, `To create a swarm you need at least one of your pins to use as a template. Leave a pin from the home screen first.`)}</div>`}
    ${T2(`<h2>I miei sciami</h2>`, `<h2>My swarms</h2>`)}<div id="swall">${swarms.size ? [...swarms.entries()].map(([t, l], i) => `<div class="card" style="margin:6px 0"><b>🐝 ${esc(swName(t))}</b><div class="small muted">${l.length} pin · ${esc(l[0].title)}</div><div class="small" id="swl${i}">${lblNow(l)}</div>
      <div class="row" style="margin-top:8px"><button class="ghost" type="button" data-sw="lab" data-i="${i}">🏷️ ${T2(`Etichetta`, `Label`)}</button><button class="ghost" type="button" data-sw="rep" data-i="${i}">🔄 ${T2(`Cambia contenuto`, `Change content`)}</button></div>
      <div class="row" style="margin-top:6px"><button class="ghost" type="button" data-sw="num" data-i="${i}">📊 ${T2(`Numeri`, `Numbers`)}</button><button class="ghost" type="button" data-wd="${esc(t)}">${T2(`Ritira`, `Withdraw`)}</button></div><div id="swp${i}"></div></div>`).join('') : `<p class="muted">${T2(`Nessuno sciame ancora.`, `No swarms yet.`)}</p>`}</div>
    <p class="small muted">${T2(`Etichetta e cambio di contenuto valgono per tutti i pin dello sciame: posizioni, link e codici QR restano gli stessi.`, `Label and content change apply to all pins of the swarm: positions, links and QR codes stay the same.`)}</p><p class="center"><a href="#/">${T2(`← Torna alla mappa`, `← Back to the map`)}</a></p>`;
  document.querySelectorAll('[data-wd]').forEach((b) => { b.onclick = async () => {
    const t = b.dataset.wd, l = swarms.get(t); if (!confirm(T2(`Ritirare lo sciame «${swName(t)}»? Verranno cancellati ${l.length} pin.`, `Withdraw the swarm «${swName(t)}»? ${l.length} pins will be deleted.`))) return;
    b.disabled = true; try { for (const c of l) await B.remove(c); } catch (err) { alert(errText(err)); } SWL_CACHE.clear(); viewSwarm(user); }; });
  const keys = [...swarms.keys()];
  document.querySelectorAll('[data-sw]').forEach((b) => { b.onclick = async () => {
    const i = +b.dataset.i, l = swarms.get(keys[i]), box = $('#swp' + i), kind = b.dataset.sw;
    if (box.dataset.k === kind && box.innerHTML) { box.innerHTML = ''; box.dataset.k = ''; return; } box.dataset.k = kind;
    if (kind === 'lab') {
      const x = l[0];
      box.innerHTML = `<div class="card" style="background:#f6f3ee"><label>${T2(`Etichetta`, `Label`)}</label><input id="swl_t${i}" maxlength="40" value="${esc(x.swarm_label || '')}" placeholder="${T2(`es. In evidenza`, `e.g. Featured`)}"><div class="row"><div><label>${T2(`Dal`, `From`)}</label><input id="swl_f${i}" type="date" value="${esc(swDay(x.swarm_from))}"></div><div><label>${T2(`Al`, `To`)}</label><input id="swl_a${i}" type="date" value="${esc(swDay(x.swarm_to))}"></div></div>
        <button class="full accent" id="swl_s${i}" type="button" style="margin-top:8px">${T2(`Salva su tutti i ${l.length} pin`, `Save on all ${l.length} pins`)}</button><p class="small muted">${T2(`Per togliere l'etichetta svuota il testo.`, `To remove the label, empty the text.`)}</p><div id="swl_m${i}"></div></div>`;
      $('#swl_s' + i).onclick = async () => {
        const t = $('#swl_t' + i).value.trim(), f = $('#swl_f' + i).value, a = $('#swl_a' + i).value;
        if (f && a && a < f) return msg($('#swl_m' + i), T2('La data finale è prima di quella iniziale.', 'The end date is before the start date.'));
        $('#swl_s' + i).disabled = true;
        try { await B.swarmSet(l.map((c) => c.id), { swarm_label: t || null, swarm_from: t ? swIso(f) : null, swarm_to: t ? swIso(a, true) : null }); } catch (err) { $('#swl_s' + i).disabled = false; return msg($('#swl_m' + i), errText(err)); }
        SWL_CACHE.clear(); viewSwarm(user); };
    } else if (kind === 'rep') {
      const opts = tplOpts;
      box.innerHTML = opts ? `<div class="card" style="background:#f6f3ee"><label>${T2(`Nuovo pin modello`, `New template pin`)}</label><select id="swr_s${i}">${opts}</select><p class="small muted">${T2(`Titolo, indizio, foto/video/testo, link e raggio dei ${l.length} pin diventano quelli del modello. Posizioni, link e QR restano uguali.`, `Title, hint, photo/video/text, link and radius of the ${l.length} pins become those of the template. Positions, links and QRs stay the same.`)}</p><button class="full accent" id="swr_g${i}" type="button">${T2(`Sostituisci su ${l.length} pin`, `Replace on ${l.length} pins`)}</button><div id="swr_m${i}"></div></div>` : `<p class="muted small">${T2(`Serve un altro tuo pin da usare come nuovo contenuto.`, `You need another of your pins to use as the new content.`)}</p>`;
      if (opts) $('#swr_g' + i).onclick = async () => {
        if (!confirm(T2(`Sostituire il contenuto di ${l.length} pin?`, `Replace the content of ${l.length} pins?`))) return; const slug = $('#swr_s' + i).value; $('#swr_g' + i).disabled = true; let n = 0;
        try { for (const c of l) { $('#swr_m' + i).innerHTML = `<p class="muted small">${T2('Aggiorno…', 'Updating…')} ${n + 1}/${l.length}</p>`; await B.swarmReplace(c.id, slug); n++; } } catch (err) { msg($('#swr_m' + i), T2(`Aggiornati ${n} pin su ${l.length}. ${errText(err)}`, `Updated ${n} pins out of ${l.length}. ${errText(err)}`)); $('#swr_g' + i).disabled = false; return; }
        viewSwarm(user); };
    } else {
      box.innerHTML = `<p class="muted small">${T2(`Carico i numeri…`, `Loading numbers…`)}</p>`;
      let cs = []; try { cs = await B.pinCounts(l.map((c) => c.share_slug)); } catch { /* */ }
      const by = new Map(cs.map((x) => [x.slug, x])); const ap = new Map();
      try { const st = await B.creatorStats(); (st.pins || []).forEach((p) => ap.set(p.slug, Number(p.aperture || 0))); } catch { /* solo per i creator */ }
      const V = (c) => Number((by.get(c.share_slug) || {}).views || 0), U = (c) => Number((by.get(c.share_slug) || {}).unlocks || 0);
      const tv = l.reduce((a, c) => a + V(c), 0), tu = l.reduce((a, c) => a + U(c), 0), ta = l.reduce((a, c) => a + (ap.get(c.share_slug) || 0), 0);
      const tile = (v, t) => `<div class="card center" style="margin:0"><div style="font-size:24px;font-weight:800">${fmtN(v)}</div><div class="small muted">${t}</div></div>`;
      box.innerHTML = `<div style="display:grid;grid-template-columns:1fr 1fr${ap.size ? ' 1fr' : ''};gap:8px;margin-top:8px">${tile(tv, T2('visualizzazioni', 'views'))}${tile(tu, T2('sblocchi', 'unlocks'))}${ap.size ? tile(ta, T2('aperture del link', 'link opens')) : ''}</div>
        <button class="full ghost" id="swz${i}" type="button" style="margin:8px 0">${T2(`📍 Mostra per zona`, `📍 Show by area`)}</button><div id="swzb${i}"></div>
        <div class="card" style="overflow-x:auto;margin:6px 0"><table class="tbl"><tr><th>${T2(`Punto`, `Spot`)}</th><th>👁</th><th>🔓</th></tr>${l.map((c, k) => `<tr><td><a href="#/c/${esc(c.share_slug)}">${k + 1}</a></td><td>${fmtN(V(c))}</td><td>${fmtN(U(c))}</td></tr>`).join('')}</table></div>
        <p class="small muted">${T2(`Sono solo numeri: non si vedono nomi né e-mail. Le aperture del link si vedono con lo spazio creator.`, `Numbers only: no names or emails are shown. Link opens are shown with the creator space.`)}</p>`;
      $('#swz' + i).onclick = async () => {
        $('#swz' + i).disabled = true; const zones = new Map();
        for (let k = 0; k < l.length; k++) {
          $('#swzb' + i).innerHTML = `<p class="muted small">${T2('Cerco le zone…', 'Looking up areas…')} ${k + 1}/${l.length}</p>`;
          const c = l[k]; let z = T2('Zona sconosciuta', 'Unknown area'); try { if (c.lat != null) z = await swZone(+c.lat, +c.lng); } catch { /* */ }
          const o = zones.get(z) || { n: 0, v: 0, u: 0 }; o.n++; o.v += V(c); o.u += U(c); zones.set(z, o);
        }
        $('#swzb' + i).innerHTML = `<div class="card" style="overflow-x:auto;margin:6px 0"><table class="tbl"><tr><th>${T2(`Zona`, `Area`)}</th><th>Pin</th><th>👁</th><th>🔓</th></tr>${[...zones.entries()].sort((x, y) => y[1].u - x[1].u).map(([z, o]) => `<tr><td>${esc(z)}</td><td>${o.n}</td><td>${fmtN(o.v)}</td><td>${fmtN(o.u)}</td></tr>`).join('')}</table></div>`;
      };
    }
  }; });
  if (!tpl.length) return;
  let found = [];
  $('#swcheck').onclick = async () => {
    const lines = $('#swpts').value.split('\n').map((x) => x.trim()).filter(Boolean).slice(0, SW_MAX);
    const nm = $('#swname').value.trim(), lab = $('#swlab').value.trim(), f = $('#swfrom').value, a = $('#swto').value;
    if (!nm) return msg($('#swmsg'), T2('Scrivi il nome dello sciame.', 'Enter the swarm name.'));
    if (!lines.length) return msg($('#swmsg'), T2('Incolla almeno un luogo.', 'Paste at least one place.'));
    if (f && a && a < f) return msg($('#swmsg'), T2('La data finale è prima di quella iniziale.', 'The end date is before the start date.'));
    if (swarms.has(swTag(nm))) return msg($('#swmsg'), T2('Hai già uno sciame con questo nome: scegline un altro o ritira il vecchio.', 'You already have a swarm with this name: choose another or withdraw the old one.'));
    $('#swcheck').disabled = true; msg($('#swmsg'), ''); found = [];
    for (let i = 0; i < lines.length; i++) {
      $('#swlist').innerHTML = `<p class="muted small">${T2('Cerco i luoghi…', 'Looking up places…')} ${i + 1}/${lines.length}</p>`;
      let p = null; try { p = await geoPoint(lines[i]); } catch { /* ricerca non riuscita: il luogo resta non trovato */ }
      found.push({ line: lines[i], p }); if (!parseCoords(lines[i])) await new Promise((r) => setTimeout(r, 1100));   // Nominatim: una richiesta al secondo
    }
    const ok = found.filter((x) => x.p);
    $('#swlist').innerHTML = `<ul class="small">${found.map((x) => `<li>${x.p ? '✅' : '❌'} ${esc(x.line)}${x.p ? `<br><span class="muted">${esc(x.p.label)}</span>` : ` <span class="muted">${T2('non trovato: aggiungi la città o usa le coordinate', 'not found: add the city or use coordinates')}</span>`}</li>`).join('')}</ul>
      ${ok.length ? `<button class="full accent" id="swgo" type="button">🐝 ${T2(`Crea ${ok.length} pin`, `Create ${ok.length} pins`)}</button>` : ''}`;
    $('#swcheck').disabled = false;
    if (!ok.length) return;
    $('#swgo').onclick = async () => {
      const slug = $('#swtpl').value, src = tpl.find((c) => c.share_slug === slug), tag = swTag(nm);
      const extra = lab ? { swarm_label: lab, swarm_from: swIso(f), swarm_to: swIso(a, true) } : undefined;
      $('#swgo').disabled = true; let n = 0;
      try { for (const x of ok) { $('#swmsg').innerHTML = `<p class="muted small">${T2('Creo i pin…', 'Creating pins…')} ${n + 1}/${ok.length}</p>`; await B.clonePin(slug, { title: src.title, lat: x.p.lat, lng: x.p.lng, tags: [...(src.tags || []), tag], extra }); n++; } }
      catch (err) { msg($('#swmsg'), T2(`Creati ${n} pin su ${ok.length}. ${errText(err)}`, `Created ${n} pins out of ${ok.length}. ${errText(err)}`)); if (n) setTimeout(() => viewSwarm(user), 3000); return; }
      SWL_CACHE.clear(); viewSwarm(user);
    };
  };
}
async function viewCreatorPanel(user) {
  if (!user) { setPending('#/creator-pannello'); return viewLogin('', 'login'); }
  app.innerHTML = '<p class="muted center">Carico…</p>';
  let st, mine; try { mine = await B.creatorMine(); st = mine && mine.status === 'attivo' ? await B.creatorStats() : null; } catch (err) { app.innerHTML = `<div class="msg err">${esc(errText(err))}<br>Hai lanciato su Supabase 20261205170000_creator_cruscotto.sql?</div>`; return; }
  if (!st) { app.innerHTML = `<div class="card center"><h2>${T2('Cruscotto non disponibile', 'Dashboard not available')}</h2><p class="muted">${T2('Si attiva quando l\'amministrazione attiva il tuo spazio creator.', 'It turns on when the admin activates your creator space.')}</p><a class="btn" href="#/creator">${T2('Vai a Creator', 'Go to Creator')}</a></div>`; return; }
  const n = (x) => fmtN(Number(x || 0));
  const pins = st.pins || [];
  const tot = (k) => pins.reduce((a, r) => a + Number(r[k] || 0), 0);
  const url = `${location.origin}${location.pathname}#/creator/${mine.slug}`;
  const tile = (v, l) => `<div class="card center" style="margin:0"><div style="font-size:28px;font-weight:800">${n(v)}</div><div class="small muted">${l}</div></div>`;
  app.innerHTML = `<h1>📊 ${T2('Il tuo cruscotto', 'Your dashboard')}</h1>
    <p class="muted small">${esc(mine.nickname)} · <a href="#/creator/${esc(mine.slug)}">${T2('la tua pagina pubblica', 'your public page')}</a></p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px">
      ${tile(st.followers, T2('follower su Ubi', 'followers on Ubi'))}${tile(st.visits_30, T2('visite alla tua pagina (30 giorni)', 'page visits (30 days)'))}
      ${tile(st.page_signups, T2('nuovi iscritti dalla tua pagina', 'new sign-ups from your page'))}${tile(tot('iscritti'), T2('nuovi iscritti dai tuoi pin', 'new sign-ups from your pins'))}
      ${tile(tot('aperture'), T2('aperture dei link dei tuoi pin', 'pin link opens'))}${tile(tot('sblocchi'), T2('sblocchi da altre persone', 'unlocks by others'))}</div>
    <p class="small muted">${T2('Visite in tutto:', 'Total visits:')} ${n(st.visits_total)}. ${T2('Un nuovo iscritto è contato quando si registra entro 2 giorni dopo aver aperto il tuo link. Sono solo numeri: non vedi nomi né email.', 'A new sign-up is counted when someone registers within 2 days of opening your link. Numbers only: no names or emails.')}</p>
    <button class="full ghost" id="cprep" type="button" style="margin:8px 0">📄 ${T2('Report mensile (PDF)', 'Monthly report (PDF)')}</button>
    <div id="cpchart"></div>
    <div id="cpshares"></div>
    <div id="cproutes"></div>
    <div class="card"><h3>📤 ${T2('Porta più gente', 'Bring more people')}</h3><p class="small muted">${T2('Metti questo link nella bio dei tuoi social.', 'Put this link in your social bios.')}</p>
      <input readonly id="cplink" value="${esc(url)}"><button class="full ghost" id="cpcopy" type="button" style="margin:6px 0">📋 ${T2('Copia il link', 'Copy link')}</button>
      ${socialButtons(url, T2('Seguimi su Ubi: i miei luoghi da scoprire sul posto.', 'Follow me on Ubi: my places to discover on site.'))}</div>
    ${guideBtn('creator', 'Guida per i creator')}
    <a class="btn ghost full" href="#/sciame" style="margin:8px 0">🐝 ${T2('Sciame: lo stesso pin su molti luoghi', 'Swarm: the same pin in many places')}</a>
    <h2>${T2('I tuoi pin', 'Your pins')}</h2>
    ${pins.length ? `<div class="card" style="overflow-x:auto"><table class="tbl" id="cppins"><tr><th>Pin</th><th>30 gg</th><th>${T2('Aperture', 'Opens')}</th><th>${T2('Sblocchi', 'Unlocks')}</th><th>${T2('Iscritti', 'Sign-ups')}</th></tr>
      ${pins.map((r) => `<tr><td><a href="#/c/${esc(r.slug)}">${esc(r.title)}</a></td><td data-sp="${esc(r.slug)}"></td><td>${n(r.aperture)}</td><td>${n(r.sblocchi)}</td><td>${n(r.iscritti)}</td></tr>`).join('')}</table></div>`
      : `<p class="muted">${T2('Non hai ancora pin pubblici. Lascia il primo dalla home: qui vedrai quante persone lo aprono.', 'You have no public pins yet. Leave the first one from the home screen.')}</p>`}
    <p class="center"><a href="#/creator">← Creator</a> · <a href="#/">${T2('Torna alla mappa', 'Back to the map')}</a></p>`;
  bindSocials(app); creatorCharts($('#cpchart'));
  $('#cprep').onclick = async () => { const b = $('#cprep'); b.disabled = true; try { await creatorReport(mine); } catch (err) { alert(errText(err)); } b.disabled = false; };
  B.routeMine().then((rs) => { const b = $('#cproutes'); if (!b) return;
    b.innerHTML = `<h2>🍽️ ${T2('I tuoi percorsi', 'Your routes')}</h2>${rs.length ? rs.map((r) => `<div class="card" style="margin:6px 0"><div class="row" style="align-items:center"><div style="flex:1"><b>${esc(r.title)}</b><div class="small muted">${r.stops} ${T2('tappe', 'stops')} · ${r.published ? '🟢 ' + T2('pubblicato', 'published') : '🔒 ' + T2('bozza', 'draft')}</div></div><a class="btn ghost" href="#/percorso/${esc(r.slug)}">👁</a><a class="btn ghost" href="#/percorso-modifica/${esc(r.id)}">✏️</a></div></div>`).join('') : `<p class="muted small">${T2('Un percorso è una serie di tappe, per esempio «i miei 5 posti dove mangiare a Trieste»: chi lo apre vede la mappa e le tappe in ordine.', 'A route is a series of stops, e.g. «my 5 places to eat in Trieste»: people see the map and the stops in order.')}</p>`}
      <a class="btn full" href="#/percorso-modifica/nuovo">＋ ${T2('Nuovo percorso', 'New route')}</a>`; }).catch(() => {});
  B.creatorShares().then((ch) => { const b = $('#cpshares'); if (b) b.innerHTML = `<h2>📣 ${T2('Da dove arrivano le persone', 'Where people come from')}</h2><div class="card">${shareBars(ch)}</div>`; }).catch(() => {});
  $('#cpcopy').onclick = async () => { try { await navigator.clipboard.writeText(url); $('#cpcopy').textContent = '✓ ' + T2('Copiato', 'Copied'); } catch { $('#cplink').select(); } };
}

async function viewCreatorPage(slug, user) {
  app.innerHTML = '<p class="muted center">Carico…</p>';
  let c, pins = [], fi = { followers: 0, following: false };
  try { c = await B.creatorPublic(slug); if (c && user) { pins = await B.authorPins(c.user_id).catch(() => []); fi = await B.followInfo(c.user_id).catch(() => fi); } } catch (err) { app.innerHTML = `<div class="msg err">${errText(err)}</div>`; return; }
  if (!c) { app.innerHTML = '<div class="card center"><h2>Pagina non disponibile</h2><p class="muted">Questo spazio creator non esiste o non è ancora attivo.</p><a class="btn" href="#/">Torna alla mappa</a></div>'; return; }
  const me = user && user.id === c.user_id;
  if (!me) { try { const k = 'ubi_cv_' + c.slug; if (!sessionStorage.getItem(k)) { sessionStorage.setItem(k, '1'); B.trackCreatorVisit(c.slug); } } catch { /* */ } }
  if (!user && !store.get('ubi_from_pin')) store.set('ubi_from_pin', 'creator:' + c.slug);   // per il cruscotto: iscritti arrivati dalla pagina del creator
  const links = [c.website && ['🌐 ' + hostOf(c.website), c.website], ...Object.entries(c.socials || {}).filter(([, u]) => /^https?:\/\//.test(u || '')).map(([k, u]) => ['↗ ' + k, u])].filter(Boolean)
    .filter(([, u]) => /^https?:\/\//.test(u));
  const photo = c.photo_url ? `<img src="${esc(c.photo_url)}" alt="" style="width:110px;height:110px;border-radius:50%;object-fit:cover">` : `<div class="avatar" style="width:110px;height:110px;margin:0 auto;display:flex;align-items:center;justify-content:center;font-size:44px;border-radius:50%;background:#e4ded4">⭐</div>`;
  const fw = () => (fi.followers ? T2(`${fi.followers} follower`, `${fi.followers} followers`) : '');
  app.innerHTML = `
    <div class="card center profile">
      ${photo}
      <h1 style="margin-bottom:2px">${esc(c.nickname)}</h1>
      <div><span class="msg info small" style="display:inline;padding:2px 10px">⭐ Creator · ${esc(CREATOR_KINDS[c.kind] || '')}</span></div>
      <div class="small muted">${c.city ? esc(c.city) : ''}</div>
      <div class="muted" id="fwc">${fw()}</div>
      <p class="bio">${linkify(c.bio || '')}</p>
      ${c.followers && followersLine(c.followers) ? `<p class="small muted">👥 ${esc(followersLine(c.followers))}<br>${c.followers_verified ? '✓ ' + T2('verificati da Ubi', 'verified by Ubi') : T2('dichiarati dal creator', 'declared by the creator')}</p>` : ''}
      ${links.length ? `<div class="contacts">${links.map(([n, u]) => `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener noreferrer">${esc(n)}</a>`).join('')}</div>` : ''}
      ${me ? '' : user ? `<button class="full ${fi.following ? 'ghost' : 'accent'}" id="fwbtn" type="button" style="margin-top:8px">${fi.following ? '✓ ' + T2('Segui già', 'Following') : '➕ ' + T2('Segui', 'Follow')}</button><div id="fwm"></div>`
        : `<a class="btn full accent" style="margin-top:8px;background:var(--accent)" href="#/login">➕ ${T2('Accedi per seguire', 'Sign in to follow')}</a>`}
    </div>
    <div id="crroutes"></div>
    <h2>${T2('I pin di', 'Pins by')} ${esc(c.nickname)}</h2>
    ${!user ? `<p class="muted">${T2('Accedi o iscriviti (gratis) per vedere i suoi pin.', 'Sign in (free) to see its pins.')}</p>` : pins.length ? pins.map((p) => `<a class="card item pinrow" href="#/c/${esc(p.share_slug)}"><div class="ico">${badge(p.media_type)}</div>
        <div><div class="t">${esc(p.title)}</div>${tagChips(p.tags)}</div></a>`).join('') : `<p class="muted">${T2('Nessun pin da mostrare per ora.', 'No pins to show yet.')}</p>`}
    <p class="center"><a href="#/">Torna alla mappa</a></p>`;
  B.creatorRoutesPublic(c.slug).then((rs) => { const b = $('#crroutes'); if (b && rs.length) b.innerHTML = `<h2>🍽️ ${T2('Percorsi', 'Routes')}</h2>${rs.map((r) => `<a class="card item pinrow" href="#/percorso/${esc(r.slug)}"><div class="ico">🍽️</div><div><div class="t">${esc(r.title)}</div><div class="small muted">${r.city ? esc(r.city) + ' · ' : ''}${r.stops} ${T2('tappe', 'stops')}</div></div></a>`).join('')}`; }).catch(() => {});
  if ($('#fwbtn')) $('#fwbtn').onclick = async () => {
    const b = $('#fwbtn'), on = !fi.following; b.disabled = true;
    try { await B.followSet(c.user_id, on); fi = { followers: Math.max(0, fi.followers + (on ? 1 : -1)), following: on };
      b.className = 'full ' + (on ? 'ghost' : 'accent'); b.textContent = on ? '✓ ' + T2('Segui già', 'Following') : '➕ ' + T2('Segui', 'Follow'); $('#fwc').textContent = fw(); }
    catch (err) { msg($('#fwm'), errText(err)); }
    b.disabled = false;
  };
}

// ---------- Fonti: link tracciati per creator, scuole, locali, campagne ----------
async function adminFontiTab(box) {
  let list = []; try { list = await B.adminRefList(); } catch { box.innerHTML = '<div class="msg err small">Fonti: impossibile leggere i dati.</div>'; return; }
  const KINDS = { creator: 'Creator', scuola: 'Scuola', locale: 'Locale', campagna: 'Campagna', consulente: 'Consulente', altro: 'Altro' };
  const base = (location.origin && location.origin.startsWith('http') ? location.origin : 'https://ubipin.it') + '/';
  const link = (c) => base + '?s=' + c;
  const slugOf = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40);
  const tot = list.reduce((a, r) => ({ c: a.c + (+r.clicks || 0), i: a.i + (+r.iscritti || 0) }), { c: 0, i: 0 });
  const pct = (a, b) => (+b ? Math.round((100 * a) / b) + '%' : '–');
  let fun = []; try { fun = await B.adminFunnel(); } catch { /* */ }
  const FN = [['apre', 'Aprono la pagina di registrazione'], ['email', 'Scrivono l\u2019email'], ['password', 'Scrivono la password'], ['invio', 'Premono «Crea il mio account»'], ['iscritti', 'Nuovi iscritti'], ['verificati', 'Email confermata'], ['primo_pin', 'Hanno creato un pin'], ['primo_sblocco', 'Hanno aperto un pin']];
  const fmap = Object.fromEntries(fun.map((x) => [x.step, +x.n || 0]));
  const funHtml = fun.length ? `<div class="card" style="margin:8px 0"><b>🪜 Percorso di iscrizione (ultimi 30 giorni)</b><table class="tbl small" style="margin-top:6px"><tr><th>Passo</th><th>Persone</th><th>Dal passo prima</th></tr>${FN.map(([k, l], i) => { const v = fmap[k] || 0, p = i ? fmap[FN[i - 1][0]] : 0; return `<tr><td>${i + 1}. ${l}</td><td>${v}</td><td>${i && i !== 4 && p ? Math.round((100 * v) / p) + '%' : '–'}</td></tr>`; }).join('')}</table><p class="muted small">I primi quattro passi si contano solo come numeri, senza email né IP. Gli iscritti dopo il passo 4 vengono dal database.</p></div>` : '';
  box.innerHTML = `<div class="card"><h3>🔗 Fonti: da dove arrivano gli iscritti</h3>
    <p class="small muted">Ogni persona o iniziativa ha un suo link (e QR). Si contano le aperture e gli iscritti che arrivano da lì. Non si usano cookie né indirizzi IP: le aperture sono solo un numero al giorno. Le email degli iscritti restano sempre solo tue; chi collabora vede solo i totali.</p>
    ${funHtml}<p class="small"><b>Totale:</b> ${tot.c} aperture · ${tot.i} iscritti da link${tot.c ? ' · ' + pct(tot.i, tot.c) + ' di conversione' : ''}</p>
    <div class="card" style="margin:8px 0"><b>＋ Nuovo link</b>
      <div class="row" style="margin-top:6px"><input id="fnome" maxlength="60" placeholder="Nome (es. Anna Viaggi, Liceo Mameli)" style="flex:2"><select id="fkind" style="flex:1">${Object.entries(KINDS).map(([k, v]) => `<option value="${k}">${v}</option>`).join('')}</select></div>
      <div class="row" style="margin-top:6px"><input id="fcode" maxlength="40" placeholder="Codice nel link (si compila da solo)" style="flex:2"><input id="fcost" type="number" min="0" step="0.01" placeholder="Costo € (facoltativo)" style="flex:1"></div>
      <input id="fnote" maxlength="200" placeholder="Nota (facoltativa)" style="margin-top:6px"><button id="fadd" style="margin-top:8px">Crea il link</button><div id="fmsg"></div></div>
    ${list.length ? list.map((r) => `<div class="card" style="margin:8px 0;${r.active ? '' : 'opacity:.6'}" data-code="${esc(r.code)}">
      <b>${esc(r.label)}</b> <span class="small muted">· ${esc(KINDS[r.kind] || r.kind)}${r.active ? '' : ' · SPENTO'}${+r.cost_eur ? ' · costo ' + (+r.cost_eur).toFixed(2) + ' €' : ''}</span>
      <div class="small" style="margin:4px 0;word-break:break-all"><a href="${esc(link(r.code))}" target="_blank" rel="noopener">${esc(link(r.code))}</a></div>
      <div class="small"><b>${+r.clicks}</b> aperture · <b>${+r.iscritti}</b> iscritti (${pct(r.iscritti, r.clicks)}) · <b>${+r.verificati}</b> con email confermata · <b>${+r.attivi14}</b> attivi entro 14 giorni${+r.cost_eur && +r.iscritti ? ' · <b>' + ((+r.cost_eur) / +r.iscritti).toFixed(2) + ' €</b> per iscritto' : ''}</div>
      ${r.note ? `<div class="small muted">${esc(r.note)}</div>` : ''}
      <div class="row" style="margin-top:6px"><button class="ghost" data-copy="${esc(r.code)}">📋 Copia link</button><button class="ghost" data-qr="${esc(r.code)}">▦ QR</button><button class="ghost" data-tg="${esc(r.code)}">${r.active ? 'Spegni' : 'Riaccendi'}</button></div>
      <div class="qrbox" style="display:none;margin-top:8px;text-align:center"></div></div>`).join('') : '<p class="muted small">Ancora nessun link. Creane uno qui sopra.</p>'}</div>`;
  const msg = (t, ok) => { $('#fmsg').innerHTML = `<div class="msg ${ok ? 'info' : 'err'} small">${esc(t)}</div>`; };
  $('#fnome').oninput = () => { if (!$('#fcode').dataset.m) $('#fcode').value = slugOf($('#fnome').value); };
  $('#fcode').oninput = () => { $('#fcode').dataset.m = '1'; };
  $('#fadd').onclick = async () => {
    const label = $('#fnome').value.trim(), code = slugOf($('#fcode').value || label);
    if (!label || code.length < 3) return msg('Scrivi un nome (almeno 3 lettere).');
    if (list.some((r) => r.code === code)) return msg('Questo codice esiste già: cambialo.');
    try { await B.adminRefSave({ code, label, kind: $('#fkind').value, note: $('#fnote').value, cost_eur: $('#fcost').value, active: true }); adminFontiTab(box); } catch (e) { msg('Non riesco a salvare: ' + authErr(e)); }
  };
  box.querySelectorAll('[data-copy]').forEach((b) => { b.onclick = async () => { try { await navigator.clipboard.writeText(link(b.dataset.copy)); b.textContent = 'Copiato ✓'; } catch { b.textContent = 'Copia a mano'; } }; });
  box.querySelectorAll('[data-qr]').forEach((b) => { b.onclick = () => { const q = b.closest('.card').querySelector('.qrbox'); q.style.display = q.style.display === 'none' ? 'block' : 'none'; if (!q.innerHTML) q.innerHTML = qrSvg(link(b.dataset.qr), 200); }; });
  box.querySelectorAll('[data-tg]').forEach((b) => { b.onclick = async () => { const r = list.find((x) => x.code === b.dataset.tg); try { await B.adminRefSave({ ...r, active: !r.active }); adminFontiTab(box); } catch (e) { msg('Non riesco a salvare: ' + authErr(e)); } }; });
}
async function adminCreatorTab(box) {
  let list = []; try { list = await B.adminCreators(); } catch { box.innerHTML = '<div class="msg info small">Creator: esegui il SQL 20261205120000_creator.sql.</div>'; return; }
  const nuove = list.filter((r) => r.status === 'nuova').length;
  let lims = []; try { lims = await B.cityLimits(); } catch { lims = null; }
  const DEF_CAP = 10, ck = (t) => (t || '').trim().toLowerCase();
  const capOf = (city) => { const l = (lims || []).find((x) => x.city_key === ck(city)); return l ? l.max_n : DEF_CAP; };
  const usedIn = (city, skipId) => list.filter((x) => x.id !== skipId && x.status === 'attivo' && ck(x.city) === ck(city)).length;
  const capTxt = (city, skipId) => `${usedIn(city, skipId)} su ${capOf(city)}`;
  const cityBox = () => {
    const names = [...new Set([...(lims || []).map((x) => x.label), ...list.filter((x) => x.status === 'attivo' && x.city).map((x) => x.city.trim())])];
    return `<div class="card" style="margin:8px 0"><b>🏙️ Creator attivi per città</b> <span class="small muted">(è un avviso, decidi tu)</span>
      ${names.length ? '<div class="small" style="margin-top:6px">' + names.map((n) => { const u = usedIn(n), m = capOf(n); return `<div>${u >= m ? '🔴' : '🟢'} <b>${esc(n)}</b>: ${u} su ${m}${(lims || []).some((x) => x.city_key === ck(n)) ? ` <button class="ghost small" data-lim-del="${esc(ck(n))}" type="button">togli limite</button>` : ' <span class="muted">(limite predefinito)</span>'}</div>`; }).join('') + '</div>' : ''}
      <div class="row" style="margin-top:8px"><input id="limcity" maxlength="60" placeholder="Città" style="flex:2"><input id="limn" type="number" min="0" max="1000" placeholder="Limite" style="flex:1"><button class="ghost" id="limset" type="button">Imposta</button></div>
      <p class="small muted" style="margin:6px 0 0">Per le città senza limite vale ${DEF_CAP}. Il limite conta i creator attivi di quella città, non dove mettono i pin.</p><div id="limm"></div></div>`;
  };
  const wa = (ph) => 'https://wa.me/' + ph.replace(/\D/g, '').replace(/^(?!39)(\d{9,10})$/, '39$1');
  const slugOf = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 36) || 'creator';
  box.innerHTML = `<div class="card"><h3>⭐ Creator ${nuove ? `<span class="msg info small" style="display:inline;padding:2px 8px">${nuove} nuove</span>` : ''}</h3>
    <p class="small muted">Arrivano dalla home → <a href="#/creator">Creator · presentati</a>. «Attiva lo spazio» lo rende operativo; «Sospendi» lo toglie senza cancellare nulla.</p>
    ${lims ? cityBox() : ''}
    ${list.length ? list.map((r) => `<div class="card" style="margin:8px 0" data-id="${esc(r.id)}"><b>${esc(r.nickname)}</b> <span class="small muted">· ${esc(r.name)}</span>
      <div class="small muted">${esc(CREATOR_KINDS[r.kind] || '')}${r.city ? ' · ' + esc(r.city) : ''} · ${new Date(r.created_at).toLocaleDateString(LOC)}${r.slug ? ' · /' + esc(r.slug) : ''}</div>
      <p class="small">${esc(r.bio)}</p>
      <div class="row small" style="flex-wrap:wrap;gap:6px"><a class="btn ghost" href="tel:${esc(r.phone)}">📞 ${esc(r.phone)}</a><a class="btn ghost" href="${wa(r.phone)}" target="_blank" rel="noopener">💬 WhatsApp</a>${r.email ? `<a class="btn ghost" href="mailto:${esc(r.email)}">✉️ Email</a>` : ''}
        ${[['sito', r.website], ...Object.entries(r.socials || {})].filter(([, u]) => u).map(([k, u]) => `<a class="btn ghost" href="${esc(u)}" target="_blank" rel="noopener">${esc(k)} ↗</a>`).join('')}</div>
      ${r.city_request ? `<div class="msg info small"><b>📍 Richiesta cambio città</b>: da «${esc(r.city || '—')}» a <b>${esc(r.city_request)}</b> (${new Date(r.city_request_at).toLocaleDateString(LOC)})
        <br>${usedIn(r.city_request, r.id) >= capOf(r.city_request) ? '⚠️ Città piena' : '✓ Ci sono posti'}: ${capTxt(r.city_request, r.id)} creator attivi
        <div class="row" style="margin-top:6px"><button type="button" data-a="cok">✅ Approva</button><button type="button" class="ghost" data-a="cno">✖ Rifiuta</button></div></div>` : ''}
      <div class="small"><b>👥 Follower dichiarati</b>${r.followers_public ? ' <span class="muted">(pubblici sulla pagina)</span>' : ' <span class="muted">(solo per te)</span>'}: ${esc(followersLine(r.followers) || 'non indicati')}${r.followers_at ? ` <span class="muted">· aggiornati il ${new Date(r.followers_at).toLocaleDateString(LOC)}</span>` : ''}${r.status === 'attivo' ? `<br>Su Ubi: <span data-a="ubifw" data-u="${esc(r.user_id)}">…</span>` : ''}</div>
      <label class="inline"><input type="checkbox" data-a="fver" ${r.followers_verified ? 'checked' : ''}> Follower verificati ✓ (dopo aver visto le statistiche)</label>
      <label>Città</label><input data-a="city" maxlength="60" value="${esc(r.city || '')}">
      <label>Foto del creator</label>${r.photo_url ? `<img src="${esc(r.photo_url)}" style="width:56px;height:56px;border-radius:50%;object-fit:cover;display:block" alt="">` : ''}<input type="file" data-a="ph" accept="image/*">
      ${r.status === 'attivo' && r.slug ? `<a class="btn ghost" href="#/creator/${esc(r.slug)}">👁 Pagina pubblica</a> <button class="ghost" data-a="cp" type="button">📋 Copia il link</button>` : ''}
      <label>Stato</label><select data-a="st">${Object.entries(CREATOR_STATUS).map(([k, [e, n]]) => `<option value="${k}" ${r.status === k ? 'selected' : ''}>${e} ${n}</option>`).join('')}</select>
      <label>Note (solo per te)</label><textarea data-a="nt" rows="2">${esc(r.notes || '')}</textarea>
      <div class="row"><button class="ghost" data-a="save">Salva</button><button data-a="on">✅ Attiva lo spazio</button><button class="ghost" data-a="off">⏸️ Sospendi</button></div><div class="rqm"></div></div>`).join('') : '<p class="muted small">Ancora nessuna candidatura.</p>'}</div>`;
  const lb = box.querySelector('#limset');
  if (lb) {
    lb.onclick = async () => { const city = $('#limcity').value.trim(), n = parseInt($('#limn').value, 10); if (city.length < 2 || !(n >= 0)) return msg($('#limm'), 'Scrivi la città e il numero.', 'err'); try { await B.cityLimitSet(city, n); adminCreatorTab(box); } catch (err) { msg($('#limm'), errText(err)); } };
    box.querySelectorAll('[data-lim-del]').forEach((b) => { b.onclick = async () => { try { await B.cityLimitDel(b.dataset.limDel); adminCreatorTab(box); } catch (err) { msg($('#limm'), errText(err)); } }; });
  }
  box.querySelectorAll('[data-id]').forEach((c) => {
    const r = list.find((x) => x.id === c.dataset.id); const out = c.querySelector('.rqm'); const notes = () => c.querySelector('[data-a="nt"]').value.trim() || null;
    const done = (m) => { msg(out, m, 'ok'); setTimeout(() => adminCreatorTab(box), 900); };
    const ufw = c.querySelector('[data-a="ubifw"]'); if (ufw) B.followInfo(r.user_id).then((i) => { ufw.textContent = fmtN(i.followers) + ' follower'; }).catch(() => { ufw.textContent = '—'; });
    const cok = c.querySelector('[data-a="cok"]'), cno = c.querySelector('[data-a="cno"]');
    if (cok) cok.onclick = async () => { try { await B.adminCreatorSet(r.id, { city: r.city_request, city_request: null, city_request_at: null }); done('Città aggiornata ✓'); } catch (err) { msg(out, errText(err)); } };
    if (cno) cno.onclick = async () => { try { await B.adminCreatorSet(r.id, { city_request: null, city_request_at: null }); done('Richiesta rifiutata ✓'); } catch (err) { msg(out, errText(err)); } };
    const cp = c.querySelector('[data-a="cp"]'); if (cp) cp.onclick = () => { navigator.clipboard?.writeText(`${location.origin}${location.pathname}#/creator/${r.slug}`); msg(out, 'Link copiato ✓', 'ok'); };
    c.querySelector('[data-a="save"]').onclick = async () => { try { const patch = { status: c.querySelector('[data-a="st"]').value, notes: notes(), city: c.querySelector('[data-a="city"]').value.trim() || null, followers_verified: c.querySelector('[data-a="fver"]').checked }; const fl = c.querySelector('[data-a="ph"]').files[0]; if (fl) patch.photo_url = await B.uploadAdMedia(await fitImage(fl, 600)); await B.adminCreatorSet(r.id, patch); done('Salvato ✓'); } catch (err) { msg(out, errText(err)); } };
    c.querySelector('[data-a="off"]').onclick = async () => { try { await B.adminCreatorSet(r.id, { status: 'sospeso', notes: notes() }); done('Spazio sospeso ✓'); } catch (err) { msg(out, errText(err)); } };
    c.querySelector('[data-a="on"]').onclick = async () => {
      const cc = c.querySelector('[data-a="city"]').value.trim() || r.city;
      if (cc && r.status !== 'attivo' && usedIn(cc, r.id) >= capOf(cc) && !confirm(`${cc} ha già ${usedIn(cc, r.id)} creator attivi su ${capOf(cc)}. Attivo comunque?`)) return;
      const base = r.slug || slugOf(r.nickname); let lastErr = null;
      for (let i = 0; i < 3; i++) {
        const slug = i ? base.slice(0, 33) + '-' + Math.random().toString(36).slice(2, 5) : base;
        try { await B.adminCreatorSet(r.id, { status: 'attivo', slug, activated_at: r.activated_at || new Date().toISOString(), notes: notes() }); return done(`✓ Spazio attivo: /${slug}`); } catch (err) { lastErr = err; }
      }
      msg(out, errText(lastErr));
    };
  });
}

// ---------- Amministrazione: artisti
async function adminArtTab(box, sport = false) {
  let list = [];
  try { list = (await B.adminArtists()).filter((a) => isTr(a) === sport); } catch (err) { box.innerHTML = `<div class="msg err">${esc(errText(err))}<br>Hai lanciato il codice SQL di Ubi Arte (20261122100000_arte.sql)?</div>`; return; }
  box.innerHTML = `<div class="card"><p class="small">${sport ? '🏋️ <b>Ubi Sport</b>: pagina del trainer, percorsi con stazioni (esercizi in video), le prime 5 stazioni gratuite e poi l\'avviso verso il suo shop. <b>Spunta «Visibile al pubblico» solo dopo il consenso del trainer.</b> Dopo averlo creato, collega il suo account Ubi con l\'email e metti il link del suo shop.' : '🎨 <b>Ubi Arte</b>: pagina dell\'artista, mostre a cielo aperto con 20 postazioni, anteprima per l\'artista, pannello con i numeri. <b>Spunta «Visibile al pubblico» solo dopo il consenso scritto dell\'artista.</b>'}</p>
      <button class="full" id="anew">＋ ${sport ? 'Nuovo trainer' : 'Nuovo artista'}</button></div><div id="aform"></div><div id="areq"></div>
    ${list.map((a) => `<div class="card"><div class="row" style="align-items:center">${artAvatar(a)}<div style="flex:1"><b>${esc(a.name)}</b> <span class="small ${a.active ? 'ok' : 'muted'}">${a.active ? '🟢 pubblico' : '🔒 privato'}</span><div class="small muted">${esc(a.slug)}${a.user_id ? ' · 👤 account collegato' : ''}</div></div></div>
      <div class="admtabs" style="margin-top:8px"><button class="ghost" data-edit="${esc(a.id)}">✏️ Modifica</button><a class="btn ghost" href="#/artista/${esc(a.slug)}">👁 Pagina</a><a class="btn ghost" href="#/arte-pannello/${esc(a.slug)}">📊 Pannello</a><a class="btn ghost" href="#/mostra-nuova/${esc(a.slug)}">＋ ${isTr(a) ? 'Percorso' : 'Mostra'}</a></div></div>`).join('')}`;
  const form = (a = {}) => {
    const s = a.socials || {}; const w = a.works || [];
    $('#aform').innerHTML = `<div class="card"><h3>${a.id ? 'Modifica' : (sport ? 'Nuovo trainer' : 'Nuovo artista')}</h3>
      <label>Nome</label><input id="an" value="${esc(a.name || '')}" maxlength="80">
      <label>Indirizzo della pagina</label><input id="as" value="${esc(a.slug || '')}" placeholder="vanni-rocca" maxlength="40">
      <label>Tipo</label><select id="ak">${Object.entries(ART_KINDS).filter(([k]) => (k === 'trainer') === sport).map(([k, n]) => `<option value="${k}" ${a.kind === k ? 'selected' : ''}>${n}</option>`).join('')}</select>
      <label>Frase breve</label><input id="at" value="${esc(a.tagline || '')}" maxlength="140" placeholder="Es. La Sardegna nei volti e nei costumi">
      <label>Biografia</label><textarea id="ab" rows="5" maxlength="3000">${esc(a.bio || '')}</textarea>
      <label>Foto dell'artista</label>${a.photo_url ? `<img src="${esc(a.photo_url)}" class="artav lg" alt="">` : ''}<input type="file" id="ap" accept="image/*">
      <label>Tre opere in vetrina (foto e titolo)</label>${[0, 1, 2].map((i) => `<div class="row" style="align-items:center">${w[i]?.url ? `<img src="${esc(w[i].url)}" style="width:44px;height:44px;object-fit:cover;border-radius:6px" alt="">` : ''}<input type="file" id="aw${i}" accept="image/*" style="flex:1"><input id="awt${i}" value="${esc(w[i]?.title || '')}" placeholder="Titolo" style="flex:1"></div>`).join('')}
      ${ART_SOCIALS.map(([k, n, e]) => `<label>${e} ${n}</label><input id="aso_${k}" value="${esc(s[k] || '')}" placeholder="https://…">`).join('')}
      <label>🛒 Shop online (link)</label><input id="ash" value="${esc(a.shop_url || '')}" placeholder="https://…">
      <label>👤 Email dell'account Ubi dell'artista <span class="muted small">(per anteprima e pannello)</span></label><input id="ae" type="email" placeholder="artista@esempio.it">
      <label class="inline"><input type="checkbox" id="aa" ${a.active ? 'checked' : ''}> Visibile al pubblico (solo dopo il consenso scritto dell'artista)</label>
      <div id="afm"></div><button class="full accent" id="asave">Salva</button><button class="full ghost" id="acanc">Annulla</button></div>`;
    $('#aform').scrollIntoView({ behavior: 'smooth', block: 'start' }); setTimeout(() => $('#an')?.focus({ preventScroll: true }), 400);
    $('#acanc').onclick = () => { $('#aform').innerHTML = ''; };
    $('#an').oninput = () => { if (!a.id) $('#as').value = $('#an').value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40); };
    $('#asave').onclick = async () => {
      const b = $('#asave'); b.disabled = true; b.textContent = 'Salvo…';
      try {
        const socials = {}; ART_SOCIALS.forEach(([k]) => { const v = $(`#aso_${k}`).value.trim(); if (v) socials[k] = v; });
        const up = async (id) => { const fl = $(id).files[0]; return fl ? B.uploadAdMedia(await fitImage(fl, 1400)) : null; };
        const works = []; for (let i = 0; i < 3; i++) { const url = (await up(`#aw${i}`)) || w[i]?.url; if (url) works.push({ url, title: $(`#awt${i}`).value.trim() }); }
        const shop = $('#ash').value.trim();
        if (shop && !/^https:\/\//.test(shop)) throw new Error('Il link dello shop deve iniziare con https://');
        const id = await B.adminArtistSave({ id: a.id, name: $('#an').value.trim(), slug: $('#as').value.trim(), kind: $('#ak').value, tagline: $('#at').value.trim() || null, bio: $('#ab').value.trim() || null,
          photo_url: (await up('#ap')) || a.photo_url || null, works, socials, shop_url: shop || null, active: $('#aa').checked });
        const em = $('#ae').value.trim(); if (em && !(await B.adminArtistSetUser(id, em))) throw new Error('Nessun account Ubi con questa email: l\'artista deve prima iscriversi.');
        adminArtTab(box, sport);
      } catch (err) { msg($('#afm'), errText(err)); b.disabled = false; b.textContent = 'Salva'; }
    };
  };
  $('#anew').onclick = () => form();
  adminArtRequestsBox($('#areq'), () => adminArtTab(box, sport), sport);
  box.querySelectorAll('[data-edit]').forEach((x) => { x.onclick = () => form(list.find((a) => a.id === x.dataset.edit)); });
}

// ======================= LETTORE VIDEO =======================
// I video si aprono dentro Ubi (non come file «nudo» del telefono): a fine video compare il pulsante
// galleggiante «Torna indietro», che riporta alla pagina di partenza. Anche il tasto indietro del telefono lo chiude.
function closeVideo(fromBack) {
  const o = document.getElementById('vplayer'); if (!o) return;
  try { o.querySelector('video').pause(); } catch { /* niente */ }
  o.remove(); document.body.classList.remove('vp-on');
  if (!fromBack && history.state && history.state.ubiVideo) history.back();
}
function openVideo(src) {
  closeVideo(true);
  const o = document.createElement('div'); o.id = 'vplayer';
  o.innerHTML = `<video src="${esc(src)}" controls playsinline preload="auto"></video>
    <button type="button" class="vp-back" aria-label="${T2('Torna indietro', 'Go back')}">← ${T2('Torna indietro', 'Go back')}</button>`;
  document.body.appendChild(o); document.body.classList.add('vp-on');
  history.pushState({ ubiVideo: 1 }, '');
  const v = o.querySelector('video'), b = o.querySelector('.vp-back');
  v.addEventListener('ended', () => b.classList.add('show'));
  v.addEventListener('play', () => b.classList.remove('show'));
  b.onclick = () => closeVideo(false);
  v.play().catch(() => { /* se il telefono blocca l'avvio, basta toccare play */ });
}
window.addEventListener('popstate', () => { if (document.getElementById('vplayer')) closeVideo(true); });
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && document.getElementById('vplayer')) closeVideo(false); });
document.addEventListener('click', (e) => {
  const a = e.target.closest && e.target.closest('a[href]'); if (!a || a.hasAttribute('download')) return;
  const h = a.getAttribute('href');
  if (!/^(https?:\/\/(www\.)?ubipin\.it\/)?video\/[^?#]+\.mp4$/i.test(h)) return;
  e.preventDefault(); openVideo(h.replace(/^https?:\/\/(www\.)?ubipin\.it\//i, ''));
});

// ======================= AGGIORNAMENTI =======================
// Il telefono (o il browser di WhatsApp) può tenere in memoria la versione vecchia: all'avvio e quando si torna
// sull'app controlliamo index.html senza cache; se il numero di app.js è cambiato, compare la barra «Aggiorna».
const myBuild = (document.querySelector('script[src*="app.js"]')?.getAttribute('src').match(/v=(\d+)/) || [])[1] || '';
let updShown = false;
async function checkUpdate() {
  if (!myBuild || updShown || !navigator.onLine) return;
  try {
    const html = await (await fetch(`index.html?nocache=${Date.now()}`, { cache: 'no-store' })).text();
    const v = (html.match(/app\.js\?v=(\d+)/) || [])[1];
    if (!v || v === myBuild) return;
    updShown = true;
    const bar = document.createElement('div'); bar.className = 'updbar';
    bar.innerHTML = `<span>✨ ${T2('È uscita una nuova versione di Ubi', 'A new version of Ubi is out')}</span><button type="button">${T2('Aggiorna', 'Update')}</button>`;
    bar.querySelector('button').onclick = () => { location.replace(`${location.pathname}?v=${v}${location.hash}`); };
    document.body.appendChild(bar);
  } catch { /* offline o rete lenta: riproviamo dopo */ }
}
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkUpdate(); });
setInterval(checkUpdate, 10 * 60 * 1000);
// dopo un aggiornamento togliamo ?v=… dall'indirizzo
if (/[?&]v=\d+/.test(location.search)) history.replaceState(null, '', location.pathname + location.hash);

// ======================= GRUPPI =======================
// Comunità con nome, tag, pagina manifesto, iscritti, ban, icona dedicata e pin pubblici o riservati.
const GROUP_CATS = [['sociale', '🤝', 'Scopo sociale'], ['ludico', '🎲', 'Ludico'], ['tecnico', '🔧', 'Tecnico'], ['culturale', '📚', 'Culturale'],
  ['sport', '⚽', 'Sport'], ['natura', '🌿', 'Natura e outdoor'], ['cucina', '🍳', 'Cucina'], ['altro', '✨', 'Altro']];
const GROUP_ICONS = [['g1', '🌳', '#2e7d32', 'Albero'], ['g2', '🤝', '#1565c0', 'Mani'], ['g3', '🎲', '#6a1b9a', 'Dado'], ['g4', '🔧', '#455a64', 'Chiave'], ['g5', '📚', '#bf360c', 'Libri']];
const GROUP_CACHE = new Map();   // slug del pin -> gruppo (null = nessuno)
const groupCat = (k) => GROUP_CATS.find((c) => c[0] === k) || GROUP_CATS[GROUP_CATS.length - 1];
const groupBadge = (g, extra = '') => {
  if (g.logo_url) return `<span class="tico tlogo ${extra}" style="background:#fff" title="${esc(g.name)}"><img src="${esc(g.logo_url)}" alt=""></span>`;
  const i = GROUP_ICONS.find((x) => x[0] === g.icon) || GROUP_ICONS[0];
  return iconBadge(i[1], i[2], g.name || i[3], extra);
};
const groupInviteUrl = (g) => `${location.origin}${location.pathname}#/gruppo/${g.tag}/${g.invite_code}`;

// quadrato centrato 160 px: il logo diventa l'icona rotonda del pin
function logoSquare(file, size = 160) {
  return new Promise((res, rej) => {
    const img = new Image(); const url = URL.createObjectURL(file);
    img.onload = () => {
      const s = Math.min(img.width, img.height);
      const c = document.createElement('canvas'); c.width = c.height = size;
      const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, size, size);
      x.drawImage(img, (img.width - s) / 2, (img.height - s) / 2, s, s, 0, 0, size, size); URL.revokeObjectURL(url);
      c.toBlob((b) => (b ? res(b) : rej(new Error('Immagine non leggibile'))), 'image/jpeg', 0.88);
    };
    img.onerror = () => rej(new Error('Immagine non leggibile: prova con una foto JPG o PNG.'));
    img.src = url;
  });
}

function groupRow(g) {
  const cat = groupCat(g.category);
  const st = g.my_status === 'active' ? `<span class="ugtag ok">✔ ${g.my_role === 'owner' ? 'Tuo' : 'Iscritto'}</span>` : g.my_status === 'pending' ? '<span class="ugtag">⏳ In attesa</span>' : '';
  return `<a class="card ugcard" href="#/gruppo/${esc(g.tag)}">${groupBadge(g, 'lg')}
    <div class="ugmain"><div class="t">${esc(g.name)}${g.verified ? ' <span title="Gruppo verificato" style="color:#1d7bd6">✔</span>' : ''}</div>
      <div class="meta">@${esc(g.tag)} · ${cat[1]} ${esc(cat[2])}${g.city ? ' · ' + esc(g.city) : ''}</div>
      ${g.bio ? `<div class="meta small ellipsis">${esc(g.bio)}</div>` : ''}
      <div class="meta small">${g.privacy === 'private' ? '🔒 Privato' : '🌍 Pubblico'}${g.members != null ? ` · 👥 ${g.members}` : ''}${g.pending ? ` · <b>${g.pending} richieste</b>` : ''} ${st}</div></div></a>`;
}

async function viewGroups() {
  const st = { q: '', cat: '' };
  app.innerHTML = `<h1>👥 Gruppi</h1>
    <p class="muted">Associazioni, squadre e amici con i loro pin: pubblici per tutti, oppure riservati agli iscritti.</p>
    <a class="btn accent full" href="#/gruppo-nuovo">＋ Crea un gruppo</a>
    <div id="mine"></div>
    <h2 style="margin-top:18px">Scopri i gruppi</h2>
    <input id="gq" type="search" maxlength="60" placeholder="Cerca per nome, tag o città…" enterkeyhint="search">
    <div class="chips" id="gcats"><button type="button" class="chip on" data-c="">Tutti</button>${GROUP_CATS.map((c) => `<button type="button" class="chip" data-c="${c[0]}">${c[1]} ${c[2]}</button>`).join('')}</div>
    <div id="glist"><p class="muted center">Carico i gruppi…</p></div>
    <a class="btn ghost full" href="#/" style="margin-top:12px">← Torna alla mappa</a>`;
  const mine = await B.myGroups();
  $('#mine').innerHTML = mine.length ? `<h2 style="margin-top:18px">I miei gruppi</h2>${mine.map((g) => groupRow({ ...g, my_status: g.my_status, my_role: g.my_role })).join('')}` : '';
  const draw = async () => {
    let list = [];
    try { list = await B.groupsList(st.q, st.cat); } catch (e) { $('#glist').innerHTML = `<div class="msg err">${errText(e)}</div>`; return; }
    $('#glist').innerHTML = list.length ? list.map(groupRow).join('') : '<p class="muted center">Nessun gruppo trovato. Creane uno tu!</p>';
  };
  let tm = null;
  $('#gq').oninput = () => { clearTimeout(tm); tm = setTimeout(() => { st.q = $('#gq').value.trim(); draw(); }, 300); };
  $('#gcats').onclick = (e) => { const b = e.target.closest('button'); if (!b) return; st.cat = b.dataset.c; [...$('#gcats').children].forEach((x) => x.classList.toggle('on', x === b)); draw(); };
  draw();
}

async function viewGroup(tag, code, user) {
  const g = await B.groupPage(tag);
  if (!g) { app.innerHTML = '<div class="card center"><h2>Gruppo non disponibile</h2><p class="muted">Il gruppo non esiste più o è stato sospeso.</p><a class="btn" href="#/gruppi">Tutti i gruppi</a></div>'; return; }
  const cat = groupCat(g.category);
  const isAdmin = await B.isAdmin();
  const active = g.my_status === 'active', mgr = active && (g.my_role === 'owner' || g.my_role === 'mod');
  const c = g.contacts || {};
  const web = /^https:\/\//i.test(c.web || '') ? c.web : '';
  const contacts = [c.email && EMAIL_RE.test(c.email) ? `✉️ <a href="mailto:${esc(c.email)}">${esc(c.email)}</a>` : '', web ? `🌐 <a href="${esc(web)}" target="_blank" rel="noopener noreferrer">${esc(web.replace(/^https:\/\//, ''))}</a>` : '', c.social ? `📱 ${esc(c.social)}` : ''].filter(Boolean);
  const sec = (title, txt) => (txt ? `<div class="card"><h2>${title}</h2><p style="white-space:pre-wrap">${esc(txt)}</p></div>` : '');
  let action = '';
  if (g.my_status === 'banned') action = '<div class="msg err">Sei stato escluso da questo gruppo.</div>';
  else if (g.my_status === 'pending') action = '<div class="msg info">⏳ Richiesta inviata: il gestore deve approvarla.</div><button class="ghost full" id="gleave" type="button">Annulla la richiesta</button>';
  else if (!g.my_status) action = `<button class="accent full" id="gjoin" type="button">${g.privacy === 'public' || code ? '✅ Entra nel gruppo' : '🔑 Chiedi di entrare'}</button>`;
  else action = `<a class="btn accent full" href="#/new" id="gnew">＋ Lascia un pin nel gruppo</a>${g.my_role === 'owner' ? '' : '<button class="ghost full" id="gleave" type="button" style="margin-top:8px">Esci dal gruppo</button>'}`;
  app.innerHTML = `
    <a href="#/gruppi" class="small">← Gruppi</a>
    <div class="ughead">${groupBadge(g, 'xl')}<div><h1 style="margin:0">${esc(g.name)}${g.verified ? ' <span title="Gruppo verificato" style="color:#1d7bd6">✔</span>' : ''}</h1>
      <div class="meta">@${esc(g.tag)} · ${cat[1]} ${esc(cat[2])}${g.city ? ' · ' + esc(g.city) : ''}</div>
      <div class="meta small">${g.privacy === 'private' ? '🔒 Gruppo privato: si entra su richiesta o con invito' : '🌍 Gruppo pubblico: chiunque può entrare'} · 👥 ${g.members}</div></div></div>
    ${g.suspended ? '<div class="msg err">Gruppo sospeso (lo vedi perché sei amministratore).</div>' : ''}
    <div id="gmsg"></div>${action}
    ${sec('🎯 Obiettivo', g.goal)}${sec('👋 Chi siamo', g.bio)}
    ${contacts.length ? `<div class="card"><h2>📇 Contatti</h2>${contacts.map((x) => `<p style="margin:4px 0">${x}</p>`).join('')}</div>` : ''}
    ${sec('📜 Regole del gruppo', g.rules)}
    <div class="card"><h2>📍 Pin del gruppo</h2><div id="gpins"><p class="muted">Carico i pin…</p></div></div>
    <div id="gmgr"></div>
    <p class="center small"><a href="#" id="grep">🚩 Segnala questo gruppo</a></p>
    <div id="gadm"></div>`;
  const out = $('#gmsg');
  const reload = () => viewGroup(tag, code, user);
  if ($('#gnew')) $('#gnew').onclick = () => { store.set('ubi_new_group', g.id); };
  if ($('#gjoin')) $('#gjoin').onclick = async () => {
    $('#gjoin').disabled = true;
    try { await B.groupJoin(tag, code); reload(); } catch (e) { msg(out, errText(e)); $('#gjoin').disabled = false; }
  };
  if ($('#gleave')) $('#gleave').onclick = async () => {
    if (!$('#gleave').dataset.sure) { $('#gleave').dataset.sure = '1'; $('#gleave').textContent = 'Tocca ancora per confermare'; return; }
    try { await B.groupLeave(g.id); reload(); } catch (e) { msg(out, errText(e)); }
  };
  $('#grep').onclick = async (e) => {
    e.preventDefault();
    const why = prompt('Perché segnali questo gruppo? (contenuti scorretti, falso gruppo…)'); if (!why) return;
    try { await B.groupReport(g.id, why); msg(out, 'Grazie, abbiamo ricevuto la segnalazione.', 'ok'); } catch (err) { msg(out, errText(err)); }
  };
  B.groupPins(g.id).then((pins) => {
    $('#gpins').innerHTML = pins.length ? pins.map((p) => `<a class="row gpin" href="#/c/${esc(p.share_slug)}" style="text-decoration:none;color:inherit;gap:8px;padding:6px 0"><span style="flex:0 0 auto">${p.group_only ? '🔒' : '📍'}</span><span style="flex:1;min-width:0">${esc(p.title)}</span><span class="muted small" style="flex:0 0 auto">${p.unlocked ? '✔ aperto' : ''}</span></a>`).join('')
      : `<p class="muted">${active || g.privacy === 'public' ? 'Ancora nessun pin.' : 'Entra nel gruppo per vedere i pin riservati.'}</p>`;
  }).catch(() => { $('#gpins').innerHTML = ''; });
  if (isAdmin) {
    $('#gadm').innerHTML = `<div class="card"><h2>🛡️ Amministratore</h2><div class="row"><button class="ghost" id="gver" type="button">${g.verified ? 'Togli verifica' : '✔ Verifica gruppo'}</button><button class="ghost" id="gsus" type="button">${g.suspended ? 'Riattiva' : '⛔ Sospendi'}</button></div></div>`;
    $('#gver').onclick = async () => { try { await B.adminGroupSet(g.id, !g.verified, g.suspended); reload(); } catch (e) { msg(out, errText(e)); } };
    $('#gsus').onclick = async () => { try { await B.adminGroupSet(g.id, g.verified, !g.suspended); reload(); } catch (e) { msg(out, errText(e)); } };
  }
  if (mgr) drawGroupManage(g, $('#gmgr'), reload);
}

async function drawGroupManage(g, box, reload) {
  const owner = g.my_role === 'owner';
  const list = await B.groupMembers(g.id);
  const sec = (title, rows, btns) => (rows.length ? `<h3 style="margin:10px 0 4px">${title} (${rows.length})</h3>${rows.map((m) => `<div class="row" style="align-items:center;padding:4px 0"><span style="flex:1;min-width:0">${esc(m.name)}${m.role === 'owner' ? ' 👑' : m.role === 'mod' ? ' 🛡️' : ''}</span>${btns(m)}</div>`).join('')}` : '');
  const b = (u, a, label) => `<button type="button" class="ghost small" style="flex:0 0 auto" data-u="${u}" data-a="${a}">${label}</button>`;
  box.innerHTML = `<div class="card"><h2>⚙️ Gestione del gruppo</h2>
    ${sec('⏳ Richieste', list.filter((m) => m.status === 'pending'), (m) => b(m.user_id, 'approve', '✅ Accetta') + b(m.user_id, 'reject', '✖ Rifiuta'))}
    ${sec('👥 Iscritti', list.filter((m) => m.status === 'active'), (m) => (m.role === 'owner' || (m.role === 'mod' && !owner) ? '' : (owner ? b(m.user_id, m.role === 'mod' ? 'demote' : 'promote', m.role === 'mod' ? 'Togli mod' : '🛡️ Mod') : '') + b(m.user_id, 'remove', 'Rimuovi') + b(m.user_id, 'ban', '🚫 Banna')))}
    ${sec('🚫 Esclusi', list.filter((m) => m.status === 'banned'), (m) => b(m.user_id, 'unban', 'Riammetti'))}
    <h3 style="margin:14px 0 4px">🔗 Invito</h3>
    <p class="muted small">Chi apre questo link entra subito, anche nei gruppi privati. Stampalo come QR sui volantini.</p>
    <input id="ginv" readonly value="${esc(groupInviteUrl(g))}"><div class="row" style="margin-top:6px"><button type="button" class="ghost" id="gcopy">📋 Copia</button><button type="button" class="ghost" id="gnewcode">🔄 Nuovo codice</button></div>
    <div class="row" style="margin-top:14px"><a class="btn ghost" href="#/gruppo-modifica/${esc(g.tag)}">✏️ Modifica pagina</a>${owner ? '<button type="button" class="ghost" id="gdel">🗑 Elimina gruppo</button>' : ''}</div><div id="gmm"></div></div>`;
  const out = $('#gmm');
  box.onclick = async (e) => {
    const x = e.target.closest('button[data-a]'); if (!x) return;
    if (x.dataset.a === 'ban' && !x.dataset.sure) { x.dataset.sure = '1'; x.textContent = 'Conferma ban'; return; }
    try { await B.groupMemberSet(g.id, x.dataset.u, x.dataset.a); reload(); } catch (err) { msg(out, errText(err)); }
  };
  $('#gcopy').onclick = async () => { try { await navigator.clipboard.writeText($('#ginv').value); msg(out, 'Link copiato.', 'ok'); } catch { $('#ginv').select(); msg(out, 'Tieni premuto sul link per copiarlo.', 'info'); } };
  $('#gnewcode').onclick = async () => { try { await B.groupRegenInvite(g.id); reload(); } catch (err) { msg(out, errText(err)); } };
  if ($('#gdel')) $('#gdel').onclick = async () => {
    if (!$('#gdel').dataset.sure) { $('#gdel').dataset.sure = '1'; $('#gdel').textContent = 'Tocca ancora: i pin tornano privati'; return; }
    try { await B.groupDelete(g.id); location.hash = '#/gruppi'; } catch (err) { msg(out, errText(err)); }
  };
}

async function viewGroupForm(tag) {
  const old = tag ? await B.groupPage(tag) : null;
  if (tag && (!old || old.my_role !== 'owner') && !(await B.isAdmin())) { app.innerHTML = '<div class="card center"><h2>Solo il proprietario può modificare il gruppo</h2><a class="btn" href="#/gruppi">Gruppi</a></div>'; return; }
  const g = old || { privacy: 'public', category: 'altro', icon: 'g1', contacts: {} };
  const st = { privacy: g.privacy, icon: g.icon, logo_url: g.logo_url || null, logoBlob: null, logoGone: false };
  const c = g.contacts || {};
  app.innerHTML = `<h1>${old ? '✏️ Modifica il gruppo' : '👥 Nuovo gruppo'}</h1>
    <div class="card">
      <label for="gname">Nome del gruppo</label><input id="gname" maxlength="60" value="${esc(g.name || '')}" placeholder="Es. Cucina Trieste">
      <label for="gtag">Tag</label><input id="gtag" maxlength="30" value="${esc(g.tag || '')}" placeholder="cucina-trieste" autocapitalize="none" autocorrect="off" ${old ? 'readonly' : ''}>
      <p class="muted small">${old ? 'Il tag non si cambia.' : 'È il nome breve del gruppo (3-30 caratteri: lettere, numeri, trattini). Non si può cambiare dopo.'}</p>
      <label for="gcat">Categoria</label><select id="gcat">${GROUP_CATS.map((x) => `<option value="${x[0]}" ${g.category === x[0] ? 'selected' : ''}>${x[1]} ${x[2]}</option>`).join('')}</select>
      <label>Chi può entrare</label>
      <div class="seg" id="gpriv"><button type="button" data-p="public" class="${g.privacy === 'public' ? 'on' : ''}">🌍 Pubblico</button><button type="button" data-p="private" class="${g.privacy === 'private' ? 'on' : ''}">🔒 Privato</button></div>
      <p class="muted small" id="gprivn"></p></div>
    <div class="card"><h2>Icona dei pin</h2>
      <p class="muted small">I pin del gruppo compaiono sulla mappa con questa icona. Carica il tuo logo (diventa rotondo) oppure scegli una delle 5 icone.</p>
      <div class="chips" id="gico">${GROUP_ICONS.map((i) => `<button type="button" class="chip" data-i="${i[0]}" style="font-size:22px" aria-label="${i[3]}">${i[1]}</button>`).join('')}</div>
      <div class="row" style="align-items:center;gap:12px"><div id="glogoprev" style="flex:0 0 auto"></div><label class="btn ghost" style="margin:0">📷 Carica il logo<input id="glogo" type="file" accept="image/*" hidden></label><button type="button" class="ghost" id="glogox" hidden>Togli logo</button></div></div>
    <div class="card"><h2>Pagina manifesto</h2>
      <label for="gcity">Città o zona <span class="muted small">(facoltativo)</span></label><input id="gcity" maxlength="60" value="${esc(g.city || '')}">
      <label for="ggoal">Obiettivo: che contenuti pubblicate e perché</label><textarea id="ggoal" maxlength="300" rows="3" placeholder="Es. Raccogliamo i posti dove si mangia bene e le ricette della tradizione">${esc(g.goal || '')}</textarea>
      <label for="gbio">Chi siamo</label><textarea id="gbio" maxlength="600" rows="4">${esc(g.bio || '')}</textarea>
      <label for="grules">Regole del gruppo <span class="muted small">(facoltativo)</span></label><textarea id="grules" maxlength="500" rows="3">${esc(g.rules || '')}</textarea>
      <h3 style="margin:12px 0 2px">Contatti pubblici <span class="muted small">(facoltativi)</span></h3>
      <p class="muted small">Li vede chiunque apra la pagina: non mettere numeri di telefono personali.</p>
      <label for="gmail">Email</label><input id="gmail" type="email" maxlength="80" value="${esc(c.email || '')}">
      <label for="gweb">Sito web</label><input id="gweb" maxlength="120" value="${esc(c.web || '')}" placeholder="https://…">
      <label for="gsoc">Social</label><input id="gsoc" maxlength="100" value="${esc(c.social || '')}" placeholder="Es. instagram @cucinats"></div>
    <div id="gfm"></div><button class="accent full" id="gsave" type="button">${old ? 'Salva le modifiche' : 'Crea il gruppo'}</button>
    <a class="btn ghost full" href="${old ? `#/gruppo/${esc(g.tag)}` : '#/gruppi'}" style="margin-top:8px">Annulla</a>`;
  const drawIco = () => {
    [...$('#gico').children].forEach((b) => b.classList.toggle('on', !st.logo_url && !st.logoBlob && b.dataset.i === st.icon));
    const url = st.logoBlob ? URL.createObjectURL(st.logoBlob) : (st.logoGone ? '' : st.logo_url);
    const i = GROUP_ICONS.find((x) => x[0] === st.icon) || GROUP_ICONS[0];
    $('#glogoprev').innerHTML = groupBadge({ logo_url: url, icon: st.icon, name: $('#gname').value || 'Gruppo' }, 'xl');
    $('#glogox').hidden = !url;
  };
  const drawPriv = () => {
    [...$('#gpriv').children].forEach((b) => b.classList.toggle('on', b.dataset.p === st.privacy));
    $('#gprivn').textContent = st.privacy === 'public' ? 'Chiunque può entrare con un tocco.' : 'La pagina manifesto è visibile a tutti, ma si entra solo su richiesta (che approvi tu) o con il link di invito.';
  };
  $('#gpriv').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.privacy = b.dataset.p; drawPriv(); } };
  $('#gico').onclick = (e) => { const b = e.target.closest('button'); if (b) { st.icon = b.dataset.i; st.logoBlob = null; st.logoGone = true; drawIco(); } };
  $('#glogo').onchange = async () => { const f = $('#glogo').files[0]; if (!f) return; try { st.logoBlob = await logoSquare(f); st.logoGone = false; drawIco(); } catch (e) { msg($('#gfm'), errText(e)); } };
  $('#glogox').onclick = () => { st.logoBlob = null; st.logoGone = true; drawIco(); };
  $('#gname').oninput = drawIco;
  $('#gtag').oninput = () => { $('#gtag').value = $('#gtag').value.toLowerCase().replace(/[^a-z0-9-]/g, ''); };
  if (!old) $('#gname').addEventListener('input', () => { if (!$('#gtag').dataset.touched) $('#gtag').value = $('#gname').value.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 30); });
  $('#gtag').addEventListener('input', () => { $('#gtag').dataset.touched = '1'; });
  drawIco(); drawPriv();
  $('#gsave').onclick = async () => {
    const err = (t) => msg($('#gfm'), t);
    const name = $('#gname').value.trim(), gtag = $('#gtag').value.trim();
    if (name.length < 3) return err('Scrivi il nome del gruppo (almeno 3 lettere).');
    if (!/^[a-z0-9][a-z0-9-]{2,29}$/.test(gtag)) return err('Il tag deve avere da 3 a 30 caratteri: lettere, numeri e trattini.');
    const mail = $('#gmail').value.trim(); if (mail && !EMAIL_RE.test(mail)) return err('L\'email di contatto non è valida.');
    let web = $('#gweb').value.trim(); if (web && !/^https?:\/\//i.test(web)) web = 'https://' + web;
    if (web && !/^https:\/\/[^\s]+\.[^\s]+$/i.test(web.replace(/^http:/i, 'https:'))) return err('Il sito web non è valido.');
    web = web.replace(/^http:/i, 'https:');
    $('#gsave').disabled = true; $('#gsave').textContent = 'Salvo…';
    try {
      let logo_url = st.logoGone ? null : st.logo_url;
      if (st.logoBlob) logo_url = await B.uploadGroupLogo(st.logoBlob);
      const p = { name, tag: gtag, category: $('#gcat').value, privacy: st.privacy, icon: st.icon, logo_url: logo_url || '', city: $('#gcity').value.trim(), goal: $('#ggoal').value.trim(), bio: $('#gbio').value.trim(), rules: $('#grules').value.trim(),
        contacts: { ...(mail ? { email: mail } : {}), ...(web ? { web } : {}), ...($('#gsoc').value.trim() ? { social: $('#gsoc').value.trim() } : {}) } };
      if (old) await B.groupUpdate(old.id, p); else await B.groupCreate(p);
      GROUP_CACHE.clear();
      location.hash = `#/gruppo/${gtag}`;
    } catch (e) { err(errText(e)); $('#gsave').disabled = false; $('#gsave').textContent = old ? 'Salva le modifiche' : 'Crea il gruppo'; }
  };
}

// Scheda «Pubblica in un gruppo» del modulo nuovo pin
async function initGroupCard(s, ed) {
  const sel = $('#grp'); if (!sel) return;
  let gs = []; try { gs = (await B.myGroups()).filter((g) => g.my_status === 'active'); } catch { /* niente gruppi */ }
  const pre = store.get('ubi_new_group'); store.set('ubi_new_group', null);
  if (!gs.length) return;
  sel.innerHTML = '<option value="">— Nessun gruppo: pin personale —</option>' + gs.map((g) => `<option value="${g.id}">${esc(g.name)}</option>`).join('');
  $('#grpcard').hidden = false;
  if (ed && ed.group_id) { sel.value = ed.group_id; $('#grponly').checked = !!ed.group_only; $('#grpfar').checked = !!ed.open_anywhere; }
  else if (pre && gs.some((g) => g.id === pre)) sel.value = pre;
  const sync = () => { const on = !!sel.value; $('#grpopts').hidden = !on; if ($('#viscard')) $('#viscard').hidden = on; };
  sel.onchange = sync; sync();
}

// ---------- Gruppi in modalità demo: le stesse regole del database, salvate sul telefono ----------
function demoGroups(getDb, save) {
  const D = () => { const db = getDb(); db.ug = db.ug || []; db.ugm = db.ugm || []; db.ugr = db.ugr || []; return db; };
  const uid = () => getDb().user?.id;
  const mem = (gid, u) => D().ugm.find((m) => m.g === gid && m.u === u);
  const isMgr = (gid, u) => { const m = mem(gid, u); return !!m && m.status === 'active' && (m.role === 'owner' || m.role === 'mod'); };
  const members = (gid) => D().ugm.filter((m) => m.g === gid && m.status === 'active').length;
  const detach = (gid, u) => D().contents.forEach((c) => { if (c.group_id === gid && (!u || c.owner_id === u)) { c.group_id = null; c.group_only = false; c.visibility = 'hidden'; if (!c.unlock_at) c.open_anywhere = false; } });
  const row = (g) => { const me = mem(g.id, uid()); return { id: g.id, tag: g.tag, name: g.name, category: g.category, privacy: g.privacy, icon: g.icon, logo_url: g.logo_url || null, city: g.city || null, bio: (g.bio || '').slice(0, 140) || null, verified: !!g.verified, members: members(g.id), my_status: me?.status || null, my_role: me?.role || null }; };
  const RESERVED = /^(admin|ubi|ufficiale|comune|polizia|carabinieri|soccorso|protezione|vigili|regione|governo|ministero|112|sos)/;
  return {
    async groupCreate(p) {
      const db = D(); const t = String(p.tag || '').toLowerCase().trim();
      if (!/^[a-z0-9][a-z0-9-]{2,29}$/.test(t)) throw new Error('Il tag deve avere da 3 a 30 caratteri: lettere, numeri e trattini');
      if (RESERVED.test(t) && !db.admin) throw new Error('Questo tag è riservato: scegline un altro');
      if (db.ug.some((g) => g.tag === t)) throw new Error('Questo tag è già usato: scegline un altro');
      if (db.ug.filter((g) => g.owner_id === uid()).length >= 5 && !db.admin) throw new Error('Puoi creare al massimo 5 gruppi');
      const g = { id: crypto.randomUUID(), tag: t, name: p.name, category: p.category || 'altro', privacy: p.privacy || 'public', icon: p.icon || 'g1', logo_url: p.logo_url || null, city: p.city || null, bio: p.bio || null, goal: p.goal || null, rules: p.rules || null, contacts: p.contacts || {}, invite_code: [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, '0')).join(''), owner_id: uid(), verified: false, suspended: false, created_at: new Date().toISOString() };
      db.ug.push(g); db.ugm.push({ g: g.id, u: uid(), role: 'owner', status: 'active', at: g.created_at }); save(); return g.id;
    },
    async groupUpdate(id, p) {
      const g = D().ug.find((x) => x.id === id); if (!g || (g.owner_id !== uid() && !getDb().admin)) throw new Error('Solo il proprietario può modificare il gruppo');
      Object.assign(g, { name: p.name || g.name, category: p.category || g.category, privacy: p.privacy || g.privacy, icon: p.icon || g.icon, logo_url: p.logo_url || null, city: p.city || null, bio: p.bio || null, goal: p.goal || null, rules: p.rules || null, contacts: p.contacts || {} }); save();
    },
    async groupDelete(id) { const db = D(); const g = db.ug.find((x) => x.id === id); if (!g || (g.owner_id !== uid() && !db.admin)) throw new Error('Solo il proprietario può eliminare il gruppo'); detach(id); db.ug = db.ug.filter((x) => x.id !== id); db.ugm = db.ugm.filter((m) => m.g !== id); save(); },
    async groupRegenInvite(id) { const g = D().ug.find((x) => x.id === id); if (!isMgr(id, uid())) throw new Error('Non autorizzato'); g.invite_code = [...crypto.getRandomValues(new Uint8Array(6))].map((b) => b.toString(16).padStart(2, '0')).join(''); save(); return g.invite_code; },
    async groupsList(q, cat) {
      const s = String(q || '').toLowerCase();
      return D().ug.filter((g) => !g.suspended && (!cat || g.category === cat) && (!s || g.name.toLowerCase().includes(s) || g.tag.includes(s) || (g.city || '').toLowerCase().includes(s)))
        .map(row).sort((a, b) => (b.verified - a.verified) || (b.members - a.members)).slice(0, 100);
    },
    async myGroups() {
      return D().ug.filter((g) => !g.suspended && ['active', 'pending'].includes(mem(g.id, uid())?.status)).map((g) => ({ ...row(g), pending: isMgr(g.id, uid()) ? D().ugm.filter((m) => m.g === g.id && m.status === 'pending').length : 0 }))
        .sort((a, b) => (b.my_status === 'active') - (a.my_status === 'active') || a.name.localeCompare(b.name));
    },
    async groupPage(tag) {
      const g = D().ug.find((x) => x.tag === String(tag).toLowerCase()); if (!g || (g.suspended && !getDb().admin)) return null;
      const mgr = isMgr(g.id, uid());
      return { ...row(g), goal: g.goal || null, rules: g.rules || null, contacts: g.contacts || {}, suspended: g.suspended, created_at: g.created_at, is_owner: g.owner_id === uid(), invite_code: mgr ? g.invite_code : null, pending: mgr ? D().ugm.filter((m) => m.g === g.id && m.status === 'pending').length : 0, bio: g.bio || null };
    },
    async groupJoin(tag, code) {
      const g = D().ug.find((x) => x.tag === String(tag).toLowerCase() && !x.suspended); if (!g) throw new Error('Gruppo non trovato');
      const m = mem(g.id, uid()); if (m) { if (m.status === 'banned') throw new Error('Sei stato escluso da questo gruppo'); return m.status; }
      const st = g.privacy === 'public' || (code && code === g.invite_code) ? 'active' : 'pending';
      D().ugm.push({ g: g.id, u: uid(), role: 'member', status: st, at: new Date().toISOString() }); save(); return st;
    },
    async groupLeave(id) {
      const g = D().ug.find((x) => x.id === id); if (g && g.owner_id === uid()) throw new Error('Il proprietario non può uscire: elimina il gruppo');
      detach(id, uid()); D().ugm = D().ugm.filter((m) => !(m.g === id && m.u === uid() && m.status !== 'banned')); save();
    },
    async groupMembers(id) {
      if (!isMgr(id, uid())) return [];
      const db = D(); const ord = { owner: 0, mod: 1, member: 2 };
      return db.ugm.filter((m) => m.g === id).sort((a, b) => ((b.status === 'pending') - (a.status === 'pending')) || (ord[a.role] - ord[b.role]))
        .map((m) => ({ user_id: m.u, name: db.profiles[m.u]?.display_name || 'Utente', role: m.role, status: m.status, created_at: m.at }));
    },
    async groupMemberSet(id, user, action) {
      const db = D(); const mine = mem(id, uid()); if (!mine || mine.status !== 'active' || !['owner', 'mod'].includes(mine.role)) throw new Error('Non autorizzato');
      const t = mem(id, user); if (!t) throw new Error('Persona non trovata');
      if (user === uid()) throw new Error('Non puoi farlo su te stesso');
      if (t.role === 'owner') throw new Error('Il proprietario non si tocca');
      if (t.role === 'mod' && mine.role !== 'owner') throw new Error('Solo il proprietario gestisce i moderatori');
      if (action === 'approve') { if (t.status === 'pending') t.status = 'active'; }
      else if (action === 'reject' || action === 'unban') { if (t.status === (action === 'reject' ? 'pending' : 'banned')) db.ugm = db.ugm.filter((m) => m !== t); }
      else if (action === 'promote' || action === 'demote') { if (mine.role !== 'owner') throw new Error('Solo il proprietario nomina i moderatori'); t.role = action === 'promote' ? 'mod' : 'member'; }
      else if (action === 'remove' || action === 'ban') { detach(id, user); if (action === 'ban') { t.status = 'banned'; t.role = 'member'; } else db.ugm = db.ugm.filter((m) => m !== t); }
      else throw new Error('Azione non valida');
      save();
    },
    async groupPins(id) {
      const db = D(); const u = db.user;
      return db.contents.filter((c) => c.group_id === id && (c.owner_id === u?.id || db.ug.some((g) => g.id === id && !g.suspended && (!c.group_only || mem(id, u?.id)?.status === 'active'))))
        .map((c) => ({ share_slug: c.share_slug, title: c.title, media_type: c.media_type, lat: c.lat, lng: c.lng, group_only: !!c.group_only, created_at: c.created_at, unlocked: db.unlocks.some((x) => x.c === c.id && x.u === u?.id) }));
    },
    async pinGroups(slugs) {
      const db = D(); const u = db.user;
      return db.contents.filter((c) => c.group_id && slugs.includes(c.share_slug)).map((c) => ({ c, g: db.ug.find((x) => x.id === c.group_id) }))
        .filter(({ c, g }) => g && !g.suspended && (c.owner_id === u?.id || !c.group_only || mem(g.id, u?.id)?.status === 'active'))
        .map(({ c, g }) => ({ slug: c.share_slug, group_id: g.id, tag: g.tag, name: g.name, icon: g.icon, logo_url: g.logo_url || null, only_members: !!c.group_only }));
    },
    async groupReport(id, reason) { const db = D(); db.ugr = db.ugr.filter((r) => !(r.g === id && r.u === uid())); db.ugr.push({ g: id, u: uid(), reason }); save(); },
    async adminGroupSet(id, verified, suspended) { const g = D().ug.find((x) => x.id === id); if (!getDb().admin || !g) throw new Error('Non autorizzato'); Object.assign(g, { verified, suspended }); save(); },
    async uploadGroupLogo(blob) { return B.uploadAdImage(blob); },
    _groupOk(c, u) {
      const db = D(); const g = db.ug.find((x) => x.id === c.group_id);
      return !!g && !g.suspended && (!c.group_only || (!!u && mem(g.id, u.id)?.status === 'active'));
    },
    _groupActive(gid, u) { return mem(gid, u)?.status === 'active'; },
  };
}

// ======================= AVVIO =======================
(async () => {
  try {
    B = CONFIG.SUPABASE_URL ? await supabaseBackend() : demoBackend();
    await B.init();
    $('#mode').hidden = !B.demo;
    if ($('#ver')) $('#ver').textContent = APP_VERSION;
    window.addEventListener('hashchange', route);
    captureShareSource();
    captureRefSource();
    appReady = true;
    await route();
    import('./assistente.js?v=202612232247').then((m) => m.start({ B, LANG, L5, FAQ: FAQ_GUIDE })).catch(() => { /* l'assistente è facoltativo */ });
    setTimeout(checkUpdate, 4000);
  } catch (err) {
    app.innerHTML = `<div class="msg err">Errore di avvio: ${errText(err)}</div>`;
  }
})();
