# Registro versioni di Ubi

Una riga per ogni versione pubblicata. Serve per il manuale tecnico e per ricostruire la storia del progetto.

**Regola**: ogni pubblicazione (push su GitHub → ubipin.it) è una versione nuova. Prima del push:
1. aumentare `APP_VERSION` in `app.js` di 1 (es. `v.136` → `v.137`);
2. lanciare `./aggiorna-versione.sh` (cambia il numero di cache di `app.js` e `style.css`, così i telefoni scaricano subito la versione nuova e compare la barra «Aggiorna»);
3. aggiungere la riga qui sotto e mettere «v.NNN:» all'inizio del messaggio di commit.

Ogni versione ha anche un'etichetta Git con lo stesso nome (`git tag`).

| Versione | Data | Commit | Contenuto |
|---|---|---|---|
| v.120 | 22/11/2026 | 3b1c12e | FAQ e guida admin di Ubi Arte aggiornate |
| v.121 | 25/11/2026 | 727eb9f | Accesso e registrazione con Google e Facebook |
| v.122 | 25/11/2026 | 09098c2 | FAQ: il pulsante «Torna indietro» ricorda la pagina di provenienza |
| v.123 | 25/11/2026 | 3021e98 | Data di creazione e di scadenza dei pin (expires_at) |
| v.124 | 25/11/2026 | 3c620f2 | Contatore totale dei pin e dei nuovi nell'ultima ora |
| v.125 | 25/11/2026 | 9f3cbe0 | Icone allerta/sicurezza e radio nella scelta delle icone |
| v.126 | 25/11/2026 | 0482620 | Pannello admin: blocco utenti e cancellazione pin |
| v.127 | 25/11/2026 | b9d21ec | Pagina Emergenza: pin SOS geo-localizzato e numeri utili |
| v.128 | 25/11/2026 | fde9f97 | Radioamatori: firma sulla cima (callsign, quota, SOTA) |
| v.129 | 25/11/2026 | 96755bb | Matrimonio: pin privato per gli ospiti |
| v.130 | 25/11/2026 | 38743c8 | Home riorganizzata: sezioni Montagna ed Eventi |
| v.131 | 25/11/2026 | a4ad1ae | FAQ e pulsanti video per Montagna, Radioamatori, S.O.S. LoRa, Matrimonio |
| v.132 | 26/11/2026 | 36f69a6 | Primi 5 video tutorial (ritirati in v.136: messaggio sul 112 ambiguo e schermate non corrispondenti) |
| v.133 | 26/11/2026 | 27d7997 | Sicurezza: i testi su S.O.S. Montagna mettono per primo «chiama subito il 112» |
| v.134 | 26/11/2026 | aa55299 | Matrimonio: gli ospiti ricevono davvero l'email di invito (prima la pagina lo prometteva ma non la inviava) |
| v.135 | 26/11/2026 | 209724f | Radioamatori e Matrimonio: se il GPS non funziona compare il campo per le coordinate; conferma GPS sempre visibile |
| v.136 | 26/11/2026 | 003a825 | 5 video tutorial rifatti e verificati fotogramma per fotogramma; durate corrette nei pulsanti |
| v.137 | 26/11/2026 | a055e72 | Lettore video dentro Ubi: a fine video compare il pulsante galleggiante «← Torna indietro» (anche il tasto indietro del telefono chiude il video) |
| v.138 | 26/11/2026 | 596495e | Tolti i pulsanti «Continua con Google/Facebook»: i due accessi non sono attivati in Supabase («provider is not enabled»). Si riattivano con OAUTH_LOGIN in config.js |
| v.139 | 26/11/2026 | 709c472 | Gruppi: pulsante «Gruppi» in home; gruppi pubblici o privati con nome, tag, categoria e pagina manifesto (obiettivo, bio, contatti, regole); iscrizione libera, su richiesta o con link di invito; ruoli proprietario/moderatore, ban e rimozione; icona dei pin = logo caricato o 1 di 5 icone; pin pubblici o riservati agli iscritti, apribili sul posto o da lontano; segnalazione e verifica/sospensione da parte dell'amministratore. Database: migrazione 20261126100000_gruppi |
| v.140 | 28/11/2026 | 6d11585 | Conversione dei pin condivisi: contatore delle aperture del link (solo numeri, nessun dato personale), colonna «Aperture» e percentuale di iscritti nelle statistiche admin, pulsante «Crea il tuo pin» dopo lo sblocco, testo più chiaro per chi non è ancora iscritto («Registrati gratis e sblocca»). Database: tabella pin_visits e funzione track_pin_visit. |
| v.141 | 28/11/2026 | e872c83 | Clona un pin: dal proprio pin aperto, «Clona questo pin» copia contenuto, indizio, raggio e visibilità in un altro punto scelto sulla mappa (o con la propria posizione), e si può ripetere quante volte si vuole. Le cacce restavano già duplicabili con «Duplica caccia». |
| v.142 | 28/11/2026 | 910237d | «I miei contenuti»: l'elenco di tutti i propri pin si vede subito (categoria «Tutto» già aperta), con ricerca e conteggio, e ogni pin clonabile ha il pulsante «Clona» accanto a Condividi, Apri, Modifica, Elimina. |
| v.143 | 28/11/2026 | 88e2801 | Amici con link di invito: ogni iscritto ha un proprio link; chi lo apre e si iscrive diventa suo amico (amicizia reciproca). Pagina «I miei amici» con invito (WhatsApp, copia, condividi), elenco e «Togli». Gli amici vedono solo il nome: mai email, telefono o posizione. Pulsanti «Amici» in home, profilo e dopo lo sblocco di un pin. Database: tabella friendships e funzioni friend_*. |
| v.144 | 28/11/2026 | fb05aae | Pin «Solo amici»: lo apre solo chi è amico dell'autore (anche chi lo diventa dopo). Richiesta di amicizia dall'autore di un pin sbloccato, con richieste da accettare o rifiutare in «I miei amici». Database: colonna friends_only, can_access aggiornata, friend_requests. |
| v.145 | 28/11/2026 | 9d96e5a | Segui: pulsante «Segui» e contatore follower sul profilo di chi ha pin visibili; elenco «Chi seguo» in «I miei amici». Si vede solo il numero dei follower, mai chi sono. Il nome visibile diventa «Soprannome». Database: tabella follows e funzioni follow_*. |
| v.146 | 28/11/2026 | 1c3c45c | Social sicuro: iscrizione con dichiarazione «almeno 14 anni, genitore d'accordo se minorenne»; pulsante «Segnala» su pin e profili con coda «Segnalazioni» in admin; pagina «Novità» con i pin recenti di chi segui, ordinabili per distanza. Informativa privacy aggiornata. Database: reports, report_create, admin_reports, follow_feed. |
| v.147 | 28/11/2026 | 443a346 | Avviso delle richieste di amicizia: sul pulsante «Amici» della home compare il numero di richieste da accettare. |
| v.148 | 28/11/2026 | 5052835 | Avvisi agli amici: dopo aver creato un pin, o dalla sua pagina, «Avvisa i miei amici via email» (una email per amico, max 100 al giorno, mai due volte per lo stesso pin). Interruttore «Ricevi un'email quando un amico lascia un pin» in «I miei amici». «Novità» ora mostra anche i pin degli amici, con numero rosso sul pulsante. Funzione email aggiornata (quick-action v.13). |
| v.149 | 28/11/2026 | 082306d | FAQ e guida admin aggiornate: Amici, Solo amici, Segui, Novità, avviso agli amici, Segnala, età minima 14 anni; scheda Segnalazioni e aperture nella guida admin. README con le funzioni social. |
| v.150 | 28/11/2026 | af0db88 | Dall'elenco amici si apre il profilo dell'amico (prima il nome non era un link e il profilo risultava non disponibile se l'amico non aveva pin visibili). Gli amici possono anche scriversi con i messaggi di Ubi. Database: can_contact include le amicizie. |
| v.151 | 28/11/2026 | a1f01e3 | Nuova icona pin «Chef / Ristorante stellato» 👨‍🍳 per i pin dei ristoranti Michelin. |
| v.152 | 28/11/2026 | f48512e | Link facoltativo «Apri il link» in tutti i pin (foto, video, audio, testo) e nelle segnalazioni (migrazione link_segnalazioni, solo https). |
| v.153 | 03/12/2026 | f9591ef | Guide: voce per scrittori e case editrici (FAQ e guida admin 5e) |
| v.154 | 03/12/2026 | a577dc6 | Idee: nuova scheda «Scrittori» (libro davanti alla libreria, video e anteprima) |
| v.155 | 03/12/2026 | 6c85cef | Idee: nuove schede Ristoranti, Negozi, Garden e fioristi |
| v.156 | 05/12/2026 | 8c4bc5e | FAQ: ogni pin ha il suo link diretto (cosa succede quando lo si apre) |
| v.157 | 05/12/2026 | 4a23953 | Nuova icona sulla mappa «ADV» (contenuto sponsorizzato), selezionabile nel pin |
| v.158 | 05/12/2026 | b1fa7a2 | Creator: candidatura dalla home e scheda Creator in amministrazione per attivare lo spazio |
| v.159 | 05/12/2026 | 88f7776 | Creator: pagina pubblica (foto, presentazione, social, pin, Segui) e foto dall'admin |
| v.160 | 05/12/2026 | 6d50d8a | Home: niente errore rosso se si cambia pagina mentre i pin si caricano |
| v.161 | 05/12/2026 | ce311a5 | FAQ: cosa sono i creator su Ubi (per gli utenti) |
| v.162 | 05/12/2026 | af577fd | Admin: pulsanti nel riquadro; Creator: Condividi (WhatsApp, social) nella pagina candidatura |
| v.163 | 05/12/2026 | 6709dda | Admin Creator: pulsante Pagina pubblica, Copia link e foto (erano finiti nella scheda Arte) |
| v.164 | 05/12/2026 | 9fab637 | Creator: città modificabile dall'admin, cambio città su richiesta con approvazione, link alla propria pagina; guida admin aggiornata |
| v.165 | 05/12/2026 | 84bc7ed | Creator: follower dichiarati sui social (facoltativi, pubblici se il creator vuole), verifica dell'admin |
| v.166 | 05/12/2026 | a91a200 | Creator: cruscotto con numeri (follower, visite, iscritti, pin); corretto il conteggio iscritti dalla pagina di artisti e creator |
| v.167 | 05/12/2026 | 80806e3 | Home: per i creator attivi il pulsante diventa «Area creator» (cruscotto) |
| v.168 | 05/12/2026 | 979ab7b | Creator: grafici dell'andamento a 30 giorni nel cruscotto (sblocchi, aperture, visite, follower, risposte) |
| v.169 | 05/12/2026 | 493b0b7 | Negozi: grafici a 30 giorni e confronto tra campagne nella Cassa |
| v.170 | 05/12/2026 | c73ec32 | Pin: visualizzazioni e sblocchi nella scheda, fiammella sui pin molto aperti, numeri sulla mappa per l'admin, classifica dei pin |
| v.171 | 05/12/2026 | 4862edb | Condivisioni per canale: link con canale, conteggio aperture e tocchi, grafici per creator, negozi e amministrazione |
| v.172 | 05/12/2026 | f479dab | Report mensile in PDF per creator e negozi (numeri, grafici, canali di condivisione) |
| v.173 | 05/12/2026 | a52dcf3 | Creator: percorsi gastronomici (tappe in ordine, mappa, Google Maps, condivisione, pagina del creator) |
| v.174 | 05/12/2026 | dff191c | Novità: filtri Tutti/Amici/Seguiti e segnaposto Nuovo sui pin non ancora visti |
| v.175 | 06/12/2026 | c28989c | Creator: avviso email per candidature e cambio città; limiti di creator attivi per città (Milano 30, Roma 60, Bergamo 20) |
| v.176 | 07/12/2026 | 4be940e | FAQ e video: Ubi pin in un museo (percorso nelle sale) |
| v.177 | 07/12/2026 | 4837cbf | Cruscotto per tutte le realtà: tipo (negozio, museo, fiera, evento...), stand e sale dentro l'organizzatore, Cruscotto generale in amministrazione; Cassa diventa una sezione |
| v.178 | 07/12/2026 | 543d545 | Report mensile: titolo Cruscotto, niente numeri sui regali per musei/fiere/eventi |
| v.179 | 07/12/2026 | 9e1a2d5 | Video per le fiere (ente e espositori), FAQ dedicata, tabella stand senza colonna regali |
| v.180 | 08/12/2026 | 9101ec4 | Sciame: lo stesso pin copiato su molti luoghi (creator attivi e amministrazione), pagina #/sciame, ritiro, FAQ |
| v.181 | 08/12/2026 | 8a186b7 | Sciame: etichetta con date sulla mappa, cambio contenuto su tutti i pin, numeri per punto e per zona, FAQ |
| v.182 | 08/12/2026 | 6df2fa8 | Guida per settore: pagina #/guida con 10 guide (persone, negozi, locali, creator, musei, fiere, pittori, scrittori, eventi, montagna) e pulsanti Guida in home, FAQ, Cruscotto, area creator, pagina attivita e pannello artista |
| v.183 | 08/12/2026 | 558ed8b | statistiche HeyCatch (chiave pubblica) e link brevi per i social |
| v.184 | 09/12/2026 | fb6eaa5 | Pagina Sciame e stati creator in inglese; strumenti video in inglese |
| v.185 | 09/12/2026 | c3c6e3e | Icona conchiglia (Cammino di Santiago) e pulsante «Apri il percorso su Google Maps» |
| v.186 | 09/12/2026 | 79c2db3 | Icona Via Francigena |
| v.187 | 09/12/2026 | b984968 | Numeri di tappa sulla mappa e pagina di presentazione dei percorsi (Cammino di Santiago, Via Francigena) |
| v.188 | 09/12/2026 | 64137eb | FAQ: riquadro Assistenza con WhatsApp e email |
| v.189 | 09/12/2026 | 21864d8 | Blog ubipin.it/blog: hub, 4 sezioni, 3 articoli, SEO, sitemap, robots |
| v.190 | 09/12/2026 | c5c60e4 | Pulsante Blog nella home dell'app |
| v.191 | 09/12/2026 | 7c6ee74 | Blog: articolo Bar Smile Ardesio con foto |
| v.192 | 09/12/2026 | 2242e4e | Blog Bar Smile: foto della birra raddrizzata |
| v.193 | 09/12/2026 | 51d08ad | Blog Bar Smile: foto birra con nuovo nome file (cache) |
| v.194 | 09/12/2026 | 6f914e4 | Blog Bar Smile: foto birra come inviata da Andrea |
| v.195 | 09/12/2026 | 7bdab7f | Blog: guide Ardesio/Alta Val Seriana e Come funziona Ubi |
| v.196 | 09/12/2026 | 209ca5e | Blog: mappa dei percorsi negli articoli |
| v.197 | 11/12/2026 | 5a4f7b7 | Video Creator e Sciame nella Guida; pulsanti percorsi in home |
| v.198 | 11/12/2026 | fc151b2 | Tolto il codice HeyCatch dal sito |
| v.199 | 11/12/2026 | 6fd0ed9 | Ubi Sport: trainer, percorsi con stazioni, 5 gratis e avviso shop, Guida, video esercizi |
| v.200 | 11/12/2026 | 201a28d | Ubi Sport: tema pin, parole da allenamento nella gestione, avatar |
| v.201 | 11/12/2026 | 96e1b03 | Pulsante Torna indietro nella pagina «ricordo riservato» |
| v.202 | 11/12/2026 | 5043723 | Pulsante «Guarda l'esercizio» per controllo admin/trainer |
| v.203 | 11/12/2026 | 3f793ee | Il pulsante «Guarda l'esercizio» compare sempre per admin/trainer |
| v.204 | 11/12/2026 | ddcd792 | Ubi Sport: «Guarda l'esercizio» al posto di capsula/sblocca |
| v.205 | 11/12/2026 | 074c497 | Ubi Sport: niente più parole capsula/sblocca nei testi |
| v.206 | 11/12/2026 | d0ed6c6 | Video tutorial per i trainer nella guida Sport; anteprima e testi Sport senza capsula |
| v.207 | 11/12/2026 | b71ba14 | Pannello del trainer: parole da percorso/stazione e tema verde |
| v.208 | 11/12/2026 | 4bd39fc | Ingresso sulla mappa verde «Percorso sportivo» per i trainer |
| v.209 | 11/12/2026 | 5c1d42e | FAQ, Guida e idee e guida amministrazione: Ubi Sport (pubblicare, anteprima, controllo admin) |
| v.210 | 11/12/2026 | 133a9af | Ubi Sport: modulo «Candidati come trainer» e candidature in admin |
| v.211 | 11/12/2026 | f398a96 | FAQ: pulsante guida Sport e personal trainer e idea per i trainer |
| v.212 | 11/12/2026 | b56bfa9 | FAQ e idee: Scuola, caccia al tesoro culturale con cartoncini; video per il docente |
| v.213 | 11/12/2026 | f90c6ed | Scuola: PDF unico scaricabile (guida, istruzioni, cartoncini) nelle FAQ |
| v.214 | 12/12/2026 | b8561ee | Lingue: spagnolo, tedesco e francese in tutta l'app |
| v.215 | 12/12/2026 | dce4dcc | Foto per i pin curiosità delle città europee: pulsante in Amministrazione › Curiosità |
| v.216 | 12/12/2026 | cb0c625 | Lingue: pulsante 🌐 sempre in alto, spiegazione in 5 lingue nelle FAQ, corretto il cambio lingua che non ricaricava la pagina |
| v.217 | 12/12/2026 | 04b2b5e | Foto per le curiosità dell'Europa dell'Est |
| v.218 | 12/12/2026 | 4265116 | Foto per i nuovi pin di Valencia |
| v.219 | 12/12/2026 | 46e2fb2 | FAQ tradotte in inglese e spagnolo |
| v.220 | 12/12/2026 | 8b3504f | FAQ tradotte in tedesco e francese |
| v.221 | 15/12/2026 | cb59028 | Company profile e kit stampa tra i PDF |
| v.222 | 15/12/2026 | 4b37827 | Pagina Contatti e stampa: email, WhatsApp e documenti da scaricare |
| v.223 | 16/12/2026 | 49465ee | Link tracciati per fonte (admin Fonti, conteggio aperture e iscrizioni, informativa) |
| v.224 | 23/12/2026 | 834e4cd | Raggio di sblocco di partenza dei nuovi pin: 10 m |
| v.225 | 23/12/2026 | e5861a3 | Raggio di sblocco di partenza dei nuovi pin: 30 m |
| v.226 | 23/12/2026 | 504c730 | Percorso di iscrizione misurato passo per passo (contatori anonimi) e tabella nel pannello Fonti |
| v.227 | 23/12/2026 | 38916bf | Invito «Vuoi che ti ricordiamo di finire?» con casella e email di promemoria automatica (una sola, con disiscrizione) |
| v.228 | 23/12/2026 | cbace8b | Assistente virtuale con la mascotte (per ora solo amministratori): chat, voce, guida FAQ come riserva, funzione IA pronta |
| v.229 | 23/12/2026 | c68ca6d | Assistente: voce HeyGen (pronta, si accende con la chiave) con voce del telefono come riserva |
| v.230 | 23/12/2026 | d5e14ed | Assistente: stato della voce visibile e motivo dell'errore |
| v.231 | 23/12/2026 | 1ae6e65 | Assistente: accendendo la voce si presenta e parla da sola |
| v.232 | 23/12/2026 | 6bd2b86 | Assistente: saluto più corto, voce più veloce, tolto il 112 dal saluto |
| v.233 | 23/12/2026 | 60da69a | Assistente: velocità normale e motivo dettagliato se la voce HeyGen non parte |
| v.234 | 23/12/2026 | 692b710 | Assistente a tutto schermo con «Portami lì»: Ubi torna icona, parla e fa domande nella sezione |
| v.235 | 23/12/2026 | 5483b1c | Assistente: solo voce HeyGen, niente voce del telefono |
| v.236 | 23/12/2026 | ace01c0 | Assistente: risposte complete e senza asterischi |
| v.237 | 23/12/2026 | 0649244 | Assistente: migliore compatibilità con VoiceOver |
| v.238 | 23/12/2026 | 3aa6c6e | Icona di Ubi tonda, azzurra, bordo nero sottile, cade dall'alto |
| v.239 | 23/12/2026 | a96cbe3 | Ubi: globo con paralleli e meridiani e otto bandiere che girano intorno |
| v.240 | 23/12/2026 | 2efaa3a | Prima pagina: Ubi con globo e bandiere che girano |
| v.241 | 23/12/2026 | 13dddc8 | Home dell'app: Ubi con globo e bandiere che girano |
| v.242 | 24/12/2026 | (da registrare) | Icona in basso a destra con bandiere che girano; tolta la mascotte dalla home |

## Rilascio in blocco v.121–v.136 (26/11/2026)

Le versioni v.121–v.132 sono state sviluppate e caricate sul server il 25/11/2026, senza attivare l'aggiornamento per i telefoni già in uso (numero di cache e `APP_VERSION` rimasti a v.120). Prima di attivarlo è stata fatta una revisione completa di contenuti, testi, messaggi e grafica, con particolare attenzione alla sicurezza: Ubi include funzioni di emergenza (pin SOS, S.O.S. Montagna) e un messaggio sbagliato può mettere in pericolo una persona.

La revisione ha portato a quattro correzioni, pubblicate come versioni separate:
- v.133: nei testi su S.O.S. Montagna il 112 compare per primo, all'imperativo positivo;
- v.134: la pagina Matrimonio invia davvero l'email agli ospiti, come prometteva;
- v.135: inserimento manuale delle coordinate quando il GPS non è disponibile;
- v.136: i 5 video tutorial di v.132 sono stati ritirati e rifatti. Il finale del video S.O.S. Montagna, letto da solo, poteva sembrare un invito a non chiamare il 112.

L'aggiornamento verso tutti i telefoni è stato quindi distribuito in blocco con la v.136, dopo il collaudo di tutte le pagine coinvolte (incluso il caso di GPS non disponibile) e il controllo di ogni fotogramma dei video.

Le modifiche al solo registro (questo file) non cambiano l'app e non ricevono un numero di versione.
