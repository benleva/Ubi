#!/usr/bin/env python3
"""Genera il blog statico di ubipin.it (cartella blog/), sitemap.xml e robots.txt.
Uso: python3 strumenti/blog.py   (dalla radice del repository)
Aggiungere un articolo = aggiungere una voce in ARTICLES; le sezioni senza articoli restano 'noindex' e fuori dalla sitemap."""
import html, json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
BASE = 'https://ubipin.it'
TODAY = '2026-12-09'
E = html.escape

SECTIONS = {
 'percorsi': dict(name='Percorsi', emoji='🐚', color='#1565c0', color2='#2a7fd6', title='Percorsi a tappe su Ubi: Cammino e Via Francigena',
   desc='I percorsi a tappe di Ubi: Cammino di Santiago, Via Francigena e i prossimi. Ogni tappa si apre sul posto e il percorso passa su Google Maps.',
   intro='Cammini, vie storiche e itinerari a tappe: ogni tappa sulla mappa si sblocca solo arrivando sul posto, e da lì il percorso continua su Google Maps.'),
 'creator': dict(name='Creator', emoji='⭐', color='#e8743b', color2='#f29a63', title='Creator su Ubi: funzioni gratuite e storie dei creator',
   desc='Come usare Ubi se crei contenuti: pagina pubblica, cruscotto con i numeri e sciame di pin. Funzioni gratuite per un numero limitato di creator.',
   intro='Per chi crea contenuti: come usare Ubi, cosa include lo spazio creator e le storie di chi lo usa.'),
 'food-bar': dict(name='Food e Bar', emoji='☕', color='#8d6e63', color2='#b08968', title='Food e Bar partner di Ubi: recensioni e novità',
   desc='Recensioni di food blogger e presentazione dei bar e dei locali che diventano partner di Ubi con i regali sul posto.',
   intro='Recensioni di food blogger, nuovi bar e locali partner: dove un regalo su Ubi si ritira davvero al banco.'),
 'guide': dict(name='Guide e novità', emoji='📘', color='#2e7d4f', color2='#4caf78', title='Guide e novità di Ubi: come usare l\'app',
   desc='Spiegazioni, guide passo passo e novità di Ubi, l\'app italiana per lasciare foto, video e messaggi che si aprono solo sul posto.',
   intro='Spiegazioni passo passo e novità: come usare Ubi al meglio.'),
}

