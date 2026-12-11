import asyncio, sys
sys.path.insert(0, '/home/claude/video')
from cap_lib import Rec
from cap_utenti import T, ME, base

LAT, LNG = 45.9889, 9.9239
NAMES = ['Squat', 'Affondi', 'Piegamenti', 'Plank', 'Jumping jack', 'Ponte glutei', 'Mountain climber', 'Salita sui polpacci']
VID = ['squat', 'affondi', 'piegamenti', 'plank', 'jumping-jack', 'ponte-glutei', 'mountain-climber', 'polpacci']
REPS = ['3 × 12', '3 × 10 per gamba', '3 × 8', '3 × 40 s', '3 × 30 s', '3 × 12', '3 × 30 s', '3 × 15']

def cont():
    out = []
    for i, n in enumerate(NAMES, 1):
        out.append({'id': f'c{i}', 'owner_id': ME, 'title': n, 'hint': f'Stazione {i}', 'media_type': 'text', 'media_path': None, 'external_url': None,
                    'text_body': f'Come si fa: {n}.', 'visibility': 'public', 'unlock_radius_m': 15, 'location_source': 'map', 'recipients': [], 'password_hash': None,
                    'tags': ['arte', f'art-{i}', 'sport'], 'exhibition_id': 'e1', 'exhibition_step': i, 'share_slug': f's{i}', 'lat': LAT, 'lng': LNG + (i - 1) * 0.00032,
                    'replies_enabled': True, 'created_at': '2026-12-11T10:00:00Z', 'open_anywhere': True, 'unlock_at': '2026-12-01T00:00:00Z',
                    'art': {'year': REPS[i - 1], 'technique': 'Principiante', 'size': '1 min', 'video': f'http://localhost:8799/video/sport/{VID[i-1]}.mp4', 'comment': 'Schiena dritta e respira con calma.'}})
    return out

async def sport():
    d = base(contents=cont(), extra={
        'artists': [{'id': 'a1', 'slug': 'trainer-prova', 'name': 'Marco Trainer', 'kind': 'trainer', 'user_id': ME, 'tagline': 'Allenamento a corpo libero all\'aperto',
                     'bio': 'Personal trainer. Ti porto ad allenarti nei parchi della tua città.', 'active': True, 'shop_url': None, 'socials': {'instagram': '@marco.trainer'}, 'works': []}],
        'exhibitions': [{'id': 'e1', 'artist_id': 'a1', 'owner_id': ME, 'title': 'Allenamento base all\'aperto', 'subtitle': '8 esercizi per iniziare', 'intro': 'Un percorso facile, adatto a tutti.',
                         'place_name': 'Parco della città', 'published': True, 'shop_url': None}]})
    R = Rec('/home/claude/video/sport')
    await R.start(d, (LAT, LNG))
    R.tl.append({'t': 'title', 'title': 'Ubi Sport per i trainer', 'sub': 'Crea il tuo percorso di allenamento', 'dur': 2.8, 'icon': '🏋️'})
    R.caption(1, 'Dalla home tocca «Ubi Sport»')
    await R.go('#/', wait=1800)
    await R.pg.evaluate("document.querySelector('.sportbtn')&&document.querySelector('.sportbtn').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(400)
    await R.still(2.4)
    await R.tap('.sportbtn', after=1500)
    R.caption(2, 'Qui trovi i trainer e i loro percorsi')
    await R.still(2.6)
    R.caption(3, 'La guida del trainer spiega tutto passo per passo')
    await R.go('#/guida/trainer', wait=1500)
    await R.still(3.2)
    R.caption(4, 'Il tuo profilo trainer: foto, presentazione e social')
    await R.go('#/artista/trainer-prova', wait=1800)
    await R.still(3.0)
    R.caption(5, 'Tocca «Nuovo percorso»: titolo, luogo e numero di stazioni')
    await R.go('#/mostra-nuova/trainer-prova', wait=1500)
    await R.type('#xt', 'Allenamento base all\'aperto', chunks=4, dur=0.5)
    await R.type('#xp', 'Parco della città', chunks=3, dur=0.35)
    await R.still(2.6)
    R.caption(6, 'Il percorso con le sue stazioni sulla mappa')
    await R.go('#/mostra/e1', wait=1800)
    await R.still(3.0)
    R.caption(7, 'Vai sul posto: ogni stazione è un esercizio')
    await R.go('#/opera/s1', wait=1800)
    await R.still(3.0)
    R.caption(8, 'Aggiungi ripetizioni, livello, video e consiglio')
    await R.pg.evaluate("window.scrollBy(0,500)"); await R.pg.wait_for_timeout(400)
    await R.still(3.0)
    R.caption(9, 'Dalla sesta stazione puoi collegare il tuo shop')
    await R.go('#/mostra-gestisci/e1', wait=1800)
    await R.pg.evaluate("document.querySelector('#xshop')&&document.querySelector('#xshop').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(400)
    await R.type('#xshop', 'https://tuoshop.it/percorso-allenamento-base', chunks=4, dur=0.6)
    await R.still(3.0)
    await R.tap('#xshs', after=1500)
    R.caption(10, 'Le prime 5 stazioni sono gratuite, poi si va al tuo shop')
    await R.still(2.6)
    R.caption(11, 'Chi si allena vede video, ripetizioni e consiglio')
    await R.go('#/c/s1', wait=1800)
    await R.still(2.8)
    await R.pg.evaluate("window.scrollBy(0,600)"); await R.pg.wait_for_timeout(500)
    await R.still(3.4)
    R.tl.append({'t': 'outro', 'dur': 4.0, 'consumer': True, 'title': 'Il tuo percorso, il tuo shop', 'sub': 'Scrivici su WhatsApp: +39 351 666 1495'})
    await R.stop()

if __name__ == '__main__':
    asyncio.run(globals()[sys.argv[1]]())
