import asyncio, sys
sys.path.insert(0,'/home/claude/video')
from cap_lib import Rec
U='u_u'; O='u_o'
T=(45.6983,9.6773)
def pin(slug,dlat,dlng,title,hint,body,tags):
  return {'id':'p'+slug,'share_slug':slug,'owner_id':O,'title':title,'hint':hint,'media_type':'text','media_path':None,'external_url':None,'lat':T[0]+dlat,'lng':T[1]+dlng,'unlock_radius_m':15,'visibility':'public','recipients':[],'password_hash':None,'text_body':body,'tags':tags,'created_at':'2026-11-10T10:00:00Z'}
P1=(0.00012,0.00005); P2=(0.00032,0.00020); P3=(0.00050,0.00040)
db={'user':{'id':U,'email':'u@x.it'},'accounts':{},'unlocks':[],
 'profiles':{U:{'display_name':'Giorgio','privacy_version':'2026-11-16b'},O:{'display_name':'Museo Civico','privacy_version':'2026-11-16b'}},
 'contents':[pin('m1',*P1,'Sala 1 · Il ritratto del fondatore','Davanti al grande quadro, sulla parete di fondo','Il museo nasce nel 1887 dalla collezione di un solo uomo. Guarda le sue mani: nel ritratto tiene una lettera mai aperta. La storia di quella lettera è nella sala accanto.',['museo']),
   pin('m2',*P2,'Sala 2 · La stanza degli orologi','Fermati vicino alla grande vetrina centrale','Sono tutti fermi alla stessa ora: le 11:42. Il custode racconta perché, e dove trovare la lettera.',['museo']),
   pin('m3',*P3,'Sala 3 · Il segreto del quadro','Ultima sala, accanto alla finestra','Il restauro del 2019 ha rivelato un secondo volto sotto la vernice. Qui trovi il video del restauro e la voce della restauratrice.',['museo'])]}
def at(p,dm=0): return (T[0]+p[0]-dm/111320, T[1]+p[1])
async def setpos(R,pos):
  await R.ctx.set_geolocation({'latitude':pos[0],'longitude':pos[1],'accuracy':8}); await R.pg.wait_for_timeout(1300)
async def room(R, slug, pos, cap_walk, cap_open):
  R.caption(*cap_walk)
  await R.go('#/c/'+slug, wait=1800); await R.still(2.0)
  await setpos(R, at(pos, 12)); await R.still(1.0)
  await setpos(R, at(pos)); 
  R.caption(*cap_open)
  await R.pg.evaluate("document.querySelector('#unlock').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(300)
  await R.tap('#unlock', after=1500)
  await R.pg.evaluate("window.scrollTo(0,0)"); await R.pg.wait_for_timeout(300)
  await R.still(2.8)
async def main():
  R=Rec('/home/claude/video/museo'); await R.start(db, at((0,0),90))
  R.tl.append({'t':'title','title':'Ubi pin in un museo','sub':'Un percorso nelle sale, un pin per ogni opera','dur':2.6,'icon':'🏛️'})
  R.caption(1,'Entri nel museo: le sale sono sulla mappa')
  await R.go('#/', wait=2200)
  await R.pg.evaluate("document.querySelector('#hmap').scrollIntoView({block:'center'})"); await R.pg.wait_for_timeout(400)
  await R.still(2.2)
  await setpos(R, at((0,0)))
  await room(R,'m1',P1,(2,'Sala 1: apri il pin del ritratto'),(3,'Sei davanti all\'opera: tocca «Sblocca qui»'))
  await room(R,'m2',P2,(4,'Passi alla Sala 2: nuovo pin'),(5,'Si apre la storia, solo qui'))
  await room(R,'m3',P3,(6,'Ultima sala: il segreto del quadro'),(7,'Video, voce del curatore e curiosità'))
  R.tl.append({'t':'outro','dur':4.0,'consumer':True,'title':'Il tuo museo, con Ubi','sub':'Un percorso da vivere sala dopo sala. Scrivici su ubipin.it'})
  await R.stop()
asyncio.run(main())
