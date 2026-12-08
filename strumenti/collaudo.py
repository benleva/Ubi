#!/usr/bin/env python3
"""Collaudo automatico di Ubi in modalità demo, senza intelligenza artificiale.
Apre ogni pagina come utente loggato e come ospite, con GPS attivo e con GPS negato,
e segnala: errori JavaScript, pagine vuote, testo "undefined"/"null"/"NaN", quadratini al posto delle emoji.
Uso:  python3 strumenti/collaudo.py            (tutte le pagine)
      python3 strumenti/collaudo.py faq arte   (solo alcune)
      aggiungi --foto per salvare uno screenshot di ogni pagina in /tmp/collaudo
Esce con codice 1 se c'è almeno un problema."""
import asyncio, json, os, subprocess, sys, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = '/tmp/seedtest/site'
PORT = 8798
GEO = (45.6983, 9.6773)
ME = {'id': 'u_me', 'email': 'prova@ubipin.it'}
NOW = time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime())

def pin(id, slug, owner, title, **k):
    d = {'id': id, 'owner_id': owner, 'share_slug': slug, 'title': title, 'hint': 'Indizio di prova', 'media_type': 'text',
         'body': 'Testo di prova', 'visibility': 'public', 'lat': GEO[0], 'lng': GEO[1], 'unlock_radius_m': 50,
         'tags': [], 'recipients': [], 'created_at': NOW}
    d.update(k); return d

DB = {'user': ME, 'admin': True, 'accounts': {}, 'unlocks': [], 'book': {}, 'friends': [],
      'profiles': {'u_me': {'display_name': 'Prova', 'privacy_version': None}},
      'contents': [pin('c1', 'mio001', 'u_me', 'Il mio pin', external_url='https://www.example.com/'),
                   pin('c2', 'altro01', 'u_other', 'Pin di un altro'),
                   pin('c3', 'foto001', 'u_other', 'Pin foto', media_type='photo', body=None)]}

# [pagina, serve login]
PAGES = [('', 0), ('faq', 0), ('guida', 0), ('guida/negozio', 0), ('guida/locali', 0), ('guida/creator', 0), ('guida/museo', 0), ('guida/fiera', 0), ('guida/pittori', 0), ('guida/scrittori', 0), ('guida/eventi', 0), ('guida/montagna', 0), ('guida/persone', 0), ('arte', 0), ('invita', 0), ('business', 0), ('c/altro01', 0),
         ('', 1), ('new', 1), ('new/capsula', 1), ('c/mio001', 1), ('c/altro01', 1), ('edit/mio001', 1),
         ('profilo', 1), ('amici', 1), ('rubrica', 1), ('messaggi', 1), ('gruppi', 1), ('gruppo-nuovo', 1),
         ('cacce', 1), ('capsule', 1), ('doni', 1), ('novita', 1), ('montagna', 1), ('radio', 1), ('sos', 1),
         ('eventi', 1), ('wedding', 1), ('dating', 1), ('arte/candidati', 1), ('admin', 1)]

CHECK = """() => {
  const a = document.querySelector('#app') || document.body;
  const t = a.innerText || '';
  const bad = [];
  if (t.trim().length < 20) bad.push('pagina vuota');
  for (const w of ['undefined', 'NaN', '[object Object]']) if (t.includes(w)) bad.push('testo "' + w + '"');
  if (/(^|\\s)null(\\s|$)/.test(t)) bad.push('testo "null"');
  if (t.includes('\\uFFFD')) bad.push('carattere illeggibile');
  const btn = [...a.querySelectorAll('a,button')].filter(b => b.checkVisibility() && b.getClientRects().length && !b.innerText.trim() && !b.querySelector('img,svg') && !b.getAttribute('aria-label'));
  if (btn.length) bad.push(btn.length + ' pulsanti senza testo: ' + btn.slice(0,3).map(b => b.outerHTML.slice(0,90)).join(' | '));
  return bad;
}"""

