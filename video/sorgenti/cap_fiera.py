# Video FIERE: come funziona per l'ente fiera e per gli espositori (Cruscotto con stand)
import asyncio, sys
sys.path.insert(0, '/home/claude/video')
from cap_lib import Rec
G = (45.6905, 9.8012); U = 'u_ente'
def db():
    b = lambda i, n, k, tok, pin, par=None: {'id': i, 'name': n, 'kind': k, 'parent_id': par, 'address': 'Quartiere fieristico', 'enabled': True, 'hide_campaigns': True, 'cashier_token': tok, 'pin': pin, 'lat': G[0], 'lng': G[1]}
    return {'user': {'id': U, 'email': 'ente@esempio.it'}, 'admin': False, 'accounts': {}, 'unlocks': [], 'contents': [], 'book': {},
            'profiles': {U: {'display_name': 'Fiera', 'privacy_version': '2026-11-16b'}},
            'biz': [b('f0', 'Fiera di Primavera', 'fiera', 'FIERA1', '4821'),
                    b('f1', 'Stand 12 · Cantina Rossi', 'fiera', 'STAND12', '3377', 'f0'),
                    b('f2', 'Stand 27 · Pane e Forno', 'fiera', 'STAND27', '5590', 'f0'),
                    b('f3', 'Stand 31 · Ceramiche Lia', 'fiera', 'STAND31', '6014', 'f0')],
            'items': [], 'camps': [], 'gifts': [], 'members': []}
async def entra(R, tok, pin, cap):
    R.caption(*cap)
    await R.go('#/cassa/' + tok, wait=1500); await R.still(1.2)
    await R.type('#cpin', pin, chunks=2, dur=0.3)
    await R.tap('#cgo', after=1500)
    try: await R.tap('#clinkno', after=700)
    except Exception: pass
async def fiera():
    R = Rec('/home/claude/video/fiera'); await R.start(db(), G)
    R.tl.append({'t': 'title', 'title': 'Ubi alla fiera', 'sub': 'Per l\'ente fiera e per gli espositori', 'dur': 2.6, 'icon': '🎪'})
    R.tl.append({'t': 'title', 'title': 'Parte 1: l\'ente fiera', 'sub': 'Una pagina con i numeri di tutta la fiera', 'dur': 2.2, 'icon': '🏛️'})
    await entra(R, 'FIERA1', '4821', (1, 'Ricevi il link del Cruscotto: scrivi il PIN'))
    R.caption(2, 'Il Cruscotto mostra i numeri di tutta la fiera')
    await R.still(2.6)
    R.caption(3, 'Più in basso: i numeri di ogni stand')
    await R.pg.evaluate("document.querySelector('#csubs').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(500)
    await R.still(3.2)
    R.caption(4, 'Vedi quali stand attirano più visite')
    await R.still(2.6)
    R.caption(5, 'I dati servono per gli sponsor e per la prossima edizione')
    await R.still(2.4)
    R.tl.append({'t': 'title', 'title': 'Parte 2: gli espositori', 'sub': 'Ogni stand ha il suo Cruscotto', 'dur': 2.2, 'icon': '🧑‍🍳'})
    await entra(R, 'STAND27', '5590', (6, 'L\'espositore riceve il suo link e il suo PIN'))
    R.caption(7, 'Vede solo i numeri del proprio stand')
    await R.still(2.8)
    R.caption(8, 'Con «Report mensile» scarica il PDF da mostrare ai clienti')
    await R.pg.evaluate("document.querySelector('#crep, [id*=rep]')?.scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(400)
    await R.still(3.0)
    R.tl.append({'t': 'outro', 'dur': 3.6, 'plain': True, 'icon': '✅', 'title': 'La tua fiera, con Ubi', 'sub': 'Scrivici su WhatsApp: 351 666 1495'})
    await R.stop()
if __name__ == '__main__':
    asyncio.run(globals()[sys.argv[1]]())