ARTICLES = [
 dict(section='percorsi', slug='cammino-di-santiago', date=TODAY,
  title='Cammino di Santiago su Ubi: 7 tappe da Roncisvalle',
  desc='Il Cammino Francese su Ubi: 7 tappe da Roncisvalle a Santiago, ognuna con la sua storia. Si apre sul posto e il percorso va su Google Maps.',
  h1='Cammino di Santiago su Ubi: 7 tappe del Cammino Francese',
  lead='Sette tappe sulla mappa, da Roncisvalle a Santiago di Compostela. In ognuna, arrivando sul posto, si apre una scheda con la storia del luogo.',
  emoji='🐚', cta=('Apri il percorso su Ubi', '/#/percorso/cammino-santiago'),
  body='''
<h2>Come funziona</h2>
<ul><li><b>Ogni tappa si apre solo sul posto</b>, entro 150 metri dal punto.</li>
<li><b>Puoi partire da qualsiasi tappa</b>: dopo averne sbloccata una trovi il pulsante «Apri il percorso su Google Maps» che porta alle tappe successive, fino a Santiago.</li>
<li><b>Ogni tappa ha il suo numero</b> sulla mappa, da 1 a 7.</li></ul>
<h2>Le sette tappe</h2>
<ol class="tappe">
<li><b>Roncisvalle</b> (Navarra). Il valico dei Pirenei dove di solito arriva la prima tappa spagnola; nel 778 qui fu sconfitta la retroguardia di Carlo Magno.</li>
<li><b>Pamplona</b> (Navarra). La prima grande città del Camino Francés, con la cattedrale gotica e le lunghe mura.</li>
<li><b>Burgos</b> (Castiglia e León). Cattedrale gotica, patrimonio UNESCO dal 1984.</li>
<li><b>León</b> (Castiglia e León). Una cattedrale considerata un capolavoro del gotico maturo spagnolo.</li>
<li><b>O Cebreiro</b> (Galizia). A 1293 metri, la porta della Galizia, con le antiche pallozas di pietra.</li>
<li><b>Sarria</b> (Galizia). Da qui mancano circa 100 km a Santiago, il minimo per ottenere la Compostela.</li>
<li><b>Santiago di Compostela</b> (Galizia). La meta: nella cattedrale si venerano le reliquie di san Giacomo.</li></ol>
<div class="callout"><b>📸 Hai fatto il Cammino?</b> Rispondi al pin di una tappa e lascia il tuo video o la tua foto: aiuti chi cammina dopo di te. Le foto per ora arrivano dalla comunità.</div>
<p class="fonte">Fonte dei testi sulle tappe: Wikipedia in italiano, riassunti. Le posizioni sulla mappa sono indicative.</p>''',
  related=['via-francigena', 'creator-su-ubi']),
 dict(section='percorsi', slug='via-francigena', date=TODAY,
  title='Via Francigena su Ubi: 8 tappe da Aosta a Roma',
  desc='Il tratto italiano della Via Francigena su Ubi: 8 tappe da Aosta a Roma con la storia di ogni luogo. Si apre sul posto, con il percorso su Google Maps.',
  h1='Via Francigena su Ubi: 8 tappe da Aosta a Roma',
  lead='Il tratto italiano della Via Francigena, da Aosta a Piazza San Pietro, in otto tappe sulla mappa. Ogni tappa racconta la storia del luogo e si apre solo arrivando.',
  emoji='🥾', cta=('Apri il percorso su Ubi', '/#/percorso/via-francigena'),
  body='''
<h2>Come funziona</h2>
<ul><li><b>Ogni tappa si apre solo sul posto</b>, entro 150 metri dal punto.</li>
<li><b>Parti da dove vuoi</b>: sbloccata una tappa, il pulsante «Apri il percorso su Google Maps» porta alle successive fino a Roma.</li>
<li><b>Rispondi al pin</b> e lascia il tuo video o la tua foto della tappa.</li></ul>
<h2>Le otto tappe</h2>
<ol class="tappe">
<li><b>Aosta</b>. La città romana all'incrocio delle vie dei San Bernardo, con Porta Pretoria e Arco di Augusto.</li>
<li><b>Vercelli</b>. Dove si incontrano i percorsi da Torino e dal Gran San Bernardo; la Basilica di Sant'Andrea è del 1219-1227.</li>
<li><b>Pavia</b>. Sul Ticino, capitale del Regno longobardo dal 572 per due secoli.</li>
<li><b>Piacenza</b>. Sulla riva destra del Po; Piazza Cavalli ha le statue equestri dei Farnese.</li>
<li><b>Lucca</b>. Il Volto Santo nella cattedrale di San Martino e le mura rinascimentali di circa 4,2 km.</li>
<li><b>San Gimignano</b>. Le torri medievali e il centro storico UNESCO dal 1990.</li>
<li><b>Siena</b>. Piazza del Campo, dove si corre il Palio; centro storico UNESCO dal 1995.</li>
<li><b>Roma</b>. La meta: Piazza San Pietro, disegnata da Bernini nel Seicento.</li></ol>
<div class="callout"><b>📸 Sei stato qui?</b> Rispondi al pin e lascia il tuo video o la tua foto: aiuti chi cammina dopo di te.</div>
<p class="fonte">Fonte dei testi sulle tappe: Wikipedia in italiano, riassunti. Il tratto italiano misura circa 2.074 km. Le posizioni sulla mappa sono indicative.</p>''',
  related=['cammino-di-santiago', 'creator-su-ubi']),
 dict(section='creator', slug='creator-su-ubi', date=TODAY,
  title='Creator su Ubi: spazio gratuito per creare e crescere',
  desc='Sei un creator? Su Ubi trovi gratis, per un numero limitato di creator, pagina pubblica, cruscotto con i numeri e sciame di pin. Candidati dall\'app.',
  h1='Creator su Ubi: spazio gratuito per un numero limitato di creator',
  lead='Ubi lega i tuoi contenuti ai luoghi: chi ti segue li apre arrivando sul posto. Per un numero limitato di creator le funzioni avanzate sono gratuite.',
  emoji='⭐', cta=('Candidati come creator', '/#/creator'),
  body='''
<h2>Cosa include lo spazio creator</h2>
<ul><li><b>Una pagina pubblica tutta tua</b>, da mettere nella bio dei social.</li>
<li><b>Il cruscotto</b>: visite, aperture dei link e nuovi iscritti portati da te.</li>
<li><b>Lo sciame</b>: lo stesso pin copiato in tanti luoghi con un solo comando, con etichetta, date e numeri per ogni sciame.</li></ul>
<h2>Come funziona un pin</h2>
<p>Lasci una foto, un video, un audio o un messaggio in un punto preciso della mappa. Chi ti segue lo apre soltanto arrivando sul posto. Puoi aggiungere un link e vedere quante persone lo aprono.</p>
<h2>Come candidarti</h2>
<ol><li>Apri <b>ubipin.it</b> dal browser del telefono: non serve installare nulla.</li>
<li>Tocca <b>Creator</b> nella home e compila la candidatura.</li>
<li>Ti rispondiamo noi: gli spazi sono limitati e li attiviamo uno per uno.</li></ol>
<div class="callout"><b>Gratis, per ora.</b> Le funzioni avanzate per creator sono offerte gratuitamente a un numero limitato di creator.</div>''',
  related=['cammino-di-santiago', 'via-francigena']),

 dict(section='food-bar', slug='bar-smile-ardesio', date=TODAY, cover='/blog/img/smile-smashburger.jpg',
  title='Bar Smile Ardesio: smashburger, birra alla spina e sport',
  desc='Bar Smile ad Ardesio: smashburger grandi con salsa della casa, birra alla spina (lager e IPA), maxi schermo per lo sport e punto di partenza per le cacce al tesoro Ubi.',
  h1='Bar Smile, Ardesio: non solo aperitivi, ma smashburger e birra alla spina',
  lead='Cucina espressa, birra alla spina, musica e allegria: il Bar Smile è un punto di riferimento ad Ardesio e per tutta la Valle.',
  emoji='🍔', cta=('Scopri le cacce al tesoro Ubi', '/#/faq'),
  body='''
<h2>Non solo bar, non solo aperitivi</h2>
<p>Al Bar Smile ad Ardesio si viene per bere qualcosa, ma anche per <b>mangiare bene</b>: la cucina è espressa, preparata al momento. Il piatto da provare sono gli <b>smashburger</b>, buonissimi e di grandi dimensioni, serviti con la <b>salsa della casa</b>.</p>
<h2>Una buona birra alla spina</h2>
<p>Per accompagnare il pasto c'è la birra alla spina, tra una <b>lager chiara</b> e una <b>IPA aromatica</b>. Chi preferisce il vino trova anche un buon bicchiere: un pasto caldo e qualcosa di buono da bere, in compagnia.</p>
<figure class="vert"><img src="/blog/img/smile-birra-dritta.jpg" alt="Pinta di birra chiara alla spina su un tavolo di legno" loading="lazy"><figcaption>Birra chiara alla spina.</figcaption></figure>
<h2>Un luogo d'incontro</h2>
<p>Il Bar Smile è un posto dove fermarsi con gli amici: buona musica, l'allegria del personale e un'atmosfera giovane, per tutte le menti che hanno voglia di stare in compagnia. Gli appassionati di sport possono seguire gli eventi sul <b>maxi schermo</b>.</p>
<figure><img src="/blog/img/smile-cappello-ny.jpg" alt="Pinta di birra e un cappellino sul tavolo all'aperto, con uno schermo sullo sfondo" loading="lazy"><figcaption>Un tavolo all'aperto, una birra e lo schermo per lo sport.</figcaption></figure>
<h2>Per chi passa da Ardesio</h2>
<ul><li><b>Sportivi e appassionati di sport</b>, che trovano un punto di ritrovo in tutta la Valle.</li>
<li><b>Camminatori di montagna</b>, per un pasto caldo prima o dopo l'escursione.</li>
<li><b>Visitatori della cittadina</b>, per una pausa con i sapori di una cucina espressa.</li>
<li><b>Giovani e giovani dentro</b>, per musica, compagnia e allegria.</li></ul>
<figure><img src="/blog/img/smile-hamburger-lattuga.jpg" alt="Hamburger con lattuga fresca e stecchino, con una birra sullo sfondo" loading="lazy"><figcaption>Burger e birra: il classico della casa.</figcaption></figure>
<h2>Con Ubi: partenza o arrivo di una caccia al tesoro</h2>
<p>Il Bar Smile è anche un punto di partenza o di arrivo delle <b>cacce al tesoro Ubi</b>: si segue la mappa, si aprono i pin solo sul posto e al banco si ritira il premio. Un modo divertente per scoprire Ardesio e per ritrovarsi al bar.</p>
<div class="callout"><b>Dove:</b> Bar Smile, Ardesio (Valle Seriana, Bergamo). Per orari e disponibilità dei piatti, chiedi direttamente al bar.</div>
<p class="fonte">Articolo di presentazione, scritto con il titolare di Ubi. Se sei un locale e vuoi comparire nel blog, scrivi a info@ubipin.it.</p>''',
  related=['ardesio-alta-val-seriana', 'come-funziona-ubi']),

 dict(section='guide', slug='ardesio-alta-val-seriana', date=TODAY, emoji='🏔️',
  title='Ardesio e Alta Val Seriana: cosa vedere e dove fermarsi',
  desc='Ardesio, Bandiera Arancione del Touring Club, e l\'Alta Val Seriana: Cascate del Serio, Clusone, miniere di Gorno e sentieri. Cosa vedere e dove fare una pausa.',
  h1='Ardesio e l\'Alta Val Seriana: cosa vedere e dove fermarsi',
  lead='Un borgo di montagna con tradizioni vive, cascate da record e sentieri: Ardesio è un buon punto di partenza per scoprire l\'Alta Valle.',
  cta=('Apri la mappa di Ubi', '/'),
  body='''
<h2>Ardesio, borgo di montagna</h2>
<p>Ardesio si trova in alta Val Seriana, sulla sponda sinistra del fiume Serio, nelle Alpi Orobie. È un borgo che ha mantenuto la sua autenticità e un forte legame con le tradizioni, tanto da essere stato premiato con la <b>Bandiera Arancione</b> del Touring Club Italiano. Tra i luoghi da vedere c'è il Santuario della Madonna delle Grazie.</p>
<p>Il paese è anche un punto di partenza per le valli laterali, con escursioni tra boschi, pascoli e baite.</p>
<h2>Le Cascate del Serio</h2>
<p>A Valbondione, poco più su lungo la valle, le Cascate del Serio saltano per <b>315 metri in tre balzi</b> e sono indicate tra le più alte d'Italia. Si vedono a piena portata solo poche volte all'anno, di solito da giugno a ottobre, quando la diga a monte apre le paratie: le date cambiano ogni anno, quindi controlla il calendario ufficiale prima di partire. Si arriva solo a piedi, lungo i sentieri del CAI.</p>
<h2>Altre tappe nella valle</h2>
<ul><li><b>Clusone</b>: l'Orologio Planetario e la Danza Macabra.</li>
<li><b>Il passato industriale</b>: i mulini di Cerete, il parco archeologico di Parre, i magli di Ponte Nossa e le miniere di Gorno.</li>
<li><b>Camminate e panorami</b>: dal Rifugio Curò al Barbellino, fino alla Presolana e al Monte Pora.</li></ul>
<h2>Una pausa ad Ardesio</h2>
<p>Dopo una camminata o una giornata in giro per la valle, ad Ardesio c'è il <a href="/blog/food-bar/bar-smile-ardesio/">Bar Smile</a>: smashburger, birra alla spina e, se c'è una partita, il maxi schermo.</p>
<div class="callout"><b>Con Ubi</b> puoi lasciare ai tuoi amici una foto o un messaggio in un punto della valle: si apre solo quando arrivano lì.</div>
<p class="fonte">Fonti: Touring Club Italiano, italia.it, Fondo per l'Ambiente Italiano, guide di viaggio online. Date e aperture possono cambiare: verifica sempre prima di partire.</p>''',
  related=['bar-smile-ardesio', 'come-funziona-ubi']),
 dict(section='guide', slug='come-funziona-ubi', date=TODAY, emoji='📍',
  title='Come funziona Ubi: pin che si aprono solo sul posto',
  desc='Che cos\'è Ubi e come si usa: lascia foto, video o messaggi in un luogo e chi arriva lì li apre. Pin, risposte, cacce al tesoro e regali. Gratis, dal browser.',
  h1='Come funziona Ubi: foto, video e messaggi che si aprono solo sul posto',
  lead='Ubi è l\'app italiana per lasciare un ricordo in un luogo preciso. Chi arriva lì lo apre; chi è lontano vede solo che c\'è.',
  cta=('Apri Ubi', '/'),
  body='''
<h2>L'idea in breve</h2>
<p>Un <b>pin</b> è un contenuto (foto, video, audio o messaggio) legato a un punto della mappa. Lo si apre solo arrivando sul posto: è il luogo a «sbloccarlo».</p>
<h2>Come si usa</h2>
<ol><li><b>Apri ubipin.it</b> dal browser del telefono: non serve installare nulla.</li>
<li><b>Lascia un pin</b> dove ti trovi: scegli cosa mettere, chi può vederlo e, se vuoi, aggiungi un link.</li>
<li><b>Chi arriva sul posto lo apre</b> e può rispondere con una foto o un video.</li></ol>
<h2>Cosa puoi farci</h2>
<ul><li><b>Cacce al tesoro</b>: una serie di pin da trovare uno dopo l'altro, con un premio finale.</li>
<li><b>Regali sul posto</b>: i locali possono offrire un regalo da ritirare al banco.</li>
<li><b>Percorsi a tappe</b>, come il <a href="/blog/percorsi/cammino-di-santiago/">Cammino di Santiago</a> e la <a href="/blog/percorsi/via-francigena/">Via Francigena</a>.</li>
<li><b>Spazio creator</b>: per chi crea contenuti, <a href="/blog/creator/creator-su-ubi/">scopri come funziona</a>.</li></ul>
<div class="callout"><b>Sicurezza:</b> Ubi non sostituisce i soccorsi. In caso di emergenza chiama subito il 112.</div>''',
  related=['cammino-di-santiago', 'bar-smile-ardesio']),
]

