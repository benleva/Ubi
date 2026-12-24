// UBI — Assistente virtuale (mascotte). Per ora lo vedono solo gli amministratori.
// Risponde con l'IA tramite la funzione Supabase "ubi-assistant"; se non è attiva usa la guida FAQ dell'app.
const NS = 'http://www.w3.org/2000/svg';
const N = '#1f3a5f', OR = '#e8743b';
const P = 'M60 150C60 150 18 102 18 62a42 42 0 0 1 84 0c0 40-42 88-42 88Z';

let ctx, panel, fab, mascot, voiceOn = false, busy = false, opened = false;
const history = [];
const L = (it, en, es, de, fr) => ctx.L5(it, en, es || en, de || en, fr || en);

// ---------- mascotte 3D (versione completa, nel pannello) ----------
const FLAGS = [
  '<rect width="10" height="20" fill="#009246"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce2b37"/>',
  '<rect width="10" height="20" fill="#0055a4"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ef4135"/>',
  '<rect width="30" height="7" fill="#000"/><rect y="7" width="30" height="6.500" fill="#dd0000"/><rect y="13.500" width="30" height="6.500" fill="#ffce00"/>',
  '<rect width="30" height="20" fill="#aa151b"/><rect y="5" width="30" height="10" fill="#f1bf00"/>',
  '<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#c8102e" stroke-width="1.500"/><path d="M15 0V20M0 10H30" stroke="#fff" stroke-width="6"/><path d="M15 0V20M0 10H30" stroke="#c8102e" stroke-width="3.500"/>',
  '<rect width="30" height="20" fill="#fff"/><path d="M0 1.500H30M0 5.500H30M0 9.500H30M0 13.500H30M0 17.500H30" stroke="#b22234" stroke-width="2"/><rect width="13" height="11" fill="#3c3b6e"/>',
  '<rect width="30" height="20" fill="#fff"/><circle cx="15" cy="10" r="5.500" fill="#bc002d"/>',
  '<rect width="30" height="20" fill="#009c3b"/><path d="M15 2.500L27 10L15 17.500L3 10Z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.500" fill="#002776"/>',
];
function orbitFlags(st) {
  const back = st.querySelector('.um-fb'); const fr = document.createElementNS(NS, 'svg'); fr.setAttribute('viewBox', '0 0 380 215'); fr.setAttribute('class', 'um-ff'); fr.setAttribute('aria-hidden', 'true'); st.appendChild(fr);
  const gs = FLAGS.map((f) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = `<g transform="translate(-15 -10)"><rect x="-1" y="-1" width="32" height="22" fill="none"/>${f}<rect width="30" height="20" fill="none" stroke="#1f3a5f" stroke-width="1.200"/></g>`; back.appendChild(g); return g; });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; let raf = 0, t0 = performance.now();
  const frame = (now) => {
    const t = still ? 0 : (now - t0) / 1000;
    gs.forEach((g, i) => { const a = t * 0.55 + i * Math.PI / 4, c = Math.sin(a), k = 0.85 + 0.35 * (c + 1) / 2;
      g.setAttribute('transform', `translate(${190 + 122 * Math.cos(a)} ${153 + 33 * c}) scale(${k})`);
      const want = c > 0 ? fr : back; if (g.parentNode !== want) want.appendChild(g); });
    if (!still && st.isConnected) raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
function buildMascot(host) {
  host.innerHTML = '<div class="um" data-act="idle"><svg class="um-gl" width="380" height="215" viewBox="0 0 380 215" aria-hidden="true"><g transform="translate(190 153) scale(1 0.34) translate(-60 -60)"><circle cx="60" cy="60" r="60" fill="#1f3a5f" fill-opacity="0.10" stroke="#1f3a5f" stroke-opacity="0.55" stroke-width="2.500"/><g fill="none" stroke="#1f3a5f" stroke-opacity="0.38" stroke-width="1.600"><ellipse cx="60" cy="60" rx="30" ry="60"/><ellipse cx="60" cy="60" rx="52" ry="60"/><path d="M60 0V120M0 60H120M8 32Q60 42 112 32M8 88Q60 78 112 88M20 14Q60 22 100 14M20 106Q60 98 100 106"/></g></g><g class="um-fb"></g></svg><div class="um-rot"></div></div>';
  const st = host.firstChild, rot = st.querySelector('.um-rot');
  const mk = (cls, z, html, extra = '') => { const s = document.createElementNS(NS, 'svg'); s.setAttribute('viewBox', '0 0 120 160'); s.setAttribute('class', cls); s.style.transform = `translateZ(${z}px) ${extra}`; s.innerHTML = html; rot.appendChild(s); };
  for (let i = -4; i <= 4; i++) { const c = ['#c4581f', '#d4622a', '#e0692f', '#e8743b'][Math.round(((i + 4) / 8) * 3)]; mk('um-sl', i * 2, `<path d="${P}" fill="${c}" stroke="${N}" stroke-width="2.500" stroke-linejoin="round"/>`); }
  const rim = [26, 18, 11, 6].map((w, i) => `<path d="${P}" stroke-width="${w}" stroke-opacity="${[.1, .16, .28, .55][i]}"/>`).join('');
  const base = (id) => `<defs><clipPath id="${id}"><path d="${P}"/></clipPath></defs><path d="${P}" fill="${OR}"/><g clip-path="url(#${id})" fill="none" stroke="${N}" stroke-linejoin="round">${rim}</g><path d="${P}" fill="none" stroke="${N}" stroke-width="3" stroke-linejoin="round"/>`;
  const eye = (x) => `<g class="um-eg"><g class="um-bl"><ellipse cx="${x}" cy="60" rx="11" ry="13" fill="#fff"/><g class="um-tp"><circle class="um-pu" cx="${x + 2}" cy="62" r="5.500" fill="#17263a"/></g></g></g>`;
  mk('um-sl um-fa', 11, base('umF') + '<path d="M36 42a28 28 0 0 1 16-14" fill="none" stroke="#ffb489" stroke-width="4.500" stroke-linecap="round"/>' + `<g class="um-eL">${eye(46)}</g>${eye(74)}` + '<path d="M51 82q9 7 18 0" fill="none" stroke="#17263a" stroke-width="3.500" stroke-linecap="round"/><path class="um-wk" d="M35 63q11-8 22 0" fill="none" stroke="#17263a" stroke-width="3.500" stroke-linecap="round"/>');
  const tank = `<g clip-path="url(#umB)"><path d="M33 30H48L51 56Q60 70 69 56L72 30H87L97 62L92 150H28L23 62Z" fill="#2a4d7c" stroke="${N}" stroke-width="2.500" stroke-linejoin="round"/><path d="M51 56Q60 70 69 56" fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"/></g><text x="60" y="104" text-anchor="middle" font-family="Helvetica,Arial,sans-serif" font-weight="800" font-size="26" fill="#fff" letter-spacing="1">Ubi</text><rect x="38" y="110" width="44" height="3" rx="1.500" fill="${OR}"/>`;
  mk('um-sl um-fa', -11, base('umB') + tank, 'rotateY(180deg)');
  const W = 'fill="#fff" stroke="#1f3a5f" stroke-width="2.200"';
  const arm = (d) => `<path d="${d}" fill="none" stroke="${N}" stroke-width="13" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${OR}" stroke-width="8.500" stroke-linecap="round"/>`;
  const fing = (a, c) => `<g transform="rotate(${a} 0 -5)"><rect class="um-fg ${c}" x="-4" y="-23" width="8" height="18" rx="4" ${W}/></g>`;
  const palm = (rx, ry) => `<ellipse rx="${rx}" ry="${ry}" ${W}/><ellipse rx="${rx - 2.2}" ry="${ry - 2.2}" fill="#fff"/>`;
  const hand = () => `${fing(-27, 'd1')}${fing(0, 'd2')}${fing(27, 'd3')}<g transform="rotate(-66 -9 2)"><rect class="um-fg d4" x="-13" y="-8" width="8" height="16" rx="4" ${W}/></g>${palm(13, 12)}`;
  const open = arm('M212 96Q244 104 256 82') + `<g transform="translate(260 78) rotate(16)">${hand()}</g>`;
  const down = arm('M212 98Q238 106 250 108') + `<g class="um-bob"><g transform="translate(252 114)"><rect x="-4" y="2" width="8" height="26" rx="4" ${W}/><circle cx="8" cy="-4" r="4.800" ${W}/><circle cx="9" cy="3" r="4.800" ${W}/><ellipse cx="-10" cy="1" rx="5" ry="4" ${W}/>${palm(12, 11)}</g></g>`;
  const clap = `<g class="um-cl">${arm('M212 100Q226 118 207 112')}<g transform="translate(206 106) rotate(-20) scale(.95)">${hand()}</g></g>`;
  const you = arm('M212 100Q230 114 238 118') + `<g class="um-pulse"><g transform="translate(242 118) scale(1.3) rotate(-16)"><ellipse cx="9" cy="6" rx="5" ry="4.500" ${W}/><ellipse cx="-12" cy="4" rx="5" ry="4.500" ${W}/>${palm(13, 12)}<rect x="-4.500" y="-26" width="9" height="24" rx="4.500" ${W}/></g></g>`;
  const mir = (s) => `<g transform="translate(380 0) scale(-1 1)">${s}</g>`;
  const hands = (z, extra, full) => { const h = document.createElementNS(NS, 'svg'); h.setAttribute('class', 'um-hd'); h.setAttribute('viewBox', '0 0 380 215'); h.style.transform = `translateZ(${z}px) ${extra}`;
    h.innerHTML = full ? `<g class="um-R"><g class="um-ho">${open}</g><g class="um-hd1">${down}</g><g class="um-hc">${clap}</g><g class="um-hy">${you}</g></g><g>${mir(`<g class="um-ho">${open}</g><g class="um-hc">${clap}</g>`)}</g>` : `<g>${open}</g>${mir(open)}`; rot.appendChild(h); };
  hands(18, '', true); hands(-18, 'rotateY(180deg)', false);
  const stopFlags = orbitFlags(st);
  const tp = [...st.querySelectorAll('.um-tp')];
  const look = (e) => { if (!st.isConnected) return document.removeEventListener('pointermove', look); if (!['idle', 'wow'].includes(st.dataset.act)) return; const r = st.getBoundingClientRect(); if (!r.width) return; const k = 380 / r.width, x = (e.clientX - r.left) * k - 190, y = (e.clientY - r.top) * k - 62, d = Math.hypot(x, y) || 1, m = Math.min(4, d / 20); tp.forEach((g) => g.setAttribute('transform', `translate(${(x / d * m).toFixed(1)} ${(y / d * m).toFixed(1)})`)); };
  document.addEventListener('pointermove', look);
  let tm;
  const act = (a) => { st.dataset.act = a; tp.forEach((g) => g.setAttribute('transform', 'translate(0 ' + (a === 'point' ? 4 : 0) + ')')); };
  const play = (seq) => { clearTimeout(tm); const go = (i) => { if (i >= seq.length) return act('idle'); act(seq[i][0]); tm = setTimeout(() => go(i + 1), seq[i][1]); }; go(0); };
  return {
    act,
    greet: () => play([['wow', 2400], ['clap', 2300], ['you', 3000], ['idle', 0]]),
    think: () => { clearTimeout(tm); act('wow'); },
    done: () => { clearTimeout(tm); act('idle'); },
    spin: () => play([['spin', 2700], ['idle', 0]]),
    stop: () => { document.removeEventListener('pointermove', look); stopFlags(); },
  };
}

// ---------- icona chiusa (semplice, si legge anche piccola) ----------
function fabOrbit(box) {
  const back = box.querySelector('.ua-fb'), fr = box.querySelector('.ua-ff');
  const gs = FLAGS.map((f) => { const g = document.createElementNS(NS, 'g'); g.innerHTML = `<g transform="translate(-15 -10)">${f}<rect width="30" height="20" fill="none" stroke="#1f3a5f" stroke-width="1.600"/></g>`; back.appendChild(g); return g; });
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches; const t0 = performance.now();
  const frame = (now) => {
    const t = still ? 0 : (now - t0) / 1000;
    gs.forEach((g, i) => { const a = t * 0.55 + i * Math.PI / 4, c = Math.sin(a), k = 0.4 + 0.16 * (c + 1) / 2;
      g.setAttribute('transform', `translate(${60 + 50 * Math.cos(a)} ${66 + 19 * c}) scale(${k})`);
      const want = c > 0 ? fr : back; if (g.parentNode !== want) want.appendChild(g); });
    if (!still && box.isConnected) requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
function fabSvg() {
  return `<svg viewBox="0 0 120 160" width="44" height="58" aria-hidden="true"><path d="${P}" fill="${OR}" stroke="${N}" stroke-width="5" stroke-linejoin="round"/><path d="M36 42a28 28 0 0 1 16-14" fill="none" stroke="#ffb489" stroke-width="6" stroke-linecap="round"/><ellipse cx="46" cy="60" rx="12" ry="14" fill="#fff"/><ellipse cx="74" cy="60" rx="12" ry="14" fill="#fff"/><circle class="uf-p" cx="48" cy="62" r="6" fill="#17263a"/><circle class="uf-p" cx="76" cy="62" r="6" fill="#17263a"/><path d="M51 84q9 8 18 0" fill="none" stroke="#17263a" stroke-width="4" stroke-linecap="round"/></svg>`;
}

// ---------- ricerca di riserva nella guida FAQ (senza IA) ----------
const norm = (s) => String(s).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9 ]+/g, ' ');
const STOP = new Set('come cosa dove quando quanto sono posso fare della delle degli nella nelle ubi che per con una uno non the and how what can you your'.split(' '));
function plain(html) { const d = document.createElement('div'); d.innerHTML = String(html).replace(/<li>/g, '\n• ').replace(/<\/(p|ul|ol|h\d)>/g, '\n'); d.querySelectorAll('button,a,svg').forEach((x) => x.remove()); return d.textContent.replace(/\n{2,}/g, '\n').trim(); }
function faqSearch(q) {
  const toks = norm(q).split(' ').filter((w) => w.length > 3 && !STOP.has(w));
  if (!toks.length) return null;
  let best = null, bs = 0;
  ctx.FAQ.forEach(([t, h]) => { const nt = norm(t), nb = norm(plain(h)); let s = 0; toks.forEach((w) => { if (nt.includes(w)) s += 4; const m = nb.split(w).length - 1; s += Math.min(m, 4); }); if (s > bs) { bs = s; best = [t, h]; } });
  if (!best || bs < 3) return null;
  const txt = plain(best[1]); return { title: best[0].replace(/^[^\p{L}\d]+/u, ''), text: txt.length > 520 ? txt.slice(0, 520).replace(/\s+\S*$/, '') + '…' : txt };
}
function guessGo(q) {
  const n = norm(q);
  const R = [['capsula', /capsul/], ['caccia', /cacci|tesoro/], ['amici', /amic|segui|follower/], ['novita', /novit/], ['messaggi', /messagg|rispost/], ['profilo', /profilo|nome|password/], ['arte', /\barte\b|mostr|artist/], ['montagna', /montagn|radio/], ['eventi', /evento|eventi|matrimoni|wedding/], ['faq', /faq|guida/], ['nuovo', /lascio|lasciare|creo|creare|pin|foto|video|audio/]];
  for (const [k, rx] of R) if (rx.test(n)) return k;
  return null;
}
const EMERG = /\b(emergenza|incidente|infortun|soccorso|sos|sto male|aiuto|ferit|pericolo|emergency|accident|injur|help me|urgence|notfall|emergencia)\b/i;


// ---------- sezioni raggiungibili ("Portami lì") ----------
const GO = {
  nuovo: ['#/new', () => L('Eccoci! Scegli il tipo di contenuto e tocca la mappa dove vuoi fissarlo. Che cosa vuoi lasciare: una foto, un video o un messaggio?', 'Here we are! Pick the content type and tap the map where you want to pin it. What do you want to leave: a photo, a video or a message?')],
  capsula: ['#/new/capsula', () => L('Qui crei una capsula del tempo: scegli il contenuto e la data in cui si apre. Per chi la vuoi lasciare?', 'Here you create a time capsule: pick the content and the date it opens. Who is it for?')],
  caccia: ['#/cacce', () => L('Qui trovi le cacce al tesoro. Ne vuoi giocare una o crearne una tua?', 'Here are the treasure hunts. Do you want to play one or create your own?')],
  amici: ['#/amici', () => L('Qui gestisci i tuoi amici. Vuoi invitare qualcuno?', 'Here you manage your friends. Want to invite someone?')],
  novita: ['#/novita', () => L('Qui vedi i pin dei tuoi amici e di chi segui. Cerchi qualcosa vicino a te?', 'Here you see pins from friends and people you follow. Looking for something near you?')],
  faq: ['#/faq', () => L('Questa è la guida completa di Ubi. Che cosa stai cercando?', 'This is the full Ubi guide. What are you looking for?')],
  emergenza: ['#/sos', () => L('Qui trovi i numeri utili e i pin SOS. Ti serve qualcosa in particolare?', 'Here you find useful numbers and SOS pins. Do you need something specific?')],
  montagna: ['#/montagna', () => L('Questa è la sezione Montagna. Vuoi sapere come funziona?', 'This is the Mountain section. Want to know how it works?')],
  eventi: ['#/eventi', () => L('Qui ci sono gli eventi, per esempio i matrimoni. Che evento stai organizzando?', 'Here are the events, like weddings. What event are you planning?')],
  profilo: ['#/profilo', () => L('Questo è il tuo profilo. Vuoi cambiare qualcosa?', 'This is your profile. Want to change something?')],
  messaggi: ['#/messaggi', () => L('Qui trovi i tuoi messaggi. Stai aspettando una risposta?', 'Here are your messages. Waiting for a reply?')],
  arte: ['#/arte', () => L('Questa è la sezione Arte, con le mostre a cielo aperto. Sei un artista o un visitatore?', 'This is the Art section, with open-air exhibitions. Are you an artist or a visitor?')],
  mappa: ['#/', () => L('Questa è la mappa dei pin. Vuoi cercare qualcosa vicino a te?', 'This is the pin map. Want to look for something near you?')],
};
const GO_RX = /\n*\s*VAI:\s*([a-z]+)\s*$/i;
function bubble(text) {
  let b = document.getElementById('ua-say');
  if (!b) { b = el('div', 'ua-say'); b.id = 'ua-say'; b.setAttribute('role', 'status');
    const t = el('div', 'ua-say-t'); const x = el('button', 'ua-say-x', '✕'); x.type = 'button'; x.setAttribute('aria-label', L('Chiudi', 'Close'));
    x.onclick = (e) => { e.stopPropagation(); b.hidden = true; }; b.append(t, x); b.onclick = () => { b.hidden = true; open(); }; document.body.appendChild(b); }
  b.firstChild.textContent = text; b.hidden = false;
}
function goTo(key) {
  const g = GO[key]; if (!g) return;
  close(); location.hash = g[0];
  setTimeout(() => { const msg = g[1](); history.push({ role: 'assistant', content: msg }); bubble(msg); speak(msg); }, 700);
}

// ---------- chat ----------
const el = (t, c, h) => { const e = document.createElement(t); if (c) e.className = c; if (h != null) e.textContent = h; return e; };
function say(who, text, extra, go) {
  const box = panel.querySelector('.ua-log'); const b = el('div', 'ua-b ua-' + who);
  if (extra === 'emerg') b.classList.add('ua-em');
  b.textContent = text;
  if (go && GO[go]) { const g = el('button', 'ua-go', L('👉 Portami lì', '👉 Take me there')); g.type = 'button'; g.onclick = () => goTo(go); b.appendChild(g); }
  box.appendChild(b); box.scrollTop = box.scrollHeight; return b;
}
const player = new Audio();
const SILENCE = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEARKwAAIhYAQACABAAZGF0YQAAAAA=';
const vstat = (m) => { const e = panel && panel.querySelector('.ua-vs'); if (e) e.textContent = m; };
async function speak(text) {
  if (!voiceOn) return;
  try { player.pause(); speechSynthesis.cancel(); } catch { /* */ }
  // prima la voce di HeyGen (se attiva), altrimenti la voce del telefono
  vstat(L('Preparo la voce…', 'Preparing the voice…'));
  let r = null; try { r = await ctx.B.assistantVoice({ text, lang: ctx.LANG }); } catch { /* */ }
  if (r && r.ok && r.audio_url && voiceOn) {
    try { player.src = r.audio_url; await player.play(); vstat(L('Voce HeyGen', 'HeyGen voice')); return; } catch (e) { vstat(L('Audio bloccato dal telefono: tocca di nuovo 🔊 Voce.', 'Audio blocked by the phone: tap 🔊 Voice again.')); }
    return;
  } else {
    const why = (r && r.status === 402) ? L('crediti API HeyGen non disponibili (errore 402)', 'HeyGen API credits unavailable (error 402)') : !r ? L('non attiva', 'not active') : (r.mode === 'off' ? L('non attiva per questo account', 'not active for this account') : (r.error || 'errore') + (r.status ? ' ' + r.status : '') + (r.detail ? ' · ' + r.detail : ''));
    vstat(L('Voce HeyGen: ', 'HeyGen voice: ') + why + L(' · riprovo alla prossima risposta.', ' · will retry on the next answer.'));
  }
  return;
  if (!voiceOn || !('speechSynthesis' in window)) return;
  try { const u = new SpeechSynthesisUtterance(text); u.lang = { it: 'it-IT', en: 'en-GB', es: 'es-ES', de: 'de-DE', fr: 'fr-FR' }[ctx.LANG] || 'it-IT'; u.rate = 1; speechSynthesis.speak(u); } catch { /* */ }
}
async function ask(q) {
  q = q.trim().slice(0, 400); if (!q || busy) return; busy = true;
  const input = panel.querySelector('.ua-in'); input.value = ''; panel.querySelector('.ua-send').disabled = true;
  say('me', q);
  if (EMERG.test(q)) say('bot', L('Se è un’emergenza, chiama subito il 112.', 'If this is an emergency, call 112 now.', 'Si es una emergencia, llama ya al 112.', 'Bei einem Notfall ruf sofort die 112 an.', 'En cas d’urgence, appelle tout de suite le 112.'), 'emerg');
  const wait = say('bot', '…'); mascot.think();
  let ans = null, ai = false;
  try { const r = await ctx.B.assistantAsk({ q, lang: ctx.LANG, history: history.slice(-6) }); if (r && r.ok && r.text) { ans = r.text; ai = true; } } catch { /* uso la riserva */ }
  if (!ans) {
    const f = faqSearch(q);
    ans = f ? `${f.title}\n\n${f.text}` : L('Su questo non ho una risposta sicura. Prova la guida (FAQ) oppure scrivi a segreteria@ubipin.it.', 'I do not have a reliable answer to that. Try the guide (FAQ) or write to segreteria@ubipin.it.');
  }
  let go = null; const gm = GO_RX.exec(ans); if (gm && GO[gm[1].toLowerCase()]) { go = gm[1].toLowerCase(); ans = ans.replace(GO_RX, '').trim(); }
  if (!go && !ai) go = guessGo(q);
  ans = ans.replace(/\*\*/g, '').replace(/^#+\s*/gm, ''); wait.textContent = ans;
  if (go) { const g = el('button', 'ua-go', L('👉 Portami lì', '👉 Take me there')); g.type = 'button'; g.onclick = () => goTo(go); wait.appendChild(g); }
  if (!ai) { const n = el('div', 'ua-note', L('Risposta dalla guida dell’app (assistente IA non ancora attivo).', 'Answer from the in-app guide (AI assistant not active yet).')); wait.appendChild(n); const a = el('a', 'ua-link', L('Apri la guida', 'Open the guide')); a.href = '#/faq'; a.onclick = () => close(); wait.appendChild(a); }
  history.push({ role: 'user', content: q }, { role: 'assistant', content: ans });
  mascot.done(); speak(ans);
  busy = false; panel.querySelector('.ua-send').disabled = false; input.focus();
  panel.querySelector('.ua-log').scrollTop = 1e6;
}
function mic() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition; if (!SR) return;
  try { const r = new SR(); r.lang = { it: 'it-IT', en: 'en-GB', es: 'es-ES', de: 'de-DE', fr: 'fr-FR' }[ctx.LANG] || 'it-IT'; r.interimResults = false;
    r.onresult = (e) => { const t = e.results[0][0].transcript; panel.querySelector('.ua-in').value = t; ask(t); }; r.start(); } catch { /* */ }
}
function open() {
  if (opened) return; opened = true; fab.hidden = true; panel.hidden = false; document.body.classList.add('ua-open'); { const m = document.getElementById('app'); if (m) m.inert = true; }
  if (!panel.dataset.started) { panel.dataset.started = '1'; mascot = buildMascot(panel.querySelector('.ua-mascot'));
    say('bot', L('Ciao, sono Ubi, l’assistente IA dell’app. Chiedimi pure!', 'Hi, I am Ubi, the app’s AI assistant. Ask me anything!', 'Hola, soy Ubi, el asistente IA de la app. ¡Pregúntame!', 'Hallo, ich bin Ubi, der KI-Assistent der App. Frag mich einfach!', 'Salut, je suis Ubi, l’assistant IA de l’app. Demande-moi !'));
    const chips = panel.querySelector('.ua-chips');
    [L('Come lascio un pin?', 'How do I leave a pin?'), L('Come si sblocca un pin?', 'How does unlocking work?'), L('Ubi è gratis?', 'Is Ubi free?'), L('Come creo una caccia al tesoro?', 'How do I build a treasure hunt?')].forEach((t) => { const b = el('button', 'ua-chip', t); b.type = 'button'; b.onclick = () => ask(t); chips.appendChild(b); });
  }
  mascot.greet(); try { panel.setAttribute('tabindex', '-1'); panel.focus({ preventScroll: true }); } catch { /* */ }
}
function close() { opened = false; { const m = document.getElementById('app'); if (m) m.inert = false; } panel.hidden = true; fab.hidden = false; document.body.classList.remove('ua-open'); try { speechSynthesis.cancel(); player.pause(); } catch { /* */ } if (mascot) mascot.done(); }

export function hero(host) {
  try { if (host.dataset.ok) return; host.dataset.ok = '1'; const m = buildMascot(host); setTimeout(() => m.greet(), 900); host.addEventListener('click', () => m.spin()); } catch { /* resta vuoto */ }
}

export async function start(c) {
  ctx = c;
  if (document.getElementById('ua-fab')) return;
  if (!(await ctx.B.isAdmin().catch(() => false))) return;
  fab = el('button', 'ua-fab'); fab.id = 'ua-fab'; fab.type = 'button'; fab.setAttribute('aria-label', L('Apri l’assistente Ubi', 'Open the Ubi assistant')); fab.innerHTML = '<svg class="ua-fb" viewBox="0 0 120 120" aria-hidden="true"></svg><span class="ua-disc">' + fabSvg() + '</span><svg class="ua-ff" viewBox="0 0 120 120" aria-hidden="true"></svg>'; fabOrbit(fab);
  document.addEventListener('pointermove', (e) => { if (fab.hidden) return; const r = fab.getBoundingClientRect(), x = e.clientX - (r.left + r.width / 2), y = e.clientY - (r.top + r.height / 2), d = Math.hypot(x, y) || 1, m = Math.min(2.5, d / 40); fab.querySelectorAll('.uf-p').forEach((p) => p.setAttribute('transform', `translate(${(x / d * m).toFixed(1)} ${(y / d * m).toFixed(1)})`)); });
  fab.onclick = open;
  panel = el('section', 'ua-panel'); panel.hidden = true; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', L('Assistente Ubi', 'Ubi assistant'));
  panel.innerHTML = `<div class="ua-head"><div class="ua-mascot"></div><div class="ua-tt"><b>${L('Ubi · assistente virtuale', 'Ubi · virtual assistant')}</b><span>${L('Intelligenza artificiale. Le chat non vengono salvate.', 'Artificial intelligence. Chats are not saved.')}</span><div class="ua-vs" aria-live="polite"></div><div class="ua-tools"><button type="button" class="ua-tool" data-t="voice" aria-pressed="false">🔊 ${L('Voce', 'Voice')}</button><button type="button" class="ua-tool" data-t="spin" aria-label="${L('Fai girare Ubi', 'Spin Ubi')}">🔄</button></div></div><button type="button" class="ua-x" aria-label="${L('Chiudi', 'Close')}">✕</button></div>
    <div class="ua-log" aria-live="polite"></div><div class="ua-chips"></div>
    <form class="ua-form"><input class="ua-in" maxlength="400" autocomplete="off" placeholder="${L('Scrivi la tua domanda…', 'Type your question…')}"><button type="button" class="ua-mic" aria-label="${L('Parla', 'Speak')}">🎤</button><button class="ua-send" type="submit">${L('Invia', 'Send')}</button></form>
    <p class="ua-foot">${L('Non scrivere dati personali.', 'Do not write personal data.')}</p>`;
  panel.querySelector('.ua-x').onclick = close;
  panel.querySelector('.ua-form').onsubmit = (e) => { e.preventDefault(); ask(panel.querySelector('.ua-in').value); };
  const mb = panel.querySelector('.ua-mic'); if (!(window.SpeechRecognition || window.webkitSpeechRecognition)) mb.hidden = true; else mb.onclick = mic;
  panel.querySelector('[data-t=voice]').onclick = (e) => {
    voiceOn = !voiceOn;
    if (voiceOn) { try { player.src = SILENCE; player.play().catch(() => {}); speechSynthesis.speak(new SpeechSynthesisUtterance('')); } catch { /* */ } vstat(L('Voce accesa.', 'Voice on.')); const g = panel.querySelector('.ua-log .ua-bot'); if (g) speak(g.textContent); if (mascot) mascot.greet(); }
    else { try { player.pause(); speechSynthesis.cancel(); } catch { /* */ } vstat(''); }
    e.currentTarget.setAttribute('aria-pressed', voiceOn); e.currentTarget.classList.toggle('on', voiceOn);
  };
  panel.querySelector('[data-t=spin]').onclick = () => mascot && mascot.spin();
  document.body.append(fab, panel);
}
