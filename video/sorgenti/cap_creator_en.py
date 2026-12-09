import asyncio, sys, json
sys.path.insert(0, '/home/claude/video')
from cap_lib import Rec
from cap_utenti import T, ME, base, pin

CREATOR = {'id': 'cr1', 'user_id': ME, 'status': 'attivo', 'nickname': 'Emma Travels', 'slug': 'emma-travels', 'city': 'London',
           'kind': 'travel', 'website': '', 'socials': {'instagram': '@emma.travels'}, 'bio': 'I roam the world and leave my tips where they happen.',
           'followers': {'instagram': 12400}, 'followers_public': True, 'followers_verified': False, 'created_at': '2026-11-20T10:00:00Z'}
LON = {'10 downing street': (51.5034, -0.1276, '10 Downing Street, Westminster, London, England'),
       'tower bridge': (51.5055, -0.0754, 'Tower Bridge, Tower Hamlets, London, England'),
       'trafalgar square': (51.5080, -0.1281, 'Trafalgar Square, Westminster, London, England')}
async def nominatim(route):
    u = route.request.url.lower()
    for k, (la, ln, lab) in LON.items():
        if k.replace(' ', '%20') in u or k.replace(' ', '+') in u:
            return await route.fulfill(status=200, content_type='application/json', body=json.dumps([{'lat': str(la), 'lon': str(ln), 'display_name': lab}]))
    return await route.fulfill(status=200, content_type='application/json', body='[]')

async def creator_en():
    pins = [pin('g1', .002, .003, 'My favourite coffee', 'At the counter', 'I have breakfast here every morning: try the pastries.', owner=ME),
            pin('g2', -.002, .004, 'The secret viewpoint', 'Under the cross', 'The best sunset in the city.', owner=ME)]
    R = Rec('/home/claude/video/creator_en')
    await R.start(base(contents=pins, extra={'creators': [CREATOR]}), T, lang='en', loc='en-GB')
    await R.pg.add_init_script("localStorage.setItem('ubi_lang_set','1'); localStorage.setItem('ubi_lang','en');")
    await R.pg.route('**/nominatim.openstreetmap.org/**', nominatim)
    R.tl.append({'t': 'title', 'title': 'Ubi for creators', 'sub': 'Your space and the swarm', 'dur': 2.6, 'icon': '⭐', 'eyebrow': 'UBI · HOW IT WORKS'})
    R.caption(1, 'From the home screen tap «Creator area»')
    await R.go('#/', wait=1800)
    await R.tap('#crbtn', after=1500)
    await R.still(2.4)
    await R.pg.evaluate("window.scrollBy(0,500)"); await R.pg.wait_for_timeout(400)
    R.caption(2, 'Visits, opens and new sign-ups you bring')
    await R.still(2.6)
    R.caption(3, 'Your creator space is active')
    await R.go('#/creator', wait=1800)
    await R.still(2.6)
    R.caption(4, 'You get a public page: put it in your bio')
    await R.go('#/creator/emma-travels', wait=1500)
    await R.still(3.0)
    R.caption(5, 'The swarm: the same pin in many places')
    await R.go('#/sciame', wait=1800)
    await R.still(3.0)
    R.caption(6, 'Pick the template pin and name your swarm')
    await R.pg.evaluate("document.querySelector('#swtpl').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(300)
    await R.still(1.8)
    await R.type('#swname', 'December', chunks=3, dur=0.35)
    await R.type('#swlab', 'Featured', chunks=2, dur=0.35)
    R.caption(7, 'Paste the addresses, one per line')
    await R.pg.evaluate("document.querySelector('#swpts').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(300)
    await R.type('#swpts', '10 Downing Street, London\nTower Bridge, London\nTrafalgar Square, London', chunks=3, dur=0.45)
    R.caption(8, 'Check the places, then create the pins')
    await R.tap('#swcheck', after=1500)
    await R.pg.wait_for_selector('#swgo', timeout=20000); await R.pg.wait_for_timeout(500)
    await R.pg.evaluate("document.querySelector('#swlist').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(300)
    await R.still(2.8)
    await R.tap('#swgo', after=2500)
    R.caption(9, 'Label, change content and numbers for each swarm')
    await R.pg.evaluate("document.querySelector('#swall').scrollIntoView({block:'start'})"); await R.pg.wait_for_timeout(500)
    await R.still(3.0)
    await R.tap('[data-sw="num"]', after=1200)
    await R.still(2.8)
    R.tl.append({'t': 'outro', 'dur': 4.0, 'consumer': True, 'title': 'Your space, your places', 'sub': 'Apply on ubipin.it, tap «Creator».', 'qrlabel': 'Open Ubi', 'foot': 'Free, from your phone browser'})
    await R.stop()

if __name__ == '__main__':
    asyncio.run(globals()[sys.argv[1]]())