# ---------- grafica ----------
CSS = '''
:root{--brand:#1f3a5f;--brand2:#2c4f80;--accent:#e8743b;--bg:#f6f3ee;--ink:#1d2433;--mut:#5b6474;--card:#fff;--r:18px}
*{box-sizing:border-box}html{scroll-behavior:smooth}
body{margin:0;font:17px/1.65 system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;color:var(--ink);background:var(--bg);-webkit-text-size-adjust:100%}
img{max-width:100%;height:auto}a{color:var(--brand)}a:focus-visible,.btn:focus-visible{outline:3px solid var(--accent);outline-offset:2px}
.skip{position:absolute;left:-999px}.skip:focus{left:8px;top:8px;background:#fff;padding:8px 12px;z-index:99}
header.top{background:var(--brand);color:#fff;position:sticky;top:0;z-index:50;box-shadow:0 2px 10px rgba(0,0,0,.18)}
.bar{max-width:1120px;margin:0 auto;display:flex;align-items:center;gap:14px;padding:10px 18px;flex-wrap:wrap}
.brand{display:flex;align-items:center;gap:10px;color:#fff;text-decoration:none;font-weight:800;font-size:22px}.brand img{width:34px;height:34px;border-radius:9px}
.brand small{font-weight:600;font-size:13px;opacity:.8;letter-spacing:.08em;text-transform:uppercase}
nav.m{display:flex;gap:4px;overflow-x:auto;flex:1;scrollbar-width:none;-webkit-overflow-scrolling:touch}nav.m::-webkit-scrollbar{display:none}
nav.m a{color:#fff;text-decoration:none;padding:9px 14px;border-radius:99px;font-weight:600;font-size:15px;white-space:nowrap}
nav.m a:hover,nav.m a[aria-current]{background:rgba(255,255,255,.16)}
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;background:var(--accent);color:#fff;text-decoration:none;font-weight:700;border-radius:99px;padding:13px 24px;min-height:48px;border:0;cursor:pointer}
.btn:hover{filter:brightness(1.07)}.btn.ghost{background:transparent;color:var(--brand);border:2px solid var(--brand)}.btn.sm{padding:9px 18px;min-height:40px;font-size:15px}
.hero{background:linear-gradient(135deg,var(--brand),var(--brand2) 60%,#2a6fb0);color:#fff;padding:64px 18px 72px;position:relative;overflow:hidden}
.hero:after{content:"";position:absolute;right:-60px;top:-60px;width:300px;height:300px;border-radius:50%;background:radial-gradient(var(--accent),transparent 70%);opacity:.35}
.wrap{max-width:1120px;margin:0 auto;padding:0 18px;position:relative;z-index:1}.hero .wrap{padding:0 18px}
.hero h1{font-size:clamp(32px,6vw,56px);line-height:1.1;margin:8px 0 14px;max-width:18ch}.hero p{font-size:clamp(18px,2.4vw,22px);max-width:56ch;margin:0 0 24px;opacity:.95}
.eyebrow{font-weight:700;letter-spacing:.12em;text-transform:uppercase;font-size:13px;color:#ffd2b8}
.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:20px}
.sec{padding:44px 0 8px}.sec h2{font-size:clamp(24px,4vw,32px);margin:0 0 18px}
.card{background:var(--card);border-radius:var(--r);overflow:hidden;box-shadow:0 4px 18px rgba(31,58,95,.10);text-decoration:none;color:inherit;display:flex;flex-direction:column;transition:transform .15s,box-shadow .15s}
a.card:hover{transform:translateY(-3px);box-shadow:0 10px 28px rgba(31,58,95,.18)}
.thumb{height:150px;display:flex;align-items:center;justify-content:center;font-size:68px;color:#fff}
.card .tx{padding:18px 20px 22px;display:flex;flex-direction:column;gap:6px;flex:1}.card h3{margin:0;font-size:20px;line-height:1.25}.card p{margin:0;color:var(--mut);font-size:15.5px}
.tag{font-size:12px;font-weight:800;letter-spacing:.08em;text-transform:uppercase;color:var(--accent)}.more{margin-top:auto;padding-top:10px;font-weight:700;color:var(--brand)}
.crumbs{font-size:14px;color:var(--mut);padding:18px 0 0}.crumbs a{color:var(--mut)}.crumbs span{margin:0 6px}
article.post{max-width:740px;margin:0 auto;padding:8px 18px 20px}
article .head{padding:14px 0 6px}article h1{font-size:clamp(30px,5.5vw,46px);line-height:1.15;margin:6px 0 12px}
.lead{font-size:clamp(19px,2.6vw,22px);color:var(--mut);margin:0 0 18px}.meta{font-size:14px;color:var(--mut)}
.cover{height:clamp(150px,30vw,260px);border-radius:var(--r);display:flex;align-items:center;justify-content:center;font-size:clamp(72px,16vw,120px);color:#fff;margin:14px 0 8px}
article h2{font-size:clamp(24px,4vw,30px);margin:34px 0 8px}article li{margin:7px 0}
.tappe{padding-left:22px}.tappe li{margin:12px 0}
.photo,figure img{width:100%;border-radius:var(--r);display:block;box-shadow:0 4px 18px rgba(31,58,95,.15)}.photo{margin:14px 0 8px}figure{margin:24px 0}figure.vert img{max-width:420px;margin:0 auto}figcaption{font-size:14px;color:var(--mut);margin-top:8px;text-align:center}
.callout{background:#fff;border-left:6px solid var(--accent);border-radius:12px;padding:16px 20px;margin:26px 0;box-shadow:0 2px 12px rgba(31,58,95,.08)}
.fonte{font-size:14px;color:var(--mut)}.cta{background:linear-gradient(135deg,var(--brand),var(--brand2));color:#fff;border-radius:var(--r);padding:28px 24px;text-align:center;margin:34px 0}
.cta h2{margin:0 0 8px;color:#fff;font-size:26px}.cta p{margin:0 0 18px;opacity:.92}
.share{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:8px 0 28px;font-size:15px}
.empty{background:#fff;border-radius:var(--r);padding:30px;text-align:center;box-shadow:0 4px 18px rgba(31,58,95,.10)}
footer.foot{background:var(--brand);color:#dfe6f0;margin-top:56px;padding:34px 18px;font-size:15px}
footer .wrap{display:flex;flex-wrap:wrap;gap:20px 40px;justify-content:space-between}footer a{color:#fff}footer h4{margin:0 0 8px;color:#fff}footer ul{list-style:none;margin:0;padding:0}footer li{margin:4px 0}
.copy{max-width:1120px;margin:22px auto 0;padding:16px 18px 0;border-top:1px solid rgba(255,255,255,.18);font-size:13.5px}
@media(max-width:640px){.bar{gap:8px}.brand{font-size:20px}.btn.top{order:2}.hero{padding:44px 18px 52px}.thumb{height:120px;font-size:54px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important;scroll-behavior:auto!important}}
'''

