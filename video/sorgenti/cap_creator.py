import asyncio, sys, json
sys.path.insert(0, '/home/claude/video')
from cap_lib import Rec
from cap_utenti import T, ME, base, pin

CREATOR = {'id': 'cr1', 'user_id': ME, 'status': 'attivo', 'nickname': 'Giulia Viaggia', 'slug': 'giulia-viaggia', 'city': 'Bergamo',
           'kind': 'travel', 'website': '', 'socials': {'instagram': '@giulia.viaggia'}, 'bio': 'Giro l\'Italia e lascio i miei consigli nei luoghi.',
           'followers': {'instagram': 12400}, 'followers_public': True, 'followers_verified': False, 'created_at': '2026-11-20T10:00:00Z'}

async def creator():
    pins = [pin('g1', .002, .003, 'Il mio caffè preferito', 'Al bancone', 'Qui faccio colazione ogni mattina: prova la brioche.', owner=ME),
            pin('g2', -.002, .004, 'Il belvedere segreto', 'Sotto la croce', 'Il tramonto più bello della città.', owner=ME)]
    R = Rec('/home/claude/video/creator')
    await R.start(base(contents=pins, extra={'creators': [CREATOR]}), T)
    R.tl.append({'t': 'title', 'title': 'Ubi per i creator', 'sub': 'Il tuo spazio e lo sciame', 'dur': 2.6, 'icon': '⭐'})
    R.caption(1, 'Dalla home tocca «Area creator»: il tuo cruscotto')
    await R.go('#/', wait=1800)
    await R.tap('#crbtn', after=1500)
    await R.still(2.4)
    await R.pg.evaluate("window.scrollBy(0,500)"); await R.pg.wait_for_timeout(400)
    R.caption(2, 'Visite, aperture e nuovi iscritti portati da te')
    await R.still(2.6)
    R.caption(3, 'Il tuo spazio creator è attivo')
    await R.go('#/creator', wait=1800)
    await R.still(2.6)
    R.caption(4, 'Hai una pagina pubblica: mettila nella bio')
    await R.go('#/creator/giulia-viaggia', wait=1500)
    await R.still(3.0)
    R.caption(5, 'Lo sciame: lo stesso pin in tanti luoghi')
    await R.go('#/sciame', wait=1800)
    await R.still(3.0)
    R.caption(6, 'Scegli il pin modello e dai un nome allo sciame')
    await R.pg.evaluate("document.querySelector('#swtpl').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(300)
    await R.still(1.8)
    await R.type('#swname', 'Dicembre', chunks=3, dur=0.35)
    await R.type('#swlab', 'In evidenza', chunks=2, dur=0.35)
    R.caption(7, 'Incolla i luoghi, uno per riga')
    await R.pg.evaluate("document.querySelector('#swpts').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(300)
    await R.type('#swpts', '45.6983, 9.6773\n45.6950, 9.6700\n45.7041, 9.6620', chunks=3, dur=0.45)
    R.caption(8, 'Controlla i luoghi, poi crea i pin')
    await R.tap('#swcheck', after=2200)
    await R.pg.evaluate("document.querySelector('#swlist').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(300)
    await R.still(2.6)
    await R.tap('#swgo', after=2500)
    R.caption(9, 'Etichetta, cambio contenuto e numeri per ogni sciame')
    await R.pg.evaluate("document.querySelector('#swall').scrollIntoView({block:'start'})"); await R.pg.wait_for_timeout(500)
    await R.still(3.0)
    await R.tap('[data-sw="num"]', after=1200)
    await R.still(2.8)
    R.tl.append({'t': 'outro', 'dur': 4.0, 'consumer': True, 'title': 'Il tuo spazio, i tuoi luoghi', 'sub': 'Candidati su ubipin.it, tocca «Creator».'})
    await R.stop()

if __name__ == '__main__':
    asyncio.run(globals()[sys.argv[1]]())