async def main():
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    foto = '--foto' in sys.argv
    if not os.path.exists(SITE + '/config.js') or os.path.getmtime(ROOT + '/app.js') > os.path.getmtime(SITE + '/app.js'):
        subprocess.run(['sh', ROOT + '/strumenti/prepara-prova.sh'], check=True, stdout=subprocess.DEVNULL)
    ML = open('/tmp/seedtest/minileaflet.js').read()
    srv = subprocess.Popen([sys.executable, '-m', 'http.server', str(PORT), '-d', SITE], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    if foto: os.makedirs('/tmp/collaudo', exist_ok=True)
    problemi = 0; ok = 0
    try:
        async with async_playwright() as p:
            exe = '/usr/bin/google-chrome' if os.path.exists('/usr/bin/google-chrome') else None
            b = await p.chromium.launch(executable_path=exe, args=['--no-sandbox'])
            for gps in (True, False):
                for login in (False, True):
                    db = dict(DB); db['profiles'] = {'u_me': {'display_name': 'Prova', 'privacy_version': None}}
                    if not login: db['user'] = None
                    ctx = await b.new_context(viewport={'width': 390, 'height': 844}, locale='it-IT',
                        geolocation={'latitude': GEO[0], 'longitude': GEO[1], 'accuracy': 8} if gps else None,
                        permissions=['geolocation'] if gps else [])
                    await ctx.add_init_script("localStorage.setItem('ubi_demo', %s); localStorage.setItem('ubi_lang','it');" % json.dumps(json.dumps(db)))
                    # privacy_version vera, così il consenso risulta già dato
                    await ctx.add_init_script("""(()=>{try{const d=JSON.parse(localStorage.getItem('ubi_demo'));if(d.profiles.u_me&&!d.profiles.u_me.privacy_version){d.profiles.u_me.privacy_version='__PV__';localStorage.setItem('ubi_demo',JSON.stringify(d))}}catch(e){}})()""".replace('__PV__', open(SITE + '/config.js').read().split("PRIVACY_VERSION: '")[1].split("'")[0]))
                    pg = await ctx.new_page()
                    errs = []
                    pg.on('pageerror', lambda e: errs.append(str(e).split('\n')[0][:140]))
                    async def rt(r):
                        u = r.request.url
                        if 'localhost' in u: return await r.continue_()
                        if 'leaflet' in u and u.endswith('.js'): return await r.fulfill(status=200, content_type='application/javascript', body=ML if 'markercluster' not in u else '')
                        return await r.abort()
                    await pg.route('**/*', rt)
                    for page, need in PAGES:
                        if need != login: continue
                        if args and not any(page.startswith(a) for a in args): continue
                        errs.clear()
                        try:
                            await pg.goto(f'http://localhost:{PORT}/index.html#/{page}'); await pg.wait_for_timeout(1200)
                            bad = await pg.evaluate(CHECK)
                        except Exception as e:
                            bad = ['non si apre: ' + str(e).split('\n')[0][:100]]
                        bad += ['errore JS: ' + e for e in errs]
                        nome = f"#/{page:<16} {'utente' if login else 'ospite':6} {'GPS sì' if gps else 'GPS no'}"
                        if foto: await pg.screenshot(path=f"/tmp/collaudo/{(page or 'home').replace('/', '_')}_{'u' if login else 'o'}{'' if gps else '_nogps'}.jpg", type='jpeg', quality=80)
                        if bad: problemi += 1; print('✗', nome, '→', '; '.join(dict.fromkeys(bad)))
                        else: ok += 1
                    await ctx.close()
            await b.close()
    finally:
        srv.terminate()
    print(f'Collaudo: {ok} pagine OK, {problemi} con problemi.' + (' Foto in /tmp/collaudo' if foto else ''))
    sys.exit(1 if problemi else 0)

asyncio.run(main())