def url(path): return BASE + path
def secpath(s): return f'/blog/{s}/'
def artpath(a): return f'/blog/{a["section"]}/{a["slug"]}/'
def jsonld(o): return '<script type="application/ld+json">' + json.dumps(o, ensure_ascii=False, separators=(',', ':')) + '</script>'

def head(title, desc, path, ogimg, extra='', robots='index,follow', typ='website'):
    full = url(path)
    return f'''<!doctype html>
<html lang="it"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>{E(title)}</title>
<meta name="description" content="{E(desc)}">
<meta name="robots" content="{robots}">
<link rel="canonical" href="{full}">
<meta name="theme-color" content="#1f3a5f">
<link rel="icon" href="/icon.svg" type="image/svg+xml"><link rel="apple-touch-icon" sizes="180x180" href="/icon-180.png">
<meta property="og:type" content="{typ}"><meta property="og:site_name" content="Ubi · Blog"><meta property="og:locale" content="it_IT">
<meta property="og:title" content="{E(title)}"><meta property="og:description" content="{E(desc)}"><meta property="og:url" content="{full}">
<meta property="og:image" content="{url(ogimg)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:alt" content="{E(title)}">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{E(title)}"><meta name="twitter:description" content="{E(desc)}"><meta name="twitter:image" content="{url(ogimg)}">
{extra}
<style>{CSS}</style></head>'''

