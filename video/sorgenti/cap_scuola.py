import asyncio, sys, hashlib
sys.path.insert(0,'/home/claude/video')
from cap_lib import Rec
H=lambda s: hashlib.sha256(s.encode()).hexdigest()
O='u_o'; BASE=(45.9200,9.9500)
NAMES=['Atrio','Grande albero','Fontana','Orto','Campo da calcio']
ANS=['','tiglio','zampillo','basilico','rete']
BODY=['Regole: restate nella scuola. Indovinello: «Quanti furono i re di Roma? Cerca quel cartellino sul grande albero.»',
 'Bravi! «Quante sono le Muse? Cerca il cartellino alla fontana.»','Avanti! «Quanti sono i pianeti? Cerca il cartellino all\'orto.»','Ottimo! «In quale secolo cadde l\'Impero romano d\'Occidente? Cartellino al campo da calcio.»','Ce l\'hai fatta! Mostra il codice al docente.']
def st(i):
  return {'id':f'hc{i}','share_slug':f'c{i}','owner_id':O,'title':f'Tappa {i}: {NAMES[i-1]}','hint':'Cerca il forziere nel punto indicato','media_type':'text','media_path':None,'external_url':None,'lat':BASE[0]+0.0002*i,'lng':BASE[1]+0.0003*(i%3),'unlock_radius_m':25,'visibility':'public','recipients':[],'password_hash':H(ANS[i-1]) if ANS[i-1] else None,'text_body':BODY[i-1],'tags':['caccia al tesoro'],'created_at':'2026-12-01T10:00:00Z','hunt_id':'H2','hunt_step':i,'hunt_title':'Caccia della cultura 3A'}
db={'user':{'id':O,'email':'p@x.it'},'accounts':{},'unlocks':[],
 'profiles':{O:{'display_name':'Prof. Rossi','privacy_version':'2026-11-16b'}},
 'hunts':[{'id':'H2','owner_id':O,'title':'Caccia della cultura 3A','prize':'Un 8 sull\'interrogazione di storia','max_winners':30}],
 'contents':[st(i) for i in range(1,6)]}
async def main():
  R=Rec('/home/claude/video/scuola'); await R.start(db, BASE)
  R.tl.append({'t':'title','title':'Caccia al tesoro a scuola','sub':'Come la crea il docente','dur':2.8,'icon':'🗺️'})
  R.caption(1,'Profilo, «Le mie cacce»: dai un nome alla caccia')
  await R.go('#/cacce', wait=1600)
  await R.pg.evaluate("document.querySelector('#hf').scrollIntoView({block:'start'})"); await R.pg.wait_for_timeout(300)
  await R.type('#ht','Caccia della cultura 3A',chunks=4,dur=.4)
  R.caption(2,'Il regalo può essere un voto')
  await R.type('#hp','Un 8 sull\'interrogazione di storia',chunks=4,dur=.4)
  await R.pg.fill('#hm','30'); await R.still(2.2)
  R.caption(3,'Tocca «Crea la caccia»')
  await R.tap('#hf button[type=submit]', after=1500)
  await R.still(2.2)
  R.caption(4,'Tocca «Aggiungi la tappa 1»: sei davanti all\'ingresso')
  await R.tap('a[href^="#/new/caccia-"]', after=1800)
  await R.tap('#kind button[data-k=text]', after=500)
  R.caption(5,'Scegli «Testo» e scrivi le regole e il primo indovinello')
  await R.type('#txt','Regole: restate nella scuola. «Quanti furono i re di Roma?»',chunks=4,dur=.4)
  await R.pg.evaluate("document.querySelector('#title').scrollIntoView({block:'center'})")
  await R.type('#title','Tappa 1: Atrio',chunks=3,dur=.3)
  R.caption(6,'Dalla tappa 2 scrivi la risposta all\'indovinello')
  await R.go('#/caccia/H2', wait=1500)
  await R.tap('a[href^="#/c/c2"]', after=1500)
  await R.still(2.2)
  R.caption(7,'La risposta è una sola parola: maiuscole e accenti non contano')
  await R.go('#/c/c2', wait=1500)
  await R.pg.evaluate("[...document.querySelectorAll('button,a')].find(b=>/Modifica/.test(b.textContent))?.click()"); await R.pg.wait_for_timeout(1500)
  await R.pg.evaluate("document.querySelector('#pwd')&&document.querySelector('#pwd').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(400)
  await R.type('#pwd','tiglio',chunks=2,dur=.4); await R.still(2.6)
  R.caption(8,'Per cambiare una domanda: Modifica. La posizione resta quella')
  await R.pg.evaluate("document.querySelector('#coords')&&document.querySelector('#coords').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(400)
  await R.still(2.8)
  R.caption(9,'La caccia pronta: 5 tappe sulla mappa')
  await R.go('#/caccia/H2', wait=1700); await R.still(3.0)
  R.caption(10,'Condividi il link della tappa 1 con la classe')
  await R.pg.evaluate("document.querySelector('.share, #pinshare, [data-share]')&&0; window.scrollBy(0,520)"); await R.pg.wait_for_timeout(400); await R.still(2.6)
  R.caption(11,'Alla fine verifichi il codice: è il voto dello studente')
  await R.pg.evaluate("document.querySelector('#code').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(400)
  await R.type('#code','A1B2C3',chunks=2,dur=.4); await R.still(2.8)
  R.tl.append({'t':'outro','dur':4.5})
  await R.stop()
asyncio.run(main())