def nav(cur=None):
    items = ''.join(f'<a href="{secpath(k)}"{" aria-current=\"page\"" if cur == k else ""}>{v["emoji"]} {E(v["name"])}</a>' for k, v in SECTIONS.items())
    return f'''<body><a class="skip" href="#main">Vai al contenuto</a>
<header class="top"><div class="bar"><a class="brand" href="/blog/"><img src="/icon-192.png" alt="" width="34" height="34"><span>Ubi <small>Blog</small></span></a>
<nav class="m" aria-label="Sezioni del blog">{items}</nav><a class="btn sm top" href="/">Apri Ubi</a></div></header>'''

def foot():
    secs = ''.join(f'<li><a href="{secpath(k)}">{E(v["name"])}</a></li>' for k, v in SECTIONS.items())
    return f'''<footer class="foot"><div class="wrap">
<div><h4>Ubi</h4><p>L'app italiana per lasciare foto, video e messaggi<br>che si aprono solo sul posto.</p><p><a class="btn sm" href="/">Apri l'app</a></p></div>
<div><h4>Blog</h4><ul>{secs}</ul></div>
<div><h4>Contatti</h4><ul><li><a href="https://wa.me/393516661495">WhatsApp 351 666 1495</a></li><li><a href="mailto:info@ubipin.it">info@ubipin.it</a></li><li><a href="/privacy.html">Informativa privacy</a></li></ul></div></div>
<div class="copy">© 2026 Andrea Pernarcic. Tutti i diritti riservati. Ubi™</div></footer></body></html>'''

def crumbs(items):
    h = ' <span>›</span> '.join(f'<a href="{p}">{E(n)}</a>' if p else E(n) for n, p in items)
    ld = jsonld({'@context': 'https://schema.org', '@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': i + 1, 'name': n, 'item': url(p) if p else None} for i, (n, p) in enumerate(items)]})
    ld = ld.replace(',"item":null', '')
    return f'<nav class="crumbs wrap" aria-label="Percorso di navigazione">{h}</nav>', ld

def card(a):
    s = SECTIONS[a['section']]
    th = f'<div class="thumb" style="background:url({a["cover"]}) center/cover" aria-hidden="true"></div>' if a.get('cover') else f'<div class="thumb" style="background:linear-gradient(135deg,{s["color"]},{s["color2"]})" aria-hidden="true">{a["emoji"]}</div>'
    return f'''<a class="card" href="{artpath(a)}">{th}
<div class="tx"><span class="tag">{E(s["name"])}</span><h3>{E(a["h1"])}</h3><p>{E(a["lead"])}</p><span class="more">Leggi →</span></div></a>'''

def seccard(k):
    s = SECTIONS[k]; n = sum(1 for a in ARTICLES if a['section'] == k)
    return f'''<a class="card" href="{secpath(k)}"><div class="thumb" style="background:linear-gradient(135deg,{s["color"]},{s["color2"]})" aria-hidden="true">{s["emoji"]}</div>
<div class="tx"><h3>{E(s["name"])}</h3><p>{E(s["intro"])}</p><span class="more">{"%d articol%s →" % (n, "o" if n == 1 else "i") if n else "In arrivo →"}</span></div></a>'''

def write(path, content):
    p = os.path.join(ROOT, path.strip('/'), 'index.html')
    os.makedirs(os.path.dirname(p), exist_ok=True)
    open(p, 'w', encoding='utf-8').write(content)

def build():
    pages = []   # per sitemap
    # --- hub ---
    t, d = 'Blog di Ubi: percorsi, creator e bar partner', 'Il blog di Ubi: percorsi a tappe, spiegazioni, recensioni di creator e food blogger e i nuovi bar partner. Foto e video che si aprono sul posto.'
    cr, crld = crumbs([('Ubi', '/'), ('Blog', None)])
    ld = jsonld({'@context': 'https://schema.org', '@type': 'Blog', 'name': 'Ubi · Blog', 'url': url('/blog/'), 'description': d, 'inLanguage': 'it-IT',
                 'publisher': {'@type': 'Organization', 'name': 'Ubi', 'url': BASE, 'logo': {'@type': 'ImageObject', 'url': url('/icon-512.png')}},
                 'blogPost': [{'@type': 'BlogPosting', 'headline': a['h1'], 'url': url(artpath(a)), 'datePublished': a['date']} for a in ARTICLES]})
    latest = ''.join(card(a) for a in sorted(ARTICLES, key=lambda a: a['date'], reverse=True))
    secs = ''.join(seccard(k) for k in SECTIONS)
    write('/blog/', head(t, d, '/blog/', '/blog/img/og-blog.jpg', ld + crld) + nav() + f'''
<main id="main"><section class="hero"><div class="wrap"><span class="eyebrow">Il blog di Ubi</span><h1>Luoghi, percorsi e persone che li raccontano</h1>
<p>Spiegazioni, nuovi percorsi a tappe, recensioni di creator e food blogger e i bar che diventano partner di Ubi.</p><a class="btn" href="#sezioni">Scopri le sezioni</a></div></section>
{cr}<div class="wrap"><section class="sec" id="sezioni"><h2>Le sezioni</h2><div class="grid">{secs}</div></section>
<section class="sec"><h2>Ultimi articoli</h2><div class="grid">{latest}</div></section></div></main>''' + foot())
    pages.append(('/blog/', 1.0))
    # --- sezioni ---
    for k, s in SECTIONS.items():
        arts = [a for a in ARTICLES if a['section'] == k]
        cr, crld = crumbs([('Ubi', '/'), ('Blog', '/blog/'), (s['name'], None)])
        ld = jsonld({'@context': 'https://schema.org', '@type': 'CollectionPage', 'name': s['title'], 'url': url(secpath(k)), 'description': s['desc'], 'inLanguage': 'it-IT',
                     'isPartOf': {'@type': 'Blog', 'name': 'Ubi · Blog', 'url': url('/blog/')}})
        if arts:
            body = '<div class="grid">' + ''.join(card(a) for a in arts) + '</div>'
        else:
            more = 'Vuoi che il tuo locale diventi partner di Ubi? <a href="mailto:info@ubipin.it?subject=Voglio%20diventare%20partner%20di%20Ubi">Scrivici</a>.' if k == 'food-bar' else 'Torna presto: stiamo preparando i primi articoli.'
            body = f'<div class="empty"><div style="font-size:54px">{s["emoji"]}</div><h3>In arrivo</h3><p>{more}</p></div>'
        og = '/blog/img/og-blog.jpg'
        write(secpath(k), head(s['title'], s['desc'], secpath(k), og, ld + crld, robots='index,follow' if arts else 'noindex,follow') + nav(k) + f'''
<main id="main"><section class="hero" style="background:linear-gradient(135deg,{s["color"]},var(--brand2))"><div class="wrap"><span class="eyebrow">{E(s["name"])}</span>
<h1>{s["emoji"]} {E(s["name"])}</h1><p>{E(s["intro"])}</p></div></section>{cr}<div class="wrap"><section class="sec">{body}</section></div></main>''' + foot())
        if arts: pages.append((secpath(k), 0.8))
    # --- articoli ---
    by = {a['slug']: a for a in ARTICLES}
    for a in ARTICLES:
        s = SECTIONS[a['section']]; p = artpath(a); og = f'/blog/img/og-{a["slug"]}.jpg'
        cr, crld = crumbs([('Ubi', '/'), ('Blog', '/blog/'), (s['name'], secpath(a['section'])), (a['h1'], None)])
        ld = jsonld({'@context': 'https://schema.org', '@type': 'BlogPosting', 'headline': a['h1'], 'description': a['desc'], 'image': [url(og)], 'inLanguage': 'it-IT',
                     'datePublished': a['date'], 'dateModified': a['date'], 'mainEntityOfPage': {'@type': 'WebPage', '@id': url(p)},
                     'author': {'@type': 'Organization', 'name': 'Ubi', 'url': BASE},
                     'publisher': {'@type': 'Organization', 'name': 'Ubi', 'url': BASE, 'logo': {'@type': 'ImageObject', 'url': url('/icon-512.png')}}})
        rel = ''.join(card(by[x]) for x in a['related'])
        shareu = E(url(p)); text = E(a['h1']).replace(' ', '%20')
        ctat, ctah = a['cta']
        mapfig = (f'<figure><img src="/blog/img/mappa-{a["slug"]}.svg" alt="Mappa schematica delle tappe: {E(a["h1"])}" width="900" height="560"><figcaption>Le tappe sulla mappa di Ubi (schema, non in scala).</figcaption></figure>' if a['section']=='percorsi' else '')
        coverhtml = (f'<img class="photo" src="{a["cover"]}" alt="{E(a["h1"])}" width="1200" height="1200" style="aspect-ratio:3/2;object-fit:cover">' if a.get('cover') else f'<div class="cover" style="background:linear-gradient(135deg,{s["color"]},{s["color2"]})" role="img" aria-label="{E(a["h1"])}">{a["emoji"]}</div>')
        write(p, head(a['title'], a['desc'], p, og, ld + crld + f'<meta property="article:published_time" content="{a["date"]}"><meta property="article:section" content="{E(s["name"])}">', typ='article') + nav(a['section']) + f'''
<main id="main">{cr}<article class="post"><div class="head"><span class="tag">{E(s["name"])}</span><h1>{E(a["h1"])}</h1>
<p class="lead">{E(a["lead"])}</p><p class="meta">Di Ubi · <time datetime="{a["date"]}">9 dicembre 2026</time></p></div>
{coverhtml}
{mapfig}{a["body"]}
<div class="cta"><h2>{E(ctat)}</h2><p>Gratis, dal browser del telefono: non serve installare nulla.</p><a class="btn" href="{ctah}">{E(ctat)} →</a></div>
<div class="share"><b>Condividi:</b> <a class="btn ghost sm" href="https://wa.me/?text={text}%20{shareu}">WhatsApp</a>
<a class="btn ghost sm" href="https://www.facebook.com/sharer/sharer.php?u={shareu}">Facebook</a><a class="btn ghost sm" href="mailto:?subject={text}&amp;body={shareu}">Email</a></div></article>
<div class="wrap"><section class="sec"><h2>Leggi anche</h2><div class="grid">{rel}</div></section></div></main>''' + foot())
        pages.append((p, 0.9))
    # --- sitemap e robots ---
    extra = [('/', 1.0), ('/privacy.html', 0.3), ('/privacy-en.html', 0.3)]
    allp = extra[:1] + pages + extra[1:]
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + ''.join(
        f'  <url><loc>{BASE}{p}</loc><lastmod>{TODAY}</lastmod><priority>{pr}</priority></url>\n' for p, pr in allp) + '</urlset>\n'
    open(os.path.join(ROOT, 'sitemap.xml'), 'w', encoding='utf-8').write(sm)
    open(os.path.join(ROOT, 'robots.txt'), 'w', encoding='utf-8').write(f'User-agent: *\nAllow: /\n\nSitemap: {BASE}/sitemap.xml\n')
    print('blog: %d pagine' % len(allp))

if __name__ == '__main__':
    build()
