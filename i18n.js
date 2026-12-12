// Ubi — versione inglese dell'interfaccia.
// L'app è scritta in italiano; se la lingua scelta è l'inglese, questo modulo traduce al volo
// i testi dell'interfaccia (testi, pulsanti, segnaposto, avvisi) con il dizionario qui sotto.
// NON traduce i contenuti degli utenti né le curiosità: restano nella lingua in cui sono stati scritti.
// Per aggiungere una frase: ['testo italiano esatto', 'English text'].
//   '^testo' = vale solo a inizio frase (es. «Ciao Andrea»), 'testo$' = solo a fine frase.
//   Le frasi corte (una parola) vengono tradotte solo se sono l'intero testo di un elemento.

const KEY = 'ubi_lang', CHOSEN = 'ubi_lang_set';
// ?lang=en vale per la visita (sessione); per sempre solo con il pulsante 🌐 Lingua / Language.
try { const q = new URLSearchParams(location.search).get('lang'); if (['it', 'en', 'es', 'de', 'fr'].includes(q)) sessionStorage.setItem(KEY, q); } catch { /* */ }
const get = (st, k) => { try { return st.getItem(k); } catch { return null; } };
const visit = get(sessionStorage, KEY), saved = get(localStorage, CHOSEN) ? get(localStorage, KEY) : null;
// Italiano di base: inglese solo se scelto, o se il dispositivo non parla italiano e non è in Italia
// (le app che aprono i link dentro di sé, come Claude o Instagram, a volte dichiarano l'inglese).
const itDevice = (() => { try { return (navigator.languages || [navigator.language]).some((l) => /^it\b/i.test(l || '')) || /^Europe\/(Rome|San_Marino|Vatican)$/.test(Intl.DateTimeFormat().resolvedOptions().timeZone || ''); } catch { return true; } })();
const LANGS = ['it', 'en', 'es', 'de', 'fr'];
const pick = (l) => (LANGS.includes(l) ? l : null);
// Lingua del dispositivo (spagnolo, tedesco, francese o inglese) quando non è italiano.
const devLang = (() => { try { for (const l of (navigator.languages || [navigator.language])) { const m = /^(es|de|fr|en)\b/i.exec(l || ''); if (m) return m[1].toLowerCase(); } } catch { /* */ } return null; })();
export const LANG = pick(visit) || pick(saved) || (itDevice ? 'it' : (devLang || 'en'));
export const LOC = { it: 'it-IT', en: 'en-GB', es: 'es-ES', de: 'de-DE', fr: 'fr-FR' }[LANG];
export const LANG_LABEL = { it: '🇮🇹 Italiano', en: '🇬🇧 English', es: '🇪🇸 Español', de: '🇩🇪 Deutsch', fr: '🇫🇷 Français' };
// Spagnolo, tedesco e francese: dizionario in un file a parte, caricato solo se serve (i18n-es.js ecc.).
let XL = null;
if (LANG === 'es' || LANG === 'de' || LANG === 'fr') {
  try { XL = (await import('./i18n-' + LANG + '.js' + new URL(import.meta.url).search)).default; } catch { XL = null; }
}
export function setLang(l) { try { localStorage.setItem(KEY, l); localStorage.setItem(CHOSEN, '1'); sessionStorage.removeItem(KEY); } catch { /* */ } history.replaceState(null, '', location.pathname + location.hash); location.reload(); }

const D = [
  ['👥 Gruppi · associazioni, squadre e amici', '👥 Groups · clubs, teams and friends'], ['🆘 Emergenza · numeri utili e pin SOS', '🆘 Emergency · useful numbers and SOS pins'],
  ['🏔️ Montagna · radioamatori e SOS LoRa', '🏔️ Mountain · ham radio and LoRa SOS'], ['🎉 Eventi · matrimoni e occasioni speciali', '🎉 Events · weddings and special occasions'],
  ['📘 Guida per il tuo settore', '📘 Guide for your sector'], ['Candidatura ricevuta', 'Application received'], ['Ti abbiamo contattato', 'We contacted you'],
  ['Spazio attivo', 'Active space'], ['Spazio sospeso', 'Space suspended'], ['Non adatta per ora', 'Not a fit for now'],
  ['📤 Condividi la caccia', '📤 Share the hunt'],
  ['Le tappe dalla 2 in poi si scoprono giocando: condividi la caccia qui sotto.', 'Stages 2 onwards are discovered by playing: share the hunt below.'],
  ['Si condivide il link della ', 'This shares the link of '], ['tappa 1', 'stage 1'], [' con un\'immagine della caccia e il premio: le altre tappe si scoprono giocando.', ' with a picture of the hunt and the prize: the other stages are discovered by playing.'],
  ['📑 Duplica la caccia', '📑 Duplicate the hunt'], ['📑 Duplica caccia', '📑 Duplicate hunt'], ['📑 Duplica qui', '📑 Duplicate here'], ['📍 Usa la mia posizione', '📍 Use my location'],
  ["🧩 La tua risposta all'indovinello", '🧩 Your answer to the riddle'], ['Scrivi qui la risposta', 'Type your answer here'],
  ["Scrivi la risposta all'indovinello.", 'Type the answer to the riddle.'], ["Risposta sbagliata: rileggi l'indovinello e riprova.", 'Wrong answer: read the riddle again and retry.'],
  ["^🧩 Risposta all'indovinello", "🧩 Answer to the riddle"], ['🔒 risposta attuale mantenuta', '🔒 current answer kept'], ['Es. campanile', 'E.g. bell tower'],
  ['Chi gioca deve', 'Players must'], ['scriverla giusta', 'type it correctly'],
  [", oltre a essere sul posto, per sbloccare questa tappa. Maiuscole, accenti e spazi non contano. Scrivi l'indovinello nell'", ', as well as being on the spot, to unlock this stage. Capitals, accents and spaces don\'t matter. Write the riddle in the'],
  ['di questa tappa o nel contenuto della tappa prima.', "of this stage or in the content of the previous stage."], ['indizio', 'clue'],
  ['✓ Ritirato', '✓ Redeemed'], ['Conferma ritiro?', 'Confirm redemption?'],
  ['Il cliente ti mostra il codice sul telefono: se è uguale a quello sulla sua riga, tocca', 'The customer shows you the code on their phone: if it matches the one on their row, tap'],
  ['(due tocchi per confermare). Così nessuno ritira due volte.', '(two taps to confirm). That way nobody collects twice.'],
  ['📊 Statistiche', '📊 Statistics'], ['sblocchi ·', 'unlocks ·'], ['nuovi iscritti a Ubi arrivati da questa caccia ·', 'new Ubi sign-ups who came from this hunt ·'], ['codici dati,', 'codes issued,'], ['ritirati', 'redeemed'],
  ['Solo numeri: Ubi non comunica nomi né email di chi ha sbloccato.', 'Numbers only: Ubi never shares the names or emails of people who unlocked.'], ['Sblocchi', 'Unlocks'], ['Nuovi iscritti', 'New sign-ups'], ['Tappa', 'Stage'],
  ['Offerta sbloccata!', 'Offer unlocked!'], ['Mostra questo codice alla cassa.', 'Show this code at the checkout.'],
  ["È solo tuo, vale una volta: sei tra i primi che hanno sbloccato l'offerta.", "It's yours only and works once: you're among the first to unlock the offer."],
  ['🎁 Offerta esaurita', '🎁 Offer sold out'], ['I codici sconto di questa offerta sono già stati presi tutti. Il contenuto resta tuo: guardalo quando vuoi.', 'All the discount codes for this offer have been taken. The content is still yours: watch it whenever you like.'],
  ['^Codice già usato il', 'Code already used on'], ['Offerta in negozio', 'In-store offer'],
  ['(es. «−20% ai primi 30»): crea una caccia con', '(e.g. "−20% for the first 30"): create a hunt with'], ['una sola tappa', 'a single stage'],
  ['davanti al prodotto. I primi che la sbloccano ricevono ognuno un codice diverso; finiti i codici, gli altri vedono «Offerta esaurita».', 'in front of the product. The first people to unlock it each get a different code; once the codes run out, the others see "Offer sold out".'],
  ["Dopo il salvataggio trovi in cima il pulsante", "After saving, at the top you find the button"],
  [". Lo stesso pulsante c'è nella pagina di ogni pin e nella lista", ". The same button is on every pin's page and in the list"],
  ["Sul telefono si apre il menu Condividi con il", "On your phone the Share menu opens with the"],
  ["messaggio già scritto", "message already written"],
  [", il link e un'", ", the link and an"],
  ["immagine del pin", "image of the pin"],
  ["con titolo, indizio e QR: perfetta per una storia su Instagram o TikTok.", "with title, clue and QR: perfect for an Instagram or TikTok story."],
  ["Il messaggio con il link viene anche", "The message with the link is also"],
  [": puoi incollarlo dove vuoi. Oppure usa le icone WhatsApp, Facebook, TikTok, Telegram, Instagram.", ": you can paste it anywhere. Or use the WhatsApp, Facebook, TikTok, Telegram, Instagram icons."],
  ["Anche chi riceve o trova un pin può condividerlo: così più persone scoprono il luogo e Ubi.", "Whoever receives or finds a pin can share it too: that way more people discover the place and Ubi."],
  ["Se il pin è riservato, chi non è tra i destinatari non vede nulla del contenuto: trova solo un invito a scoprire Ubi.", "If the pin is private, people who aren't recipients see nothing of the content: they only find an invitation to discover Ubi."],
  [", raggruppati per tipo: un pulsante per", ", grouped by type: one button for"],
  ["(e Monumenti, Scrittori, Dating se ne hai), con il numero di pin.", "(and Monuments, Writers, Dating if you have any), with the number of pins."],
  ["Tocca un pulsante per aprire quei contenuti, toccalo di nuovo per chiuderli. Con la ricerca trovi un pin in tutte le categorie.", "Tap a button to open that content, tap it again to close it. The search finds a pin across all categories."],
  ["Per ogni pin:", "For each pin:"],
  ["Sotto ogni pin e nel riquadro", "Below every pin and in the"],
  ["trovi le icone dei social.", "box you find the social icons."],
  ["si aprono con il messaggio e il link già pronti.", "open with the message and link ready."],
  ["non permettono di precompilare un post: sul telefono si apre il menu Condividi con il messaggio, il link e l'immagine (la card di Ubi o l'immagine del pin con il QR). Scegli TikTok o Instagram e pubblicala.", "don't allow pre-filling a post: on your phone the Share menu opens with the message, the link and the image (the Ubi card or the pin image with the QR). Choose TikTok or Instagram and post it."],
  ["In ogni caso il", "In any case the"],
  ["messaggio intero con il link", "full message with the link"],
  ["viene copiato: incollalo nella descrizione, in un messaggio o nella bio. Su Instagram puoi anche usare lo sticker", "is copied: paste it in the caption, a message or your bio. On Instagram you can also use the"],
  ["📣 Pubblicità su Ubi: fai conoscere la tua attività", "📣 Advertising on Ubi: promote your business"],
  ["Hai un'", "Do you have a"],
  ["attività", "business"],
  [", un", ", a"],
  ["o un", "or a"],
  ["da far conoscere? Su Ubi puoi comparire con un", "to promote? On Ubi you can appear with a"],
  ["nella pagina principale, quella che tutti vedono quando aprono l'app.", "on the main page, the one everyone sees when they open the app."],
  ["Il banner mostra il tuo", "The banner shows your"],
  ["logo o una foto", "logo or a photo"],
  [", un titolo, una breve descrizione e porta al tuo sito, alla tua pagina social o al tuo negozio online. È segnato come", ", a title, a short description, and links to your website, social page or online shop. It is marked as"],
  ["I banner girano uno alla volta e si alternano tra i diversi inserzionisti, così ognuno ha il suo spazio.", "Banners rotate one at a time and alternate between advertisers, so everyone gets their space."],
  ["Puoi anche usare Ubi per portare gente da te: un", "You can also use Ubi to bring people to you: a"],
  ["davanti al locale, una", "in front of your venue, a"],
  ["caccia al tesoro", "treasure hunt"],
  ["con premio ritirabile in negozio, una", "with a prize to collect in store, a"],
  ["capsula del tempo", "time capsule"],
  ["per un evento.", "for an event."],
  ["Per informazioni e condizioni scrivi a", "For information and terms write to"],
  [": indica il nome dell'attività, la città, cosa vuoi promuovere e per quanto tempo. Ti risponderemo con le proposte.", ": tell us your business name, city, what you want to promote and for how long. We'll reply with our proposals."],
  ["✉️ Contattaci per la pubblicità", "✉️ Contact us about advertising"],
  [": lo trovi in alto nella home, accanto alla lingua, e nella pagina del profilo.", ": you'll find it at the top of the home page, next to the language, and on your profile page."],
  [": in alto nella home tocca", ": at the top of the home page tap"],
  ["per passare dall'italiano all'inglese. Per mandare Ubi a chi parla inglese usa il link", "to switch between Italian and English. To send Ubi to English speakers use the link"],
  ["Pubblicità", "Advertising"],
  ["pin pubblico", "public pin"],
  ["negozio", "shop"],
  ["ristorante", "restaurant"],
  ["evento", "event"],
  ["prodotto", "product"],
  ['📤 Condividi questo pin', '📤 Share this pin'], ['Copia messaggio e link', 'Copy message and link'],
  ['Pubblicalo sui social o mandalo agli amici: chi lo apre scopre il luogo e Ubi.', 'Post it on social media or send it to friends: whoever opens it discovers the place and Ubi.'],
  ['Messaggio e link copiati ✓ Incollali dove vuoi.', 'Message and link copied ✓ Paste them wherever you like.'],
  ['Messaggio e link copiati ✓ Incollali dove vuoi, oppure usa le icone qui sotto.', 'Message and link copied ✓ Paste them wherever you like, or use the icons below.'],
  ['^Messaggio e link copiati ✓ Su TikTok incolla il testo nella descrizione o nel messaggio.', 'Message and link copied ✓ On TikTok paste the text in the description or a message.'],
  ['^Messaggio e link copiati ✓ Su Instagram incolla il testo nella descrizione o nel messaggio.', 'Message and link copied ✓ On Instagram paste the text in the caption or a message.'],
  ['^Messaggio e link copiati ✓', 'Message and link copied ✓'], ['Incollalo dove vuoi.', 'Paste it wherever you like.'],
  ['Su Instagram: crea una', 'On Instagram: create a'], ['→ sticker', '→ sticker'], ['→ incolla, oppure incolla nel messaggio.', '→ paste, or paste it in a message.'],
  ['Questo ricordo è riservato', 'This memory is private'], ['Solo chi l\'ha ricevuto può aprirlo, oppure è stato rimosso.', 'Only the people it was sent to can open it, or it has been removed.'],
  ['Con Ubi anche tu puoi lasciare foto, video e messaggi in un luogo: si aprono solo quando qualcuno ci arriva.', 'With Ubi you too can leave photos, videos and messages in a place: they only open when someone gets there.'],
  ['📍 Scopri Ubi e lascia il tuo', '📍 Discover Ubi and leave yours'],
  ['Link copiato ✓ Su TikTok incollalo in un', 'Link copied ✓ On TikTok paste it into a'], ['messaggio', 'message'], [', nella', ', the'], ['descrizione', 'description'], ['del video o nella', 'of the video or your'],
  ['Anche', 'Also'], ['funziona così: Ubi copia il link e apre TikTok; incollalo in un messaggio, nella descrizione del video o nella bio.', 'works this way: Ubi copies the link and opens TikTok; paste it into a message, the video description or your bio.'],
  ['Tocca una categoria per aprire i tuoi contenuti, oppure cerca qui sopra.', 'Tap a category to open your content, or search above.'],
  // ——— generali, tipi, visibilità
  ['Immagine', 'Image'], ['Testo', 'Text'], ['Video', 'Video'], ['Link', 'Link'], ['Audio', 'Audio'],
  ['Monumento o curiosità', 'Monument or curiosity'], ['Luogo di uno scrittore', 'A writer\'s place'],
  ['Caccia al tesoro · tappa', 'Treasure hunt · stage'], ['Capsula del tempo', 'Time capsule'],
  ['Pubblico', 'Public'], ['Solo io', 'Only me'], ['Destinatari scelti', 'Chosen recipients'],
  ['Monumenti', 'Monuments'], ['Scrittori', 'Writers'], ['Miei', 'Mine'], ['Tutto', 'All'], ['Tutti', 'Everyone'],
  ['Persone scelte', 'Chosen people'], ['lei', 'her'], ['lui', 'him'],
  ['Questo browser non supporta la geolocalizzazione.', 'This browser does not support geolocation.'],
  ['Posizione non disponibile: riprova all\'aperto, con il Wi-Fi acceso.', 'Location unavailable: try again outdoors, with Wi-Fi on.'],
  ['Mappa non disponibile (connessione assente).', 'Map unavailable (no connection).'],
  ['Nella demo usa email e password.', 'In the demo, use email and password.'],
  ['Nella demo il recupero password non è disponibile.', 'Password recovery is not available in the demo.'],
  ['Pin non trovato', 'Pin not found'],
  ['La sezione dating non è disponibile nella demo.', 'Dating is not available in the demo.'],
  ['Le risposte non sono disponibili nella demo.', 'Replies are not available in the demo.'],
  ['La caccia al tesoro non è disponibile nella demo.', 'Treasure hunts are not available in the demo.'],
  ['Non disponibile nella demo.', 'Not available in the demo.'],
  ['Le foto dating non sono disponibili nella demo.', 'Dating photos are not available in the demo.'],
  ['Non puoi scrivere a questo utente.', 'You can\'t write to this user.'],
  ['Contenuto non trovato', 'Content not found'],
  ['Come attivare la posizione →', 'How to turn on location →'],
  // ——— limiti piano
  ['Hai raggiunto', 'You have reached'],
  [': complimenti, sei tra i più attivi di Ubi! Per continuare puoi eliminare qualche pin vecchio, oppure passare al piano', ': congratulations, you\'re one of Ubi\'s most active users! To continue you can delete some old pins, or switch to the'],
  ['(foto, video e audio). Puoi creare pin di testo o link, eliminare qualche file vecchio, oppure passare al piano', '(photos, videos and audio). You can create text or link pins, delete some old files, or switch to the'],
  ['. Puoi usare foto o un link YouTube, eliminare un video vecchio, oppure passare al piano', '. You can use photos or a YouTube link, delete an old video, or switch to the'],
  ['💬 Scrivici per il piano Pro', '💬 Write to us for the Pro plan'],
  ['Scrivici dalla pagina FAQ: ti attiviamo il piano Pro.', 'Write to us from the FAQ page: we\'ll activate the Pro plan for you.'],
  ['^Errore:', 'Error:'],
  ['Non puoi modificare questo contenuto', 'You can\'t edit this content'],
  ['Solo chi l\'ha creato può modificarlo.', 'Only its creator can edit it.'],
  // ——— accesso
  ['Email o password errate.', 'Wrong email or password.'],
  ['Questa email è già registrata: usa "Accedi".', 'This email is already registered: use "Log in".'],
  ['Devi ancora confermare l\'email: apri il messaggio che ti abbiamo mandato (controlla anche lo spam).', 'You still need to confirm your email: open the message we sent you (check spam too).'],
  ['Non c\'è un account con questa email: registrati.', 'There\'s no account with this email: sign up.'],
  ['Password troppo debole: usa almeno 8 caratteri.', 'Password too weak: use at least 8 characters.'],
  ['Questa email è già nella tua rubrica.', 'This email is already in your contacts.'],
  ['Troppi tentativi ravvicinati: riprova tra qualche minuto.', 'Too many attempts: try again in a few minutes.'],
  ['Il server non risponde: controlla la connessione e riprova.', 'The server is not responding: check your connection and try again.'],
  ['Mostra password', 'Show password'],
  ['Lascia un ricordo dove è nato', 'Leave a memory where it was born'],
  ['Foto, video e audio fissati in un luogo. Si aprono solo quando ci arrivi.', 'Photos, videos and audio pinned to a place. They only open when you get there.'],
  ['Resti collegato su questo telefono: non dovrai rifare l\'accesso.', 'You stay logged in on this phone: no need to log in again.'],
  ['Modalità demo: i dati restano su questo telefono.', 'Demo mode: data stays on this phone.'],
  ['Entra con un link via email', 'Log in with an email link'],
  ['Scrivi prima la tua email qui sopra.', 'First type your email above.'],
  ['Ti abbiamo mandato un link per scegliere una nuova password a', 'We sent a link to choose a new password to'],
  ['Link di accesso inviato a', 'Login link sent to'],
  [': aprilo da questo telefono.', ': open it from this phone.'],
  ['nome@esempio.it', 'name@example.com'],
  ['Scegli una password (almeno 8 caratteri)', 'Choose a password (at least 8 characters)'],
  ['Crea il mio account', 'Create my account'],
  ['Quasi fatto! Abbiamo mandato un\'email di conferma a', 'Almost done! We sent a confirmation email to'],
  ['. Aprila da questo telefono: serve solo la prima volta, poi entrerai con email e password.', '. Open it from this phone: it\'s only needed the first time, then you\'ll log in with email and password.'],
  ['Ho letto l\'', 'I have read the '],
  ['e accetto il trattamento dei miei dati per usare il servizio.', 'and I accept the processing of my data to use the service.'],
  ['Acconsento all\'uso della posizione del telefono', 'I consent to the use of my phone\'s location'],
  ['solo', 'only'],
  ['mentre uso l\'app, per fissare e sbloccare i contenuti. La posizione non viene salvata nel mio profilo.', 'while I use the app, to pin and unlock content. My location is not saved in my profile.'],
  ['Come vuoi farti chiamare?', 'What should we call you?'],
  ['Es. Andrea', 'E.g. Andrea'],
  ['Benvenuto in Ubi', 'Welcome to Ubi'],
  ['Il nome è visibile a chi apre i tuoi contenuti.', 'Your name is visible to people who open your content.'],
  ['Continua', 'Continue'], ['Nuova password', 'New password'], ['Salva e continua', 'Save and continue'],
  ['Scegli la nuova password (almeno 8 caratteri)', 'Choose the new password (at least 8 characters)'],
  ['Accedi', 'Log in'], ['Registrati', 'Sign up'], ['Esci', 'Log out'], ['^Esci', 'Log out'], ['(o', '(or'], ['^Testo:', 'Text:'], ['^Altre email', 'Other emails'], ['^Contatti pubblici', 'Public contacts'], ['Password dimenticata?', 'Forgot your password?'],
  ['Email', 'Email'], ['Password', 'Password'], ['Nome', 'Name'],
  // ——— home e mappa
  ['^Ciao', 'Hi'], ['Ciao!', 'Hi!'],
  ['Nessun pin di questo tipo in questa zona: guarda i numeri sui bottoni, oppure tocca «Tutto».', 'No pins of this type in this area: check the numbers on the buttons, or tap «All».'],
  ['Nessun contenuto con questi filtri in questa zona.', 'No content with these filters in this area.'],
  ['Nessun biglietto in questa zona: sposta la mappa o lasciane uno tu.', 'No notes in this area: move the map or leave one yourself.'],
  ['Nessun contenuto in questa zona: sposta la mappa o lasciane uno tu.', 'No content in this area: move the map or leave something yourself.'],
  ['Accendi i bottoni per vedere solo quelle categorie (si sommano). «Tutto» rimette tutti i pin. Il numero dice quanti ce ne sono nella zona.', 'Turn on the buttons to see only those categories (they add up). «All» shows every pin again. The number tells how many are in the area.'],
  ['👤 Il mio profilo', '👤 My profile'], ['Il mio profilo', 'My profile'],
  ['💗 Ubi Dating · incontra chi ama i tuoi luoghi', '💗 Ubi Dating · meet people who love your places'],
  ['Carico i tuoi contenuti…', 'Loading your content…'],
  ['Non hai ancora lasciato nulla.', 'You haven\'t left anything yet.'],
  ['Inizia da un luogo che conta per te.', 'Start with a place that matters to you.'],
  ['🔍 Cerca nei miei contenuti (titolo, indizio, #tag)', '🔍 Search my content (title, hint, #tag)'],
  ['Ne mostro 200: scrivi qualcosa nella ricerca per trovare gli altri.', 'Showing 200: type something in the search to find the others.'],
  ['Centra sulla mia posizione', 'Center on my location'],
  ['＋ Lascia un contenuto in un luogo', '＋ Leave something in a place'],
  ['I miei contenuti', 'My content'],
  ['Condividi', 'Share'], ['Apri', 'Open'], ['Modifica', 'Edit'], ['Elimina', 'Delete'], ['Salva', 'Save'], ['Annulla', 'Cancel'],
  ['Conferma', 'Confirm'], ['Invia', 'Send'], ['Aggiungi', 'Add'], ['Verifica', 'Check'], ['Ritira', 'Withdraw'], ['Carico…', 'Loading…'],
  ['Caricamento…', 'Loading…'], ['Messaggi', 'Messages'], ['Profilo', 'Profile'], ['Guida e idee', 'Guide and ideas'],
  ['Invita un amico', 'Invite a friend'], ['Tutti i diritti riservati.', 'All rights reserved.'],
  ['— aprilo quando arrivi sul posto:', '— open it when you get there:'],
  ['Copiato ✓', 'Copied ✓'], ['Copia a mano il link', 'Copy the link manually'],
  ['Aprilo quando arrivi sul posto', 'Open it when you get there'],
  // ——— nuovo contenuto
  ['💗 Modifica il biglietto', '💗 Edit the note'], ['💗 Nuovo biglietto dating', '💗 New dating note'],
  ['⏳ Nuova capsula del tempo', '⏳ New time capsule'], ['Modifica contenuto', 'Edit content'], ['Nuovo contenuto', 'New content'],
  ['Come funziona la tappa', 'How the stage works'],
  ['scrivi cosa si vede prima di arrivare (es. «Dove il tram fa capolinea»).', 'write what you see before arriving (e.g. «Where the tram line ends»).'],
  ['^Nel', 'In the'], ['contenuto', 'content'],
  ['(testo, foto o video) metti l\'indizio per la tappa', '(text, photo or video) put the clue for stage'],
  ['oppure, se è l\'ultima, un messaggio di congratulazioni.', 'or, if it\'s the last one, a congratulations message.'],
  ['Le tappe dalla 2 in poi compaiono sulla mappa', 'Stages from 2 onwards appear on the map'],
  ['solo dopo aver trovato la precedente', 'only after finding the previous one'],
  ['Chi sblocca l\'', 'Whoever unlocks the '], ['ultima tappa', 'last stage'], ['riceve un', 'gets a'],
  ['codice premio unico', 'unique prize code'], ['da mostrarti.', 'to show you.'],
  ['Il link già condiviso resta lo stesso: chi lo apre vedrà la versione aggiornata.', 'The link already shared stays the same: whoever opens it will see the updated version.'],
  ['Come funziona il biglietto', 'How the note works'],
  ['Lo lasci in un luogo che ami: sulla mappa appare con il tuo pallino', 'You leave it in a place you love: on the map it shows with your dot'],
  ['Lo può aprire solo chi è iscritto a Ubi Dating (18+) ed è', 'Only Ubi Dating members (18+) who have'],
  ['arrivato fin lì', 'made it there can open it'],
  ['Resti', 'You stay'], ['anonimo', 'anonymous'],
  [': chi ti risponde vede solo il biglietto. Vi scoprite solo se scegliete entrambi «Voglio conoscerti».', ': whoever replies only sees the note. You reveal yourselves only if you both choose «I want to meet you».'],
  ['Consiglio:', 'Tip:'], ['registra un breve', 'record a short'], ['video dal vivo', 'live video'],
  [', sul posto: è il modo più sincero per presentarti.', ', on the spot: it\'s the most honest way to introduce yourself.'],
  ['Non scrivere dove abiti, il cognome o i tuoi orari. Scegli un luogo pubblico.', 'Don\'t write where you live, your surname or your routine. Choose a public place.'],
  ['1 · Cosa vuoi lasciare', '1 · What do you want to leave'],
  ['^Foto, video (max', 'Photo, video (max'], ['s) o audio', 's) or audio'],
  ['🎥 Registra ora un video', '🎥 Record a video now'], ['📷 Scatta ora', '📷 Take a photo now'],
  ['💡 Un', '💡 A'], ['video registrato in tempo reale', 'video recorded in real time'],
  [', sul posto e dedicato a chi lo aprirà, rende il pin molto più emozionante (max', ', on the spot and dedicated to whoever will open it, makes the pin much more moving (max'],
  ['s). Foto e video pesanti li', 's). Heavy photos and videos are'], ['alleggeriamo noi', 'shrunk by us'],
  ['sul tuo telefono prima di caricarli.', 'on your phone before uploading.'],
  ['Un file per contenuto.', 'One file per content.'], ['Vuoi lasciare tante foto?', 'Want to leave lots of photos?'],
  ['Crea un album condiviso (Google Foto, iCloud, Drive…), scegli', 'Create a shared album (Google Photos, iCloud, Drive…), choose'],
  ['e incolla il link dell\'album.', 'and paste the album link.'],
  ['Il tuo testo', 'Your text'], ['/2000 caratteri', '/2000 characters'],
  ['Qualsiasi link: un video (YouTube, Vimeo, Drive…), un percorso da seguire (Wikiloc, Komoot…), un sito, una mappa, un documento.', 'Any link: a video (YouTube, Vimeo, Drive…), a trail to follow (Wikiloc, Komoot…), a website, a map, a document.'],
  ['Tante foto in un pin:', 'Lots of photos in one pin:'],
  ['incolla il link di un album condiviso (Google Foto: album → Condividi → Crea link; iPhone: Foto → album condiviso → Sito web pubblico → copia il link). Puoi incollare anche tutto il messaggio di condivisione: il link lo troviamo noi. Per i video più lunghi di', 'paste the link of a shared album (Google Photos: album → Share → Create link; iPhone: Photos → shared album → Public Website → copy the link). You can also paste the whole share message: we\'ll find the link. For videos longer than'],
  ['Es. una dedica, le istruzioni per lo scatto, l\'indizio per la caccia al tesoro…', 'E.g. a dedication, instructions for the shot, the clue for the treasure hunt…'],
  ['https://…  oppure incolla il messaggio di condivisione', 'https://…  or paste the share message'],
  ['secondi caricali su YouTube (anche "non in elenco") e incolla qui il link.', 'seconds, upload them to YouTube (even "unlisted") and paste the link here.'],
  ['2 · Dove', '2 · Where'], ['📍 Usa la mia posizione attuale', '📍 Use my current location'],
  ['…oppure cerca un indirizzo o un luogo', '…or search for an address or a place'], ['🔎 Cerca', '🔎 Search'],
  ['…oppure scrivi le coordinate', '…or type the coordinates'], ['Imposta', 'Set'],
  ['…oppure tocca un punto sulla mappa (puoi anche trascinare lo spillo).', '…or tap a point on the map (you can also drag the pin).'],
  ['Si sblocca entro', 'Unlocks within'], ['Es. Alghero, via Sant\'Antioco', 'E.g. Alghero, via Sant\'Antioco'],
  ['3 · Descrizione', '3 · Description'], ['Titolo', 'Title'], ['Indizio', 'Hint'], ['Tag', 'Tags'],
  ['Es. Buon anniversario', 'E.g. Happy anniversary'],
  ['Es. Dove ci siamo detti sì, vicino alla fontana', 'E.g. Where we said yes, near the fountain'],
  ['Raccontati con i tag', 'Describe yourself with tags'], ['Aggiungi un tag tuo…', 'Add your own tag…'],
  ['Li vedono solo gli iscritti a Ubi Dating: aiutano a trovare chi cerca le tue stesse cose. Sono facoltativi.', 'Only Ubi Dating members see them: they help find people looking for the same things. They\'re optional.'],
  ['Si può aprire solo', 'Can only be opened'], ['da una data e un\'ora', 'from a date and time'],
  ['nel futuro (compleanni, anniversari, «da aprire tra 10 anni»…)', 'in the future (birthdays, anniversaries, «open in 10 years»…)'],
  ['Si apre dal', 'Opens from'], ['Dopo quella data si può aprire', 'After that date it can be opened'],
  ['anche da lontano', 'from anywhere'], [', senza andare sul posto', ', without going there'],
  ['Prima della data chi lo riceve vede solo titolo, indizio e il conto alla rovescia.', 'Before the date, recipients only see the title, hint and countdown.'],
  ['4 · Chi può aprirlo', '4 · Who can open it'], ['Chi può aprirlo', 'Who can open it'],
  ['💗 I biglietti dating sono', '💗 Dating notes are'], ['visibili a tutti', 'visible to everyone'],
  ['sulla mappa, ma solo gli iscritti a Ubi Dating (18+) che arrivano sul posto possono aprirli e risponderti. Ti avvisiamo via email a ogni risposta.', 'on the map, but only Ubi Dating members (18+) who reach the spot can open them and reply. We email you at every reply.'],
  ['(un tocco seleziona tutti i membri)', '(one tap selects all members)'], ['Dalla tua rubrica', 'From your contacts'],
  ['Carico la rubrica…', 'Loading contacts…'], ['＋ Aggiungi un contatto alla rubrica', '＋ Add a contact'],
  ['Salva e seleziona', 'Save and select'], ['Solo chi accede con queste email potrà vederlo.', 'Only people who log in with these emails will see it.'],
  ['email@esempio.it', 'email@example.com'], ['maria@esempio.it, luca@esempio.it', 'mary@example.com, luke@example.com'],
  ['Puoi anche mandare il link con WhatsApp.', 'You can also send the link via WhatsApp.'],
  ['Quando premi', 'When you press'], [', le persone scelte ricevono', ', the chosen people receive'],
  ['in automatico un\'email', 'an automatic email'], ['con il link al pin.', 'with the link to the pin.'],
  ['Dopo il salvataggio potrai avvisare le persone scelte con un\'email già scritta.', 'After saving you can notify the chosen people with a ready-made email.'],
  ['Nuova password (lascia vuoto per mantenere quella attuale)', 'New password (leave empty to keep the current one)'],
  ['🔒 password attuale mantenuta', '🔒 current password kept'], ['Lascia vuoto per nessuna password', 'Leave empty for no password'],
  ['Togli la password', 'Remove the password'], ['Chi sblocca il pin può', 'Whoever unlocks the pin can'],
  ['lasciarmi una risposta', 'leave me a reply'], ['(testo, foto, video o audio): mi arriva un\'email.', '(text, photo, video or audio): I get an email.'],
  ['I tuoi tag', 'Your tags'], ['Tag consigliati:', 'Suggested tags:'], ['Fissa nel luogo', 'Pin to the place'],
  ['✓ Link trovato:', '✓ Link found:'], ['Non trovo un link valido (deve iniziare con https://)', 'No valid link found (it must start with https://)'],
  ['✕ Togli il file e scegline un altro', '✕ Remove the file and choose another'],
  ['Riduco il video…', 'Shrinking the video…'], ['Anche ridotto è troppo pesante: accorcialo un po\'.', 'Even shrunk it\'s too large: make it a bit shorter.'],
  ['🎬 Riprova ad alleggerire', '🎬 Try shrinking again'],
  ['^Piano gratuito:', 'Free plan:'], ['hai finito i', 'you\'ve used up your'], ['(puoi fare pin di testo o link)', '(you can make text or link pins)'],
  ['ti restano', 'you have left'], ['file', 'files'],
  ['Punto fissato', 'Point set'], ['Cerco la posizione…', 'Finding your location…'],
  ['^Trovato:', 'Found:'], ['. Ora trascina lo spillo (o tocca la mappa) nel punto esatto.', '. Now drag the pin (or tap the map) to the exact spot.'],
  ['Scrivi almeno città e via, es. "Alghero, via Sant\'Antioco".', 'Type at least the city and street, e.g. "Alghero, via Sant\'Antioco".'],
  ['Cerco l\'indirizzo…', 'Searching the address…'],
  ['Ricerca non disponibile in questo momento, riprova tra poco.', 'Search unavailable right now, try again shortly.'],
  ['Nessun risultato. Prova a scrivere anche la città, oppure una via vicina, e poi sposta lo spillo.', 'No results. Try adding the city, or a nearby street, then move the pin.'],
  ['Scegli il risultato giusto:', 'Choose the right result:'],
  ['La rubrica è vuota: aggiungi qui sotto i contatti che usi spesso.', 'Your contacts are empty: add the people you use often below.'],
  ['Rubrica non disponibile.', 'Contacts unavailable.'], ['Scrivi un nome e un\'email valida.', 'Enter a name and a valid email.'],
  ['aggiunto alla rubrica e selezionato ✓', 'added to contacts and selected ✓'],
  ['^File attuale:', 'Current file:'],
  ['. Per sostituirlo scegli un nuovo file qui sopra (o registra/scatta ora): il vecchio verrà cancellato quando salvi.', '. To replace it choose a new file above (or record/shoot now): the old one will be deleted when you save.'],
  ['Posizione attuale. Per spostarla: trascina lo spillo, tocca un altro punto, cerca un indirizzo, usa il GPS o scrivi le coordinate.', 'Current position. To move it: drag the pin, tap another point, search an address, use GPS or type the coordinates.'],
  ['Inserisci un link valido (es. https://…). Puoi incollare anche il messaggio di condivisione.', 'Enter a valid link (e.g. https://…). You can also paste the share message.'],
  ['Scrivi il testo da lasciare in quel luogo.', 'Write the text to leave in that place.'],
  ['Prima tocca «🎬 Alleggerisci il video»: è troppo pesante per caricarlo così.', 'First tap «🎬 Shrink the video»: it\'s too large to upload as is.'],
  ['Scegli una foto, un video o un audio.', 'Choose a photo, a video or an audio file.'],
  ['Indica il luogo: GPS, indirizzo, coordinate o tocco sulla mappa.', 'Set the place: GPS, address, coordinates or a tap on the map.'],
  ['Dai un titolo al contenuto.', 'Give the content a title.'],
  ['Capsula del tempo: scegli la data e l\'ora di apertura.', 'Time capsule: choose the opening date and time.'],
  ['Capsula del tempo: la data deve essere nel futuro.', 'Time capsule: the date must be in the future.'],
  ['Attendi un attimo: sto caricando la rubrica.', 'Wait a moment: loading your contacts.'],
  ['^Email non valide:', 'Invalid emails:'],
  ['Scegli almeno una persona dalla rubrica o scrivi un\'email, oppure scegli "Tutti" o "Solo io".', 'Choose at least one person from your contacts or type an email, or choose "Everyone" or "Only me".'],
  ['Salva le modifiche', 'Save changes'],
  ['Invio automatico dell\'avviso in corso…', 'Sending the notification automatically…'],
  ['Invio automatico non riuscito', 'Automatic sending failed'], ['): il servizio email ha risposto', '): the email service replied'],
  ['. Usa il pulsante qui sotto.', '. Use the button below.'], ['Usa il pulsante qui sotto.', 'Use the button below.'],
  ['Nessuna email nuova da inviare (destinatari già avvisati o che non vogliono avvisi).', 'No new emails to send (recipients already notified or opted out).'],
  ['📧 Avvisa i destinatari via email', '📧 Notify recipients by email'], ['✉️ Scrivi l\'email con la mia posta', '✉️ Write the email with my mail app'],
  ['Fissato!', 'Pinned!'], ['» ora vive in quel luogo. Manda il link: si aprirà solo sul posto.', '» now lives in that place. Send the link: it will only open on the spot.'],
  // ——— apertura contenuto
  ['Apri il link ↗', 'Open the link ↗'], ['Apro il contenuto…', 'Opening the content…'],
  ['Questo contenuto è riservato. Accedi o registrati: se è per te, lo vedrai.', 'This content is private. Log in or sign up: if it\'s for you, you\'ll see it.'],
  ['Contenuto non disponibile', 'Content not available'], ['Non esiste, è stato rimosso, oppure non sei tra i destinatari.', 'It doesn\'t exist, was removed, or you\'re not among the recipients.'],
  ['Questa è la', 'This is'], ['della caccia al tesoro «', 'of the treasure hunt «'], ['Trova e sblocca prima la tappa', 'First find and unlock stage'],
  [': dopo, questa comparirà sulla mappa.', ': then this one will appear on the map.'], ['Vai alla mappa', 'Go to the map'],
  ['🗺️ Caccia al tesoro «', '🗺️ Treasure hunt «'], ['» · tappa', '» · stage'],
  ['⏳ Capsula del tempo · si apre dal', '⏳ Time capsule · opens on'], ['alle', 'at'], [', anche da lontano', ', from anywhere'], [', sul posto', ', on the spot'],
  ['💗 Biglietto Ubi Dating di', '💗 Ubi Dating note from'], ['💗 Biglietto Ubi Dating', '💗 Ubi Dating note'],
  [': chi l\'ha lasciato resta anonimo finché non vi scegliete entrambi.', ': whoever left it stays anonymous until you both choose each other.'],
  ['✏️ Modifica o sostituisci il contenuto', '✏️ Edit or replace the content'], ['🗑 Elimina questo pin', '🗑 Delete this pin'],
  ['Scopri Ubi', 'Discover Ubi'], ['Conferma: elimina per sempre', 'Confirm: delete forever'],
  ['Questo pin non ha destinatari scelti (è pubblico o solo tuo): condividi il link con WhatsApp o Copia.', 'This pin has no chosen recipients (it\'s public or only yours): share the link with WhatsApp or Copy.'],
  ['Attiva la posizione per sapere quanto manca', 'Turn on location to see how far it is'],
  ['Demo: tocca la mappa per simulare la tua posizione.', 'Demo: tap the map to simulate your location.'],
  ['Indicazioni per arrivarci ↗', 'Directions ↗'], ['Indicazioni per arrivarci', 'Directions'],
  ['Accedi per sbloccare', 'Log in to unlock'], ['Accedi per sbloccare.', 'Log in to unlock.'],
  ['I biglietti dating si aprono solo se sei iscritto a Ubi Dating (riservato ai maggiorenni).', 'Dating notes only open if you\'re a Ubi Dating member (adults only).'],
  ['💗 Iscriviti a Ubi Dating', '💗 Join Ubi Dating'], ['Iscriviti', 'Join'],
  ['Questa capsula si apre tra', 'This capsule opens in'], ['Quel giorno potrai aprirla da dove vuoi.', 'On that day you can open it from anywhere.'],
  ['Quel giorno dovrai essere sul posto.', 'On that day you\'ll need to be on the spot.'], ['🔓 Apri la capsula', '🔓 Open the capsule'],
  ['Sei arrivato: puoi sbloccare!', 'You\'ve arrived: you can unlock!'],
  ['Il telefono non permette a Ubi di usare la posizione.', 'Your phone doesn\'t allow Ubi to use your location.'],
  ['Posizione non disponibile: riprova all\'aperto.', 'Location unavailable: try again outdoors.'],
  ['Il contenuto è qui', 'The content is here'], ['🔓 Sblocca qui', '🔓 Unlock here'],
  ['Segnale GPS troppo impreciso: spostati all\'aperto e riprova.', 'GPS signal too imprecise: move outdoors and try again.'],
  ['Serve la password.', 'Password required.'], ['Password errata.', 'Wrong password.'],
  ['Troppi tentativi: riprova tra 15 minuti.', 'Too many attempts: try again in 15 minutes.'], ['Contenuto non disponibile.', 'Content not available.'],
  ['Questo biglietto si apre solo se sei iscritto a Ubi Dating (18+).', 'This note only opens if you\'re a Ubi Dating member (18+).'],
  ['È una capsula del tempo: non si può ancora aprire.', 'It\'s a time capsule: it can\'t be opened yet.'],
  ['Trova prima la tappa precedente della caccia al tesoro.', 'First find the previous stage of the treasure hunt.'],
  ['Non sono riuscito a ridurre il video: prova a registrarlo in qualità più bassa.', 'I couldn\'t shrink the video: try recording it at a lower quality.'],
  ['Il browser non ha fatto partire il video: tocca di nuovo il bottone.', 'The browser didn\'t start the video: tap the button again.'],
  ['Immagine non leggibile: prova con una foto JPG o PNG.', 'Unreadable image: try a JPG or PNG photo.'], ['Immagine non leggibile', 'Unreadable image'],
  ['Formato immagine non supportato: prova con JPG o PNG.', 'Image format not supported: try JPG or PNG.'],
  // ——— foto dating
  ['Elimina foto', 'Delete photo'], ['foto. Le vede', 'photos. Seen'], ['solo chi hai scelto e ti ha scelto', 'only by people you chose who chose you'],
  ['(doppio sì): prima resti anonimo/a.', '(double yes): until then you stay anonymous.'], ['Sicuro?', 'Sure?'],
  ['Foto', 'Photos'], ['Torna a Ubi Dating', 'Back to Ubi Dating'],
  ['Nessuna foto da mostrare. Le foto si vedono solo dopo che vi siete scelti a vicenda.', 'No photos to show. Photos are visible only after you\'ve chosen each other.'],
  // ——— capsule
  ['Un messaggio per il futuro.', 'A message for the future.'], ['Lasci un video, una foto o una lettera in un luogo e scegli', 'Leave a video, a photo or a letter in a place and choose'],
  ['da quando', 'from when'], ['si potrà aprire: tra un mese, al compleanno dei 18 anni, tra dieci anni.', 'it can be opened: in a month, on an 18th birthday, in ten years.'],
  ['Fino a quel momento chi lo riceve vede solo il titolo e il conto alla rovescia.', 'Until then recipients only see the title and the countdown.'],
  ['Decidi tu se, arrivata la data, serve andare sul posto oppure si apre', 'You decide whether, once the date comes, they need to go there or it opens'],
  ['＋ Crea una capsula del tempo', '＋ Create a time capsule'], ['Le mie capsule', 'My capsules'],
  ['Aperta dal', 'Open since'], ['Si apre il', 'Opens on'], ['· da ovunque', '· from anywhere'], ['· sul posto', '· on the spot'],
  ['Non hai ancora creato capsule del tempo.', 'You haven\'t created any time capsules yet.'], ['⏳ Capsula del tempo', '⏳ Time capsule'],
  // ——— caccia al tesoro
  ['🗺️ Gestisci la caccia e i premi', '🗺️ Manage the hunt and prizes'], ['🗺️ Caccia al tesoro', '🗺️ Treasure hunt'], ['Caccia al tesoro', 'Treasure hunt'],
  ['Hai completato «', 'You completed «'], ['🏁 Hai completato «', '🏁 You completed «'], ['Hai vinto:', 'You won:'], ['Premio già ritirato il', 'Prize already collected on'],
  ['Mostra questo codice', 'Show this code'], ['a chi ha organizzato la caccia per ritirare il premio. Il codice è solo tuo e vale una volta.', 'to the hunt organiser to collect the prize. The code is yours only and valid once.'],
  ['Peccato: i premi sono già stati vinti tutti. Grazie per aver giocato!', 'Too bad: all the prizes have already been won. Thanks for playing!'], ['Complimenti!', 'Congratulations!'],
  ['Una promo da giocare in città.', 'A promo to play around town.'], ['Crei la caccia e scegli il', 'Create the hunt and choose the'], ['numero di tappe', 'number of stages'],
  ['(es. 3): ognuna è un pin con un indizio. La tappa successiva compare solo dopo aver trovato la precedente.', '(e.g. 3): each is a pin with a clue. The next stage appears only after finding the previous one.'],
  [': lo verifichi qui e lo segni come ritirato.', ': you check it here and mark it as collected.'],
  ['Nuova caccia', 'New hunt'], ['Premio', 'Prize'], ['Numero massimo di vincitori', 'Maximum number of winners'], ['Crea la caccia', 'Create the hunt'],
  ['Es. La caccia della Lanterna', 'E.g. The Lanterna hunt'], ['Es. Una birra media o una maglietta', 'E.g. A medium beer or a T-shirt'],
  ['Nessuna caccia ancora.', 'No hunts yet.'], ['Caccia non trovata.', 'Hunt not found.'], ['Tappe', 'Stages'],
  ['Nessuna tappa: aggiungi la prima.', 'No stages: add the first one.'], ['＋ Aggiungi la tappa', '＋ Add the stage'],
  ['✅ Verifica un codice premio', '✅ Check a prize code'], ['Vincitori', 'Winners'], ['Es. A1B2C3', 'E.g. A1B2C3'],
  ['Condividi il link della', 'Share the link of'], ['tappa 1', 'stage 1'], ['(o lasciala visibile a tutti sulla mappa): le altre si scoprono giocando.', '(or leave it visible to everyone on the map): the others are discovered by playing.'],
  ['Codice', 'Code'], ['Vinto', 'Won'], ['Ritirato', 'Collected'], ['Le mie cacce', 'My hunts'], ['Elimina la caccia', 'Delete the hunt'],
  ['Ancora nessun vincitore.', 'No winners yet.'], ['✅ Codice valido! Consegna «', '✅ Valid code! Hand over «'], ['. Segnato come ritirato.', '. Marked as collected.'],
  ['il vincitore', 'the winner'], ['⚠️ Codice già usato il', '⚠️ Code already used on'], ['❌ Codice non valido per questa caccia.', '❌ Invalid code for this hunt.'],
  ['Conferma: elimina la caccia (le tappe restano come pin normali)', 'Confirm: delete the hunt (stages stay as normal pins)'],
  ['Pagina riservata all\'amministratore.', 'Admin-only page.'],
  // ——— invita e condividi
  ['Ti presento Ubi: lascia foto, video e messaggi in un luogo, si aprono solo quando ci arrivi. Provala:', 'Meet Ubi: leave photos, videos and messages in a place, they only open when you get there. Try it:'],
  ['Link copiato ✓ Su Instagram: crea una', 'Link copied ✓ On Instagram: create a'], ['storia', 'story'],
  ['→ tocca l\'icona degli sticker →', '→ tap the sticker icon →'], ['→ incolla. Nei post e nei messaggi diretti puoi incollarlo nel testo.', '→ paste. In posts and direct messages you can paste it in the text.'],
  ['Ti presento Ubi Dating: biglietti lasciati nei luoghi del cuore, si aprono solo arrivando lì. Per maggiorenni.', 'Meet Ubi Dating: notes left in beloved places, they only open when you get there. Adults only.'],
  ['Invito copiato: incollalo su WhatsApp o sui social.', 'Invite copied: paste it on WhatsApp or social media.'],
  ['Condivisione non riuscita: usa il pulsante WhatsApp.', 'Sharing failed: use the WhatsApp button.'],
  ['Ti presento Ubi Dating, per chi ama gli stessi luoghi:', 'Meet Ubi Dating, for people who love the same places:'],
  ['📤 Condividi', '📤 Share'], ['🔳 Card con QR', '🔳 QR card'], ['📲 Invita un amico', '📲 Invite a friend'],
  ['Fagli inquadrare il QR con la fotocamera, oppure condividi la card.', 'Have them scan the QR with their camera, or share the card.'],
  ['📤 Condividi la card', '📤 Share the card'], ['Card di Ubi con QR code per aprire ubipin.it', 'Ubi card with a QR code to open ubipin.it'],
  ['Salva immagine', 'Save image'], ['Vuoi la card nel Wallet?', 'Want the card in your Wallet?'],
  ['Salva l\'immagine, poi con un\'app gratuita come', 'Save the image, then with a free app like'], ['crea una card con QR', 'create a QR card'],
  ['e aggiungila al Wallet.', 'and add it to your Wallet.'], ['Link copiato ✓', 'Link copied ✓'], ['Copia link', 'Copy link'], ['Altro…', 'More…'], ['Altro', 'More'],
  ['Formato non supportato.', 'Format not supported.'],
  ['Non riesco a leggere la durata del file. Prova con un altro formato (MP4, M4A, MP3).', 'I can\'t read the file\'s duration. Try another format (MP4, M4A, MP3).'],
  // ——— risposte
  ['Anonima', 'Anonymous'], ['Anonimo', 'Anonymous'], ['Anonimo/a', 'Anonymous'],
  ['💬 Ancora nessuna risposta. Quando qualcuno sblocca il pin e ti risponde, ti arriva un\'email.', '💬 No replies yet. When someone unlocks the pin and replies, you get an email.'],
  ['Le risposte a questo pin sono disattivate (puoi attivarle da Modifica).', 'Replies to this pin are turned off (you can turn them on from Edit).'],
  ['Hai scelto 💗:', 'You chose 💗:'], ['aspetti la sua scelta.', 'waiting for their choice.'], ['(ha già scelto te!)', '(they already chose you!)'],
  ['💗 Vi siete scelti! Ora vedi chi è e potete scrivervi.', '💗 You chose each other! Now you can see who they are and write to each other.'],
  ['✓ Hai risposto il', '✓ You replied on'], ['^Hai inviato', 'You sent'], ['una foto', 'a photo'], ['un videomessaggio', 'a video message'], ['un audio', 'an audio'], ['una risposta', 'a reply'],
  ['Ritira la risposta', 'Withdraw the reply'], ['💌 Rispondi al biglietto', '💌 Reply to the note'], ['💬 Lascia una risposta a chi l\'ha creato', '💬 Leave a reply to its creator'],
  ['💡 Un videomessaggio registrato qui, adesso, vale più di mille parole.', '💡 A video message recorded here, now, is worth a thousand words.'],
  ['🎥 Videomessaggio', '🎥 Video message'], ['📷 Foto', '📷 Photo'], ['🎙 Audio', '🎙 Audio'], ['Messaggio', 'Message'],
  ['(facoltativo se alleghi un file)', '(optional if you attach a file)'],
  ['Resti anonimo/a: vi scoprite solo se scegliete entrambi «Voglio conoscerti».', 'You stay anonymous: you reveal yourselves only if you both choose «I want to meet you».'],
  ['Riceverà un\'email e vedrà il tuo nome.', 'They\'ll get an email and see your name.'],
  ['Es. Anch\'io salgo qui ogni estate…', 'E.g. I come up here every summer too…'], ['Es. Che bel ricordo, grazie!', 'E.g. What a lovely memory, thank you!'],
  ['✕ Togli il file', '✕ Remove the file'], ['Scrivi un messaggio o allega un video, una foto o un audio.', 'Write a message or attach a video, a photo or an audio file.'],
  ['Carico il file…', 'Uploading the file…'], ['Invio…', 'Sending…'], ['Risposta inviata ✓', 'Reply sent ✓'],
  ['Il creatore del pin riceverà un\'email.', 'The pin\'s creator will get an email.'], ['Invia la risposta', 'Send the reply'],
  ['💗 Vi siete scelti! Il biglietto è di', '💗 You chose each other! The note is from'],
  ['💗 Ha scelto di conoscerti! Tocca «Voglio conoscerti» per scoprirvi.', '💗 They chose to meet you! Tap «I want to meet you» to reveal yourselves.'],
  ['Hai scelto 💗: aspetti la sua scelta. Se sceglie anche lei/lui, vedrete i vostri nomi e potrete scrivervi.', 'You chose 💗: waiting for their choice. If they choose you too, you\'ll see each other\'s names and can write to each other.'],
  ['Restate anonimi finché non scegliete entrambi «Voglio conoscerti».', 'You stay anonymous until you both choose «I want to meet you».'],
  ['📷 Le sue foto', '📷 Their photos'], ['💗 Voglio conoscerti', '💗 I want to meet you'], ['«Voglio conoscerti»', '«I want to meet you»'], ['Conferma: ritira', 'Confirm: withdraw'],
  // ——— iscrizione dating
  ['Dichiaro di avere', 'I declare that I am'], ['almeno 18 anni', 'at least 18 years old'], ['e che la data di nascita indicata è vera.', 'and that the date of birth given is true.'],
  ['^Sono', 'I am'], ['l\'unico responsabile', 'solely responsible'],
  ['di ciò che pubblico, dei messaggi che invio e degli incontri che decido di fare. Ubi non verifica l\'identità degli utenti e non è responsabile del loro comportamento.', 'for what I publish, the messages I send and the meetings I decide to have. Ubi does not verify users\' identity and is not responsible for their behaviour.'],
  ['Non pubblicherò contenuti sessuali, offensivi o illegali, né immagini di altre persone senza il loro consenso, né dati che permettano di trovarmi (indirizzo, cognome, orari).', 'I will not publish sexual, offensive or illegal content, images of other people without their consent, or details that allow me to be found (address, surname, routine).'],
  ['Ho capito che', 'I understand that'], ['resto anonimo', 'I stay anonymous'],
  ['finché io e l\'altra persona non scegliamo entrambi «Voglio conoscerti», e che posso ritirare risposte e biglietti in ogni momento.', 'until the other person and I both choose «I want to meet you», and that I can withdraw replies and notes at any time.'],
  ['Incontrerò chi conosco qui solo in', 'I will meet people I get to know here only in'], ['luoghi pubblici', 'public places'],
  [', avvisando una persona di fiducia, e segnalerò comportamenti scorretti a info@ubipin.it.', ', telling someone I trust, and I will report misconduct to info@ubipin.it.'],
  ['Acconsento espressamente al trattamento della mia data di nascita, del mio genere (mostrato come pallino rosa o azzurro) e della mia partecipazione a Ubi Dating, come descritto nell\'', 'I expressly consent to the processing of my date of birth, my gender (shown as a pink or blue dot) and my participation in Ubi Dating, as described in the '],
  ['informativa privacy', 'privacy policy'], ['Informativa privacy', 'Privacy policy'],
  ['Incontra chi ama i tuoi stessi luoghi.', 'Meet people who love the same places as you.'],
  ['(un video dal vivo, una foto, un testo) in un posto che ami: una vetta, un sentiero, una spiaggia, un rifugio.', '(a live video, a photo, a text) in a place you love: a summit, a trail, a beach, a mountain hut.'],
  ['Lo può aprire solo chi è iscritto e', 'Only members who'], ['arriva fin lì', 'get there'],
  ['Chi lo apre può risponderti con un videomessaggio, una foto o un testo: ti arriva un\'email.', 'Whoever opens it can reply with a video message, a photo or a text: you get an email.'],
  ['Restate', 'You stay'], ['anonimi', 'anonymous'], ['finché non scegliete entrambi «Voglio conoscerti». Poi potete scrivervi.', 'until you both choose «I want to meet you». Then you can write to each other.'],
  ['Donna', 'Woman'], ['Uomo', 'Man'], ['Data di nascita', 'Date of birth'],
  ['Serve solo a verificare che tu sia maggiorenne: non viene mostrata a nessuno.', 'Only used to check that you\'re an adult: it\'s never shown to anyone.'],
  ['Consensi informati', 'Informed consent'], ['Entra in Ubi Dating', 'Join Ubi Dating'],
  ['Scegli Donna o Uomo.', 'Choose Woman or Man.'], ['Ubi Dating è riservato ai maggiorenni (18+).', 'Ubi Dating is for adults only (18+).'],
  ['Per entrare devi accettare tutti i consensi.', 'To join you must accept all the consents.'],
  ['Biglietti lasciati da chi ama questi luoghi:', 'Notes left by people who love these places:'], ['lei,', 'her,'], ['lui. Si aprono solo sul posto.', 'him. They only open on the spot.'],
  ['＋ Lascia un biglietto in un luogo che ami', '＋ Leave a note in a place you love'], ['I miei biglietti', 'My notes'], ['📷 Le mie foto', '📷 My photos'], ['Le mie foto', 'My photos'], ['Le mie risposte', 'My replies'],
  ['🛡️ Sicurezza', '🛡️ Safety'], ['Incontra le persone solo in luoghi pubblici e avvisa qualcuno di fiducia.', 'Meet people only in public places and tell someone you trust.'],
  ['Non condividere indirizzo, cognome o orari finché non ti senti sicuro/a.', 'Don\'t share your address, surname or routine until you feel safe.'],
  ['Comportamenti scorretti? Scrivi a', 'Misconduct? Write to'], ['Esci da Ubi Dating', 'Leave Ubi Dating'],
  ['Conferma: esci da Ubi Dating (i tuoi biglietti restano finché non li elimini)', 'Confirm: leave Ubi Dating (your notes stay until you delete them)'],
  ['Apri e vedi le risposte', 'Open and see the replies'], ['Non hai ancora lasciato biglietti.', 'You haven\'t left any notes yet.'],
  ['Scegli un luogo che ami davvero.', 'Choose a place you truly love.'], ['Conferma eliminazione', 'Confirm deletion'], ['Hai risposto il', 'You replied on'],
  ['Quando sblocchi un biglietto e rispondi, lo ritrovi qui.', 'When you unlock a note and reply, you\'ll find it here.'], ['^da', 'by'],
  // ——— profilo e rubrica
  ['Foto, presentazione e contatti sono visibili a chi può vedere i tuoi pin. I contatti sono tutti facoltativi.', 'Photo, bio and contacts are visible to people who can see your pins. All contacts are optional.'],
  ['📷 Scegli foto', '📷 Choose photo'], ['Togli foto', 'Remove photo'], ['Nome visibile', 'Display name'], ['Chi sono (max 300 caratteri)', 'About me (max 300 characters)'],
  ['Es. Guida turistica a Roma, appassionato di fotografia e trekking.', 'E.g. Tour guide in Rome, into photography and trekking.'],
  ['Sito web', 'Website'], ['@nomeutente', '@username'], ['Email pubblica', 'Public email'], ['contatti@esempio.it', 'contact@example.com'],
  ['Anche senza contatti pubblici, gli altri possono scriverti con i', 'Even without public contacts, others can write to you with'], ['messaggi di Ubi', 'Ubi messages'],
  [', senza vedere la tua email.', ', without seeing your email.'], ['Vedi come ti vedono gli altri', 'See how others see you'], ['· Per eliminare l\'account scrivi a', '· To delete your account write to'],
  ['Il sito deve essere un indirizzo valido (https://…).', 'The website must be a valid address (https://…).'], ['Nome Instagram non valido.', 'Invalid Instagram name.'],
  ['Numero WhatsApp non valido: usa il prefisso internazionale, es. +39 333 1234567.', 'Invalid WhatsApp number: use the international prefix, e.g. +44 7700 900123.'],
  ['Email pubblica non valida.', 'Invalid public email.'], ['Salvo…', 'Saving…'], ['Profilo salvato ✓', 'Profile saved ✓'], ['Salva il profilo', 'Save the profile'],
  ['👥 Gruppi', '👥 Groups'], ['📒 Rubrica', '📒 Contacts'], ['📒 La mia rubrica', '📒 My contacts'], ['La mia rubrica', 'My contacts'], ['Rubrica', 'Contacts'],
  ['I contatti a cui mandi i pin più spesso. Quando crei un pin con "Persone scelte" li trovi come pulsanti da toccare, e con i', 'The contacts you send pins to most often. When you create a pin with "Chosen people" you find them as buttons to tap, and with'],
  ['li selezioni tutti insieme. La rubrica la vedi solo tu.', 'you select them all at once. Only you can see your contacts.'],
  ['Usa l\'email con cui la persona accede (o accederà) a Ubi.', 'Use the email the person logs in (or will log in) to Ubi with.'],
  ['(facoltativi, separati da virgola)', '(optional, comma-separated)'], ['Con i gruppi, quando crei un pin selezioni tutti i membri con un solo tocco.', 'With groups, when you create a pin you select all members with one tap.'],
  ['Es. Maria', 'E.g. Mary'], ['Es. famiglia, calcetto, amici', 'E.g. family, football, friends'], ['🔎 Cerca nella rubrica', '🔎 Search contacts'],
  ['Nuovo contatto', 'New contact'], ['Nessun contatto. Aggiungi il primo qui sopra.', 'No contacts. Add the first one above.'], ['Nessun risultato.', 'No results.'],
  ['Email non valida.', 'Invalid email.'], ['Contatto aggiornato ✓', 'Contact updated ✓'], ['aggiunto ✓', 'added ✓'], ['Modifica contatto', 'Edit contact'],
  ['Carico il profilo…', 'Loading the profile…'], ['Profilo non disponibile', 'Profile not available'],
  ['Puoi vedere il profilo di chi ha pin che tu puoi aprire.', 'You can see the profile of people whose pins you can open.'],
  ['💬 WhatsApp', '💬 WhatsApp'], ['✏️ Modifica il mio profilo', '✏️ Edit my profile'], ['✉️ Scrivi a', '✉️ Write to'], ['✉️ Scrivi', '✉️ Write'],
  ['I tuoi pin visibili agli altri', 'Your pins visible to others'], ['I pin di', 'Pins by'], ['Nessun pin da mostrare.', 'No pins to show.'], ['Torna alla mappa', 'Back to the map'],
  // ——— messaggi
  ['^Tu:', 'You:'], ['Nessun messaggio.', 'No messages.'], ['Apri il profilo di un autore o un suo pin e tocca', 'Open an author\'s profile or one of their pins and tap'],
  ['Conversazione non disponibile', 'Conversation not available'], ['Utente', 'User'], ['A proposito di:', 'About:'], ['Scrivi il primo messaggio.', 'Write the first message.'],
  ['Scrivi un messaggio…', 'Write a message…'], ['Tutti i messaggi', 'All messages'], ['Non puoi più scrivere a questo utente.', 'You can no longer write to this user.'],
  // ——— disiscrizione e varie
  ['✓ Fatto', '✓ Done'], ['Non riceverai più avvisi email da Ubi. Potrai comunque aprire i contenuti che ti vengono condivisi, entrando in Ubi.', 'You won\'t get any more email notifications from Ubi. You can still open content shared with you by logging in to Ubi.'],
  ['Link non valido', 'Invalid link'], ['Il link di disiscrizione è incompleto o è stato modificato. Usa quello presente in fondo all\'email.', 'The unsubscribe link is incomplete or was changed. Use the one at the bottom of the email.'],
  ['Qualcosa è andato storto', 'Something went wrong'], ['Non siamo riusciti a registrare la richiesta. Riprova tra qualche minuto.', 'We couldn\'t record the request. Try again in a few minutes.'],
  ['Vai a Ubi', 'Go to Ubi'], ['Torna a Ubi', 'Back to Ubi'], ['📍 La posizione', '📍 Location'], ['^Errore di avvio:', 'Startup error:'],
  // ——— FAQ
  ['Tutto quello che serve per usare Ubi, passo passo, e qualche idea per iniziare.', 'Everything you need to use Ubi, step by step, and some ideas to get started.'],
  ['Come si usa', 'How to use it'], ['Idee', 'Ideas'],
  ['Cos’è Ubi?', 'What is Ubi?'], ['Ubi ti permette di', 'Ubi lets you'], ['lasciare un contenuto in un luogo', 'leave something in a place'],
  [': una foto, un video (fino a 60 secondi), un audio, un testo o un link. Chi lo riceve lo vede sulla mappa, ma può', ': a photo, a video (up to 60 seconds), an audio, a text or a link. Recipients see it on the map, but can'],
  ['aprirlo solo quando arriva lì', 'only open it when they get there'], ['con il telefono.', 'with their phone.'],
  ['📍 La posizione non funziona? Come attivarla', '📍 Location not working? How to turn it on'], ['Se Ubi dice che', 'If Ubi says it'],
  ['non riesce a trovare la tua posizione', 'can\'t find your location'],
  [', di solito è perché il telefono non ha ancora dato il permesso a Safari (o a Chrome). Si sistema una volta sola.', ', it\'s usually because your phone hasn\'t yet given permission to Safari (or Chrome). You only need to fix it once.'],
  ['iPhone e iPad (Safari)', 'iPhone and iPad (Safari)'], ['Impostazioni', 'Settings'], ['(l\'icona grigia con l\'ingranaggio ⚙️).', '(the grey gear icon ⚙️).'],
  ['Tocca', 'Tap'], ['Privacy e sicurezza', 'Privacy & Security'], ['Localizzazione', 'Location Services'],
  ['e controlla che l\'interruttore in alto sia', 'and check that the switch at the top is'], ['attivo', 'on'],
  ['Nella stessa pagina scorri l\'elenco fino a', 'On the same page scroll the list down to'], ['Siti web di Safari', 'Safari Websites'], [': scegli', ': choose'],
  ['Mentre usi l\'app', 'While Using the App'], ['e attiva', 'and turn on'], ['Posizione esatta', 'Precise Location'],
  ['(senza, la posizione è troppo approssimativa per sbloccare i pin).', '(without it, the location is too approximate to unlock pins).'],
  ['Torna a', 'Go back to'], ['e scendi fino a', 'and scroll down to'], ['(sui modelli più recenti:', '(on newer models:'], ['Impostazioni → App → Safari', 'Settings → Apps → Safari'],
  ['Scorri', 'Scroll'], ['fino in fondo', 'to the bottom'], [', alla sezione', ', to the section'], ['Impostazioni per i siti web', 'Settings for Websites'], [', tocca', ', tap'],
  ['Posizione', 'Location'], ['e scegli', 'and choose'], ['Chiedi', 'Ask'], ['oppure', 'or'], ['Consenti', 'Allow'],
  ['Torna su Safari,', 'Go back to Safari,'], ['ricarica ubipin.it', 'reload ubipin.it'], ['e, quando compare la richiesta, tocca', 'and, when the prompt appears, tap'],
  ['Scorciatoia: con ubipin.it aperto in Safari, tocca l\'icona a sinistra dell\'indirizzo (', 'Shortcut: with ubipin.it open in Safari, tap the icon to the left of the address ('],
  ['o ☰) →', 'or ☰) →'], ['Impostazioni sito web', 'Website Settings'],
  ['. Se usi Ubi dall\'icona nella schermata Home valgono le stesse impostazioni di Safari: dopo averle cambiate chiudi Ubi e riaprila.', '. If you use Ubi from the Home Screen icon, Safari\'s settings apply: after changing them close Ubi and reopen it.'],
  ['Scorri dall\'alto dello schermo e attiva', 'Swipe down from the top of the screen and turn on'], ['(o da', '(or from'], ['Impostazioni → Posizione', 'Settings → Location'],
  [', con', ', with'], ['Precisione della posizione', 'Location Accuracy'], ['attiva).', 'on).'],
  ['Con ubipin.it aperto in Chrome, tocca l\'icona a sinistra dell\'indirizzo →', 'With ubipin.it open in Chrome, tap the icon to the left of the address →'],
  ['Autorizzazioni', 'Permissions'], ['Impostazioni sito', 'Site settings'], ['Ricarica la pagina.', 'Reload the page.'],
  ['Il permesso c\'è ma la posizione è imprecisa?', 'Permission is given but the location is inaccurate?'],
  ['Esci all\'aperto, lontano da palazzi alti, tieni acceso il Wi-Fi (aiuta anche se non sei connesso) e aspetta qualche secondo: per sbloccare serve una precisione di almeno 100 metri.', 'Go outdoors, away from tall buildings, keep Wi-Fi on (it helps even if you\'re not connected) and wait a few seconds: unlocking needs an accuracy of at least 100 metres.'],
  ['1 · Registrati e installa l’app', '1 · Sign up and install the app'], ['Apri Ubi, tocca', 'Open Ubi, tap'],
  [': nome, email, password (almeno 8 caratteri) e i due consensi.', ': name, email, password (at least 8 characters) and the two consents.'],
  ['Resti collegato: non dovrai rifare l\'accesso su quel telefono.', 'You stay logged in: no need to log in again on that phone.'],
  ['Mettila nella schermata Home', 'Put it on your Home Screen'], [', così si apre come un\'app:', ', so it opens like an app:'],
  ['iPhone (Safari): tasto Condividi', 'iPhone (Safari): Share button'], ['Aggiungi alla schermata Home', 'Add to Home Screen'],
  ['Android (Chrome): menu', 'Android (Chrome): menu'], ['Installa app', 'Install app'], ['Aggiungi a schermata Home', 'Add to Home screen'],
  ['Quando il telefono chiede l\'accesso alla', 'When the phone asks for access to your'], ['posizione', 'location'], [', rispondi', ', answer'],
  [': serve per fissare e sbloccare i contenuti.', ': it\'s needed to pin and unlock content.'],
  ['Tutti i tag', 'All tags'], ['Indizio (visibile prima dello sblocco)', 'Hint (visible before unlocking)'], ['2 · La mappa', '2 · The map'], ['Dopo l\'accesso vedi la mappa con i', 'After logging in you see the map with'],
  ['tuoi contenuti', 'your content'], [', quelli', ', the'], ['pubblici', 'public'], ['e quelli che qualcuno ha lasciato', 'content and what someone left'], ['per te', 'for you'],
  ['Ogni cerchio indica il tipo:', 'Each circle shows the type:'], ['immagine,', 'image,'], ['video,', 'video,'], ['testo,', 'text,'], ['link,', 'link,'],
  ['audio. I tuoi hanno il bordo scuro.', 'audio. Yours have a dark border.'], ['Tocca un cerchio', 'Tap a circle'], ['per aprire la scheda del contenuto.', 'to open the content card.'],
  ['Il pulsante', 'The'], ['in alto riporta la mappa dove sei tu.', 'button at the top brings the map back to where you are.'], ['Filtri', 'Filters'],
  [': sotto la mappa tocca un tipo (es.', ': below the map tap a type (e.g.'], [') e/o uno o più', ') and/or one or more'], ['(es.', '(e.g.'],
  [') per vedere solo quei contenuti. Si combinano:', ') to see only that content. They combine:'], ['Video + #tramonto', 'Video + #tramonto'],
  ['mostra solo i video di tramonti.', 'shows only sunset videos.'], ['azzera.', 'resets.'],
  ['Galleria', 'Gallery'], ['3 · Lascia un contenuto', '3 · Leave something'], ['Cosa', 'What'], ['(foto, video max 60 s, audio),', '(photo, video max 60 s, audio),'],
  ['(fino a 2000 caratteri) o', '(up to 2000 characters) or'],
  ['(qualsiasi indirizzo: video su YouTube o altri siti, percorsi Wikiloc/Komoot, pagine web, mappe; puoi incollare anche il messaggio di condivisione).', '(any address: videos on YouTube or other sites, Wikiloc/Komoot trails, web pages, maps; you can also paste the share message).'],
  ['Dove', 'Where'], [', in quattro modi:', ', in four ways:'], ['Usa la mia posizione', 'Use my location'], ['se sei sul posto;', 'if you\'re on the spot;'],
  ['cerca un indirizzo', 'search for an address'], ['Alghero, via Sant\'Antioco', 'Alghero, via Sant\'Antioco'],
  [') e poi trascina lo spillo nel punto esatto; scrivi le', ') and then drag the pin to the exact spot; type the'], ['coordinate', 'coordinates'], ['); oppure', '); or'],
  ['tocca la mappa', 'tap the map'], ['e trascina lo spillo.', 'and drag the pin.'], ['Raggio', 'Radius'],
  [': da quanti metri si sblocca (consigliato 30–50 m; in città il GPS può sbagliare di qualche decina di metri).', ': from how many metres it unlocks (30–50 m recommended; in cities GPS can be off by a few dozen metres).'],
  ['e', 'and'], ['indizio', 'hint'], [': l\'indizio si vede', ': the hint is visible'], ['prima', 'before'], ['dello sblocco e aiuta a trovare il punto.', 'unlocking and helps find the spot.'],
  [': tocca quelli adatti o scrivine di tuoi (max 8). Servono a ritrovare i contenuti con i filtri.', ': tap the right ones or write your own (max 8). They help find content with the filters.'],
  [': Persone scelte', ': Chosen people'], ['(tocca i nomi della tua', '(tap the names in your'], ['rubrica', 'contacts'], ['o scrivi le email),', 'or type the emails),'],
  ['o', 'or'], ['. Puoi aggiungere una', '. You can add a'], ['password', 'password'],
  ['4 · Condividi', '4 · Share'], ['Dopo il salvataggio, o dalla lista con', 'After saving, or from the list with'], [', hai il', ', you get the'], ['link', 'link'],
  ['del contenuto.', 'to the content.'], ['Mandalo con', 'Send it with'], ['(SMS, email, social).', '(SMS, email, social).'], ['Se hai scelto', 'If you chose'],
  [', chi riceve il link deve accedere a Ubi', ', whoever receives the link must log in to Ubi'], ['con la stessa email', 'with the same email'], ['che hai indicato.', 'you entered.'],
  ['Se c\'è una password, comunicala a parte (o lasciala come indovinello!).', 'If there\'s a password, share it separately (or leave it as a riddle!).'],
  ['5 · Sblocca un contenuto', '5 · Unlock content'], ['Apri il link (o tocca il cerchio sulla mappa).', 'Open the link (or tap the circle on the map).'],
  ['Vedi il titolo, l\'indizio, la mappa e', 'You see the title, the hint, the map and'], ['quanti metri mancano', 'how many metres are left'], ['apre il navigatore.', 'opens your navigation app.'],
  ['Quando la distanza diventa verde (', 'When the distance turns green ('], ['Sei arrivato', 'You\'ve arrived'], ['), tocca', '), tap'],
  ['e inserisci la password se richiesta.', 'and enter the password if needed.'], ['Una volta sbloccato, puoi', 'Once unlocked, you can'], ['rivederlo ovunque', 'see it again anywhere'],
  [', anche da casa.', ', even from home.'], ['Se dice', 'If it says'], ['GPS impreciso', 'GPS imprecise'], [': spostati all\'aperto, lontano da edifici alti, e riprova.', ': move outdoors, away from tall buildings, and try again.'],
  ['6 · Gestisci i tuoi contenuti', '6 · Manage your content'], ['Sotto la mappa trovi', 'Below the map you find'], ['(tu li vedi sempre) o', '(you can always see them) or'],
  ['(tocca due volte per confermare: il file viene cancellato).', '(tap twice to confirm: the file is deleted).'],
  ['6b · Il tuo profilo e i messaggi', '6b · Your profile and messages'], ['👤 Profilo', '👤 Profile'], ['in alto (o la tua foto in home): aggiungi una', 'at the top (or your photo on the home screen): add a'],
  ['foto', 'photo'], [', una breve', ', a short'], ['presentazione', 'bio'], ['e, se vuoi, i', 'and, if you like, your'], ['contatti pubblici', 'public contacts'],
  ['(sito, Instagram, WhatsApp, email). Sono tutti facoltativi.', '(website, Instagram, WhatsApp, email). They\'re all optional.'],
  ['Chi apre un tuo pin vede la tua foto e il tuo nome: toccandoli apre il tuo', 'Whoever opens your pin sees your photo and name: tapping them opens your'], ['profilo', 'profile'],
  [', con i contatti e l\'elenco dei tuoi pin pubblici.', ', with your contacts and the list of your public pins.'], ['Nella scheda di un pin tocca', 'On a pin\'s card tap'],
  ['per mandare un messaggio privato all\'autore. La tua email non viene mostrata.', 'to send the author a private message. Your email is not shown.'],
  ['(dalla home o dal profilo): salva nome ed email delle persone a cui mandi i pin; nella creazione li scegli con un tocco. Puoi anche aggiungere un contatto al volo dal modulo del pin. La rubrica la vedi solo tu.', '(from the home screen or your profile): save the names and emails of people you send pins to; when creating a pin you pick them with one tap. You can also add a contact on the fly from the pin form. Only you can see your contacts.'],
  ['I messaggi arrivano nella busta', 'Messages arrive in the envelope'], ['in alto: il numero arancione indica quelli da leggere.', 'at the top: the orange number shows the unread ones.'],
  ['Puoi scrivere a chi ha pin che puoi vedere, e rispondere a chi ti ha scritto.', 'You can write to people whose pins you can see, and reply to people who wrote to you.'],
  ['6c · Rispondere a un pin', '6c · Replying to a pin'], ['Dopo aver', 'After'], ['sbloccato', 'unlocking'], ['un pin sul posto, sotto il contenuto trovi', 'a pin on the spot, below the content you find'],
  ['Lascia una risposta', 'Leave a reply'], [': un testo, una foto, un audio o un', ': a text, a photo, an audio or a'], ['videomessaggio', 'video message'], ['registrato lì, in quel momento.', 'recorded there, at that moment.'],
  ['Chi ha creato il pin riceve un\'', 'The pin\'s creator gets an '], ['email', 'email'], ['e trova la risposta aprendo il pin.', 'and finds the reply by opening the pin.'],
  ['Quando crei un pin puoi disattivare le risposte (casella in fondo, sezione 4).', 'When you create a pin you can turn off replies (checkbox at the bottom, section 4).'],
  ['Puoi ritirare la tua risposta quando vuoi; il creatore può eliminarla.', 'You can withdraw your reply whenever you want; the creator can delete it.'],
  ['👥 Gruppi: mandare un pin a più persone insieme', '👥 Groups: sending a pin to several people at once'], ['e, in ogni contatto, scrivi uno o più', 'and, in each contact, write one or more'],
  ['gruppi', 'groups'], ['separati da virgola (es.', 'separated by commas (e.g.'], ['famiglia, calcetto', 'family, football'], ['Quando crei un pin con', 'When you create a pin with'],
  [', sopra i contatti trovi i pulsanti', ', above the contacts you find the buttons'], [': un tocco seleziona tutti i membri, un secondo tocco li toglie.', ': one tap selects all members, a second tap removes them.'],
  ['Tutti ricevono l\'email con il link e solo loro potranno sbloccarlo.', 'They all get the email with the link and only they can unlock it.'],
  ['Da home tocca', 'From home tap'], ['Crea una capsula', 'Create a capsule'], ['(oppure, in qualsiasi nuovo pin, spunta', '(or, in any new pin, tick'],
  ['Scegli', 'Choose'], ['data e ora', 'date and time'], ['di apertura: fino ad allora si vedono solo titolo, indizio e conto alla rovescia.', 'of opening: until then only the title, hint and countdown are visible.'],
  ['Decidi se, arrivata la data, bisogna essere', 'Decide whether, once the date comes, people need to be'], ['sul posto', 'on the spot'], ['oppure si apre', 'or it opens'],
  ['Idee: una lettera per i 18 anni di tuo figlio, un video per il decimo anniversario, un messaggio da riaprire tra un anno nello stesso posto.', 'Ideas: a letter for your child\'s 18th birthday, a video for a tenth anniversary, a message to reopen in a year in the same place.'],
  ['🗺️ Caccia al tesoro (anche per locali e pub)', '🗺️ Treasure hunt (also for venues and pubs)'], [', dai un nome, scrivi il', ', give it a name, write the'], ['premio', 'prize'],
  ['(es. «una merenda o una maglietta») e quanti regali al massimo.', '(e.g. «a snack or a T-shirt») and the maximum number of gifts.'],
  ['Aggiungi le', 'Add the'], ['tappe', 'stages'], ['(es. 3). In ognuna: nel campo', '(e.g. 3). In each one: in the'],
  ['cosa si vede prima, nel contenuto l\'indizio per la tappa successiva.', 'field, what you see beforehand; in the content, the clue for the next stage.'],
  ['La tappa 2 compare sulla mappa solo dopo aver trovato la 1, la 3 dopo la 2.', 'Stage 2 appears on the map only after finding stage 1, stage 3 after stage 2.'],
  ['Chi sblocca l\'ultima riceve un', 'Whoever unlocks the last one gets a'], ['codice unico', 'unique code'], ['. Il gestore lo scrive in', '. The organiser enters it in'],
  ['Verifica un codice premio', 'Check a prize code'], [': se è valido viene segnato come ritirato e non si può riusare.', ': if valid it\'s marked as collected and can\'t be reused.'],
  ['Pubblicizza il link della tappa 1 sui social o con un QR nel locale.', 'Promote the stage 1 link on social media or with a QR code at your venue.'],
  ['📤 Condividere su WhatsApp, Facebook, TikTok, Telegram e Instagram', '📤 Sharing on WhatsApp, Facebook, TikTok, Telegram and Instagram'], ['Sotto ogni pin creato, e nel riquadro', 'Below every pin you create, and in the'],
  [', trovi le icone dei social: un tocco apre l\'app con il link già pronto.', ' box, you find the social icons: one tap opens the app with the link ready.'],
  ['non permette di condividere un link con un tocco: Ubi lo', 'doesn\'t allow sharing a link with one tap: Ubi'], ['copia', 'copies it'],
  ['e apre Instagram. Crea una', 'and opens Instagram. Create a'], [', tocca l\'icona degli sticker →', ', tap the sticker icon →'], ['e incolla. Nei messaggi diretti basta incollarlo.', 'and paste. In direct messages just paste it.'],
  ['apre il menu di condivisione del telefono (Messaggi, email, Signal…).', 'opens the phone\'s share menu (Messages, email, Signal…).'],
  ['📸 Mettere un post o un reel di Instagram in un pin', '📸 Putting an Instagram post or reel in a pin'], ['Su Instagram apri il post o il reel e tocca l\'icona', 'On Instagram open the post or reel and tap the'],
  ['(l\'aeroplanino ✈️) →', 'icon (the paper plane ✈️) →'], ['. Per un profilo: ⋯ in alto →', '. For a profile: ⋯ at the top →'], ['Copia URL del profilo', 'Copy profile URL'],
  ['In Ubi crea un nuovo pin, scegli il tipo', 'In Ubi create a new pin, choose the type'], ['incolla', 'paste'],
  ['(va bene anche tutto il testo copiato: il link lo troviamo noi).', '(the whole copied text is fine too: we\'ll find the link).'],
  ['Scegli il luogo e salva: chi sblocca il pin vedrà il pulsante', 'Choose the place and save: whoever unlocks the pin will see the'], ['Apri il link', 'Open the link'], [', che apre Instagram.', ' button, which opens Instagram.'],
  ['Nota: i post di', 'Note: posts from'], ['profili privati', 'private profiles'], ['li vede solo chi ti segue, e Instagram può chiedere di accedere.', 'are only visible to your followers, and Instagram may ask people to log in.'],
  ['💗 Ubi Dating', '💗 Ubi Dating'], ['Riservato ai', 'For'], ['maggiorenni', 'adults only'], ['. Si entra da', '. Join from'],
  ['in home: indichi genere e data di nascita e accetti i consensi. Sei responsabile di ciò che pubblichi e degli incontri che fai.', 'on the home screen: enter your gender and date of birth and accept the consents. You\'re responsible for what you publish and the meetings you have.'],
  ['Lasci un', 'You leave a'], ['biglietto', 'note'], ['in un luogo che ami (meglio un video dal vivo): sulla mappa appare con un pallino', 'in a place you love (a live video is best): on the map it shows with a'],
  ['rosa', 'pink'], ['(lei) o', 'dot (her) or a'], ['azzurro', 'blue'], ['(lui), visibile a tutti.', 'one (him), visible to everyone.'],
  ['Lo può aprire e rispondere solo chi è iscritto e', 'Only members who'], ['arriva sul posto', 'reach the spot'], [': avrete già una passione in comune.', ' can open it and reply: you\'ll already share a passion.'],
  ['Siete', 'You are'], [': vi scoprite solo se entrambi toccate', ': you reveal yourselves only if you both tap'], ['. Da lì vedete i nomi e potete scrivervi.', '. From then on you see each other\'s names and can write to each other.'],
  ['In', 'In'], ['puoi caricare fino a', 'you can upload up to'], ['6 foto', '6 photos'], [': le vede solo chi ha fatto con te il doppio sì («📷 Le sue foto»).', ': only people who gave you a double yes can see them («📷 Their photos»).'],
  ['Incontratevi solo in luoghi pubblici e segnalate abusi a info@ubipin.it.', 'Meet only in public places and report abuse to info@ubipin.it.'],
  ['7 · Account e accesso', '7 · Account and login'], ['Resti collegato finché non tocchi', 'You stay logged in until you tap'], ['in fondo alla pagina.', 'at the bottom of the page.'],
  ['scrivi l\'email e tocca il pulsante: ti arriva un link per sceglierne una nuova. Aprilo con lo', 'type your email and tap the button: you\'ll get a link to choose a new one. Open it with the'],
  ['stesso browser', 'same browser'], ['in cui usi Ubi.', 'you use Ubi in.'], ['Se usi Ubi dalla schermata Home su iPhone, la prima volta dovrai accedere anche lì.', 'If you use Ubi from the Home Screen on iPhone, the first time you\'ll need to log in there too.'],
  ['8 · Privacy e sicurezza', '8 · Privacy and safety'], ['La posizione del telefono è usata', 'Your phone\'s location is used'], ['solo mentre usi l\'app', 'only while you use the app'],
  ['e non viene salvata nel profilo.', 'and is not saved in your profile.'], ['I file sono in un archivio privato: chi non è autorizzato', 'Files are kept in private storage: anyone not authorised'],
  ['non può scaricarli', 'cannot download them'], [', neanche conoscendo il link.', ', even knowing the link.'], ['La distanza e la password sono', 'Distance and password are'],
  ['verificate dal server', 'checked by the server'], [', non solo dal telefono.', ', not just by the phone.'], ['Pubblica solo contenuti', 'Only publish content that is'], ['tuoi', 'yours'],
  ['e con il permesso delle persone riprese.', 'and with the permission of the people shown.'],
  ['Limiti utili da sapere', 'Useful limits to know'], ['Video: massimo', 'Video: max'], ['60 secondi', '60 seconds'], ['(per i più lunghi usa un', '(for longer ones use a'],
  ['a YouTube o a un altro sito).', 'to YouTube or another site).'], ['Gli indirizzi web scritti nei testi e negli indizi diventano', 'Web addresses written in texts and hints become'], ['cliccabili', 'clickable'],
  ['File: massimo', 'Files: max'], ['uno per contenuto', 'one per content'], ['caratteri. Tag:', 'characters. Tags:'], ['per contenuto.', 'per content.'],
  ['Più foto nello stesso pin?', 'Several photos in one pin?'], ['Crea un album condiviso e lascia il suo', 'Create a shared album and leave its'],
  ['Google Foto: apri l\'album →', 'Google Photos: open the album →'], ['Crea link', 'Create link'], ['→ copia.', '→ copy.'],
  ['iPhone: app Foto → album condiviso →', 'iPhone: Photos app → shared album →'], ['Persone', 'People'], ['→ attiva', '→ turn on'], ['Sito web pubblico', 'Public Website'],
  ['→ copia il link.', '→ copy the link.'], ['Google Drive: cartella →', 'Google Drive: folder →'], ['→ «Chiunque abbia il link» → copia.', '→ «Anyone with the link» → copy.'],
  ['Il link si apre solo a chi sblocca il pin, ma chiunque lo riceva in altro modo può vederlo: non condividerlo altrove.', 'The link only opens for people who unlock the pin, but anyone who gets it some other way can see it: don\'t share it elsewhere.'],
  ['Raggio di sblocco: da 10 a 500 metri.', 'Unlock radius: 10 to 500 metres.'],
  ['👨‍👩‍👧 Famiglia', '👨‍👩‍👧 Family'], ['Auguri sul posto', 'Wishes on the spot'],
  [': un video di buon compleanno o di anniversario da aprire al ristorante della festa o nel luogo del "sì".', ': a happy birthday or anniversary video to open at the party restaurant or where you said "yes".'],
  ['Ricordi per i figli', 'Memories for your children'], [': un video nel parco dove giocavano da piccoli, da scoprire quando ci torneranno da grandi.', ': a video in the park where they played as kids, to discover when they return as adults.'],
  ['Regali', 'Gifts'], [': un indizio in ogni stanza o nel quartiere che porta al regalo nascosto.', ': a clue in every room or around the neighbourhood leading to the hidden gift.'],
  ['Istruzioni', 'Instructions'], [': nella casa al mare, "come accendere lo scaldabagno" o "dove si buttano i rifiuti", da aprire solo lì. (Mai codici di allarmi o casseforti!)', ': in the holiday home, "how to turn on the water heater" or "where the rubbish goes", to open only there. (Never alarm or safe codes!)'],
  ['Messaggi dei nonni', 'Messages from grandparents'], [': un audio con una storia di famiglia nel paese d\'origine.', ': an audio with a family story in the home village.'],
  ['❤️ Coppia', '❤️ Couples'], ['Una dedica sulla panchina del primo appuntamento, con password = la data in cui vi siete conosciuti.', 'A dedication on the bench of your first date, with password = the date you met.'],
  ['Una proposta di matrimonio: il video si sblocca solo arrivati al belvedere.', 'A marriage proposal: the video unlocks only when you reach the viewpoint.'],
  ['Una mappa dei vostri luoghi: un contenuto per ogni tappa della vostra storia.', 'A map of your places: one item for each step of your story.'],
  ['📷 Fotografi', '📷 Photographers'], ['Farsi conoscere', 'Get known'], [': lascia le tue foto migliori,', ': leave your best photos,'], ['pubbliche', 'public'],
  [', nei punti in cui le hai scattate, con nel testo il link al tuo sito o profilo. Chi passa di lì scopre il tuo lavoro.', ', where you took them, with a link to your site or profile in the text. Passers-by discover your work.'],
  ['"Replica lo scatto"', '"Recreate the shot"'], [': usa il tipo', ': use the type'], ['(o una foto con indizio) e scrivi:', '(or a photo with a hint) and write:'],
  ['punto esatto e', 'exact spot and'], ['direzione', 'direction'], ['(es. "verso nord-ovest, la cupola allineata al lampione");', '(e.g. "facing north-west, the dome lined up with the lamppost");'],
  ['ora e luce', 'time and light'], ['(es. "20 minuti dopo il tramonto, ottobre");', '(e.g. "20 minutes after sunset, October");'], ['attrezzatura', 'gear'],
  [': obiettivo e lunghezza focale;', ': lens and focal length;'], ['impostazioni', 'settings'], [': ISO, tempo, diaframma, filtri, cavalletto sì/no;', ': ISO, shutter speed, aperture, filters, tripod yes/no;'],
  ['un consiglio di composizione.', 'a composition tip.'], ['Workshop', 'Workshops'], [': un percorso di tappe con un esercizio fotografico in ognuna.', ': a route of stages with a photo exercise at each one.'],
  ['⚽ Sport', '⚽ Sport'], ['^Il', 'Your'], ['tuo', 'own'], ['video della partita girato dagli spalti, lasciato fuori dallo stadio: chi c\'era può rivivere il gol.', 'video of the match shot from the stands, left outside the stadium: those who were there can relive the goal.'],
  ['gol di tuo figlio', 'your child\'s goal'], ['al campetto, da riscoprire tra qualche anno.', 'at the local pitch, to rediscover in a few years.'],
  ['Gare di motori (es. Formula 1 a Monza): il tuo racconto', 'Motor racing (e.g. Formula 1 at Monza): your account'], ['della gara vista da una curva, lasciato in quella curva.', 'of the race seen from a bend, left at that bend.'],
  ['Una', 'A'], ['premiazione emblematica', 'memorable award ceremony'], [': foto e ricordi della squadra nel luogo della festa.', ': team photos and memories where the celebration took place.'],
  ['Percorsi di corsa o bici: un consiglio a ogni tappa ("qui inizia la salita, gestisci il fiato").', 'Running or cycling routes: a tip at each stage ("the climb starts here, pace yourself").'],
  ['⚠️ Usa solo video e foto', '⚠️ Only use videos and photos'], ['girati da te', 'you shot yourself'], [': le riprese TV e le immagini ufficiali sono protette dal diritto d\'autore.', ': TV footage and official images are protected by copyright.'],
  ['Nel campo', 'In the'], ['4–8 tappe', '4–8 stages'], ['raggiungibili a piedi e il premio finale.', 'reachable on foot and the final prize.'],
  ['Per ogni tappa crea un contenuto', 'For each stage create a'], ['(o un audio/video) con', '(or an audio/video) with'], ['l\'indizio della tappa successiva', 'the clue for the next stage'],
  ['(visibile prima dello sblocco) scrivi un aiuto per trovare il punto esatto.', 'field (visible before unlocking) write a help to find the exact spot.'], ['Usa un', 'Use a'], ['raggio piccolo', 'small radius'],
  ['(20–30 m) e il tag', '(20–30 m) and the tag'], ['Visibilità:', 'Visibility:'], ['con le email dei giocatori, oppure', 'with the players\' emails, or'], ['con una', 'with a'],
  ['che si trova nella tappa precedente.', 'found at the previous stage.'], ['Dai ai giocatori', 'Give the players'], ['solo il link della prima tappa', 'only the link to the first stage'],
  [': il resto lo scopriranno camminando.', ': they\'ll discover the rest by walking.'], ['Prova il percorso tu prima di lanciarlo (tu vedi sempre i tuoi contenuti).', 'Test the route yourself before launching it (you can always see your own content).'],
  ['🏛️ Guide e turismo', '🏛️ Guides and tourism'], ['Un breve video o audio di spiegazione davanti a ogni punto di interesse (es. ingressi e dettagli del Colosseo).', 'A short explanatory video or audio at each point of interest (e.g. the Colosseum\'s entrances and details).'],
  ['Testi con curiosità che si aprono solo sul posto: il visitatore guarda il monumento mentre legge.', 'Texts with fun facts that open only on the spot: visitors look at the monument as they read.'],
  ['Presto: tour a tappe che le guide potranno vendere.', 'Coming soon: stage tours that guides can sell.'],
  ['✈️ Viaggi e quotidiano', '✈️ Travel and everyday life'], ['Un diario di viaggio: un contenuto "Solo io" in ogni luogo visitato, da ritrovare sulla mappa.', 'A travel diary: an "Only me" item in every place you visit, to find again on the map.'],
  ['Il piatto da ordinare in quella trattoria, il sentiero giusto per la cima, il punto migliore per il tramonto.', 'The dish to order at that trattoria, the right trail to the summit, the best spot for the sunset.'],
  ['Trekking', 'Trekking'], [': all\'inizio del sentiero lascia un', ': at the start of the trail leave a'],
  ['alla mappa interattiva del percorso (Wikiloc, Komoot…) e, lungo la strada, consigli sui bivi e sui punti panoramici.', 'to the route\'s interactive map (Wikiloc, Komoot…) and, along the way, tips on junctions and viewpoints.'],
  ['Lo stesso luogo nelle quattro stagioni: torna e lascia una foto ogni volta.', 'The same place in all four seasons: come back and leave a photo each time.'],
  ['Sponsor', 'Sponsor'],
];

// Frasi con numeri o nomi dentro.
const R = [
  [/^(💗 Dating · )?Pubblico(?= ·|$)/, '$1Public'], [/^(💗 Dating · )?Solo io(?= ·|$)/, '$1Only me'], [/^(💗 Dating · )?Destinatari scelti(?= ·|$)/, '$1Chosen recipients'],
  [/^(\d+) di (\d+) contenuti$/, '$1 of $2 items'],
  [/^Caccia al tesoro · tappa (\d+)$/, 'Treasure hunt · stage $1'],
  [/\((\d+) destinatari[oi] in copia nascosta\): devi solo premere Invia\./, '($1 recipient(s) in Bcc): just press Send.'],
  [/Si apre la tua app di posta con l'email già scritta/, 'Your mail app opens with the email already written'],
  [/✓ Avviso inviato automaticamente a (\d+) person[ae]/, '✓ Notification sent automatically to $1 people'],
  [/\((\d+) già avvisat[ae] o che non vogliono avvisi\)/, '($1 already notified or opted out)'],
  [/🗺️ Tappa (\d+) di (\d+) trovata! La tappa (\d+) ora compare sulla mappa: segui l'indizio qui sopra\./, '🗺️ Stage $1 of $2 found! Stage $3 now appears on the map: follow the clue above.'],
  [/^Sbloccato a (\d+) m dal punto ✓$/, 'Unlocked $1 m from the spot ✓'], [/^Sbloccato ✓$/, 'Unlocked ✓'],
  [/^Avvicinati ancora \(si apre entro (\d+) m\)/, 'Get closer (opens within $1 m)'],
  [/^Sei a (.+): avvicinati ancora\.$/, 'You\'re $1 away: get closer.'],
  [/^Il video dura (\d+) s: il massimo è (\d+)\./, 'The video lasts $1 s: the maximum is $2.'],
  [/ Accorcialo, oppure caricalo su YouTube e usa "Link"\./, ' Shorten it, or upload it to YouTube and use "Link".'],
  [/^Il video pesa (\d+) MB \(max (\d+)\) e questo browser non sa ridurlo\. Registralo in qualità più bassa \(su iPhone: Impostazioni › Fotocamera › Registra video › 720p\) oppure usa un link YouTube\./, 'The video is $1 MB (max $2) and this browser can\'t shrink it. Record it at a lower quality (on iPhone: Settings › Camera › Record Video › 720p) or use a YouTube link.'],
  [/^🎬 Alleggerisci il video \(circa (\d+) secondi\)$/, '🎬 Shrink the video (about $1 seconds)'],
  [/^Pesa (\d+) MB: lo riduciamo noi sul tuo dispositivo\. Tieni lo schermo acceso e resta su questa pagina\.$/, 'It\'s $1 MB: we\'ll shrink it on your device. Keep the screen on and stay on this page.'],
  [/^Fatto ✓ Da (\d+) MB a ([\d.]+) MB\.$/, 'Done ✓ From $1 MB to $2 MB.'],
  [/^(\d+) video$/, '$1 videos'],
  [/^Massimo (\d+) tag per contenuto\.$/, 'Max $1 tags per content.'],
  [/^Carico (\d+) foto…$/, 'Uploading $1 photos…'],
  [/^(\d+)\/(\d+) foto\. Le vede $/, '$1/$2 photos. Seen '],
  [/^Le foto di /, 'Photos of '],
  [/^· max (\d+) vincitori$/, '· max $1 winners'], [/ · max (\d+) vincitori$/, ' · max $1 winners'],
  [/^· vincitori: /, '· winners: '],
  [/^(\d+) pin$/, '$1 pins'], [/^(\d+) file$/, '$1 files'],
  [/^Tappa (\d+)$/, 'Stage $1'], [/^🗺️ Tappa (\d+) · /, '🗺️ Stage $1 · '], [/^tappa (\d+)$/, 'stage $1'],
  [/^della caccia al tesoro «/, 'of the treasure hunt «'],
  [/^ha lasciato per te un contenuto su Ubi/, 'left something for you on Ubi'],
  [/^ di (\d+)$/, ' of $1'],
  [/\(facoltativ[oaie]\)/g, '(optional)'],
];

// ——— motore
const WHOLE = new Map(), START = [], END = [], LONG = new Map();
for (const [k, v0] of D) {
  const v = XL ? (XL.D[k] ?? v0) : v0;   // senza traduzione resta l'inglese
  if (k.startsWith('^')) START.push([k.slice(1), v]);
  else if (k.endsWith('$') && k.length > 1) END.push([k.slice(0, -1), v]);
  else { WHOLE.set(k, v); if (k.length >= 10 && /\s/.test(k)) LONG.set(k, v); }
}
if (XL) { const have = new Set(D.map((r) => r[0])); for (const [k, v] of Object.entries(XL.D)) if (!have.has(k)) WHOLE.set(k, v); }   // frasi dei testi con T2
const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const LONG_RE = LONG.size ? new RegExp([...LONG.keys()].sort((a, b) => b.length - a.length).map(reEsc).join('|'), 'g') : null;
START.sort((a, b) => b[0].length - a[0].length);

export function tr(s) {
  if (LANG === 'it' || s == null) return s;
  const str = String(s).replace(/\s+/g, ' ');
  const t = str.trim();
  if (!t || !/[A-Za-zÀ-ù]/.test(t)) return str;
  if (WHOLE.has(t)) return str.replace(t, () => WHOLE.get(t));
  let out = str;
  for (let i = 0; i < R.length; i++) out = out.replace(R[i][0], XL?.R?.[i] ?? R[i][1]);
  for (const [k, v] of START) {
    const lead = out.match(/^\s*/)[0];
    if (out.startsWith(k, lead.length) && !/[A-Za-zÀ-ù]/.test(out.charAt(lead.length + k.length) || ' ')) { out = lead + v + out.slice(lead.length + k.length); break; }
  }
  for (const [k, v] of END) if (out.trimEnd().endsWith(k)) { out = out.replace(new RegExp(reEsc(k) + '(\\s*)$'), v + '$1'); break; }
  if (LONG_RE) out = out.replace(LONG_RE, (m) => LONG.get(m));
  return out;
}

// Per i testi che app.js scrive già in italiano e inglese: con spagnolo, tedesco e francese si traduce l'italiano, altrimenti resta l'inglese.
export const T2 = (it, en) => {
  if (LANG === 'it') return it;
  if (LANG === 'en') return en;
  const o = tr(it);
  return o !== String(it).replace(/\s+/g, ' ') ? o : en;
};
// Come T2 ma per tutte e cinque le lingue (testi corti scritti a mano).
export const L5 = (it, en, es, de, fr) => ({ it, en, es, de, fr })[LANG] ?? en;

// Contenuti degli utenti e curiosità: non si traducono.
const SKIP = '[translate="no"], .textbody, .hint, .bio, .bubble, .chip.static, .adtxt, .item .t, .reply .t, script, style, textarea, .leaflet-control-attribution';
const ATTRS = ['placeholder', 'title', 'aria-label', 'alt'];
const done = new WeakMap();

function fixText(n) {
  const p = n.parentElement;
  if (!p || p.closest(SKIP)) return;
  const v = n.nodeValue;
  if (done.get(n) === v) return;
  const o = tr(v);
  if (o !== v) n.nodeValue = o;
  done.set(n, o);
}
function fixEl(el) {
  if (el.closest(SKIP)) return;
  for (const a of ATTRS) {
    const v = el.getAttribute(a);
    if (v) { const o = tr(v); if (o !== v) el.setAttribute(a, o); }
  }
  if (el.tagName === 'A' && el.getAttribute('href') === 'privacy.html') el.setAttribute('href', 'privacy-en.html');
  if (el.tagName === 'INPUT' && /^(button|submit)$/.test(el.type) && el.value) el.value = tr(el.value);
}
function walk(root) {
  if (root.nodeType === 3) { fixText(root); return; }
  if (root.nodeType !== 1) return;
  if (root.closest && root.closest(SKIP)) return;
  fixEl(root);
  const it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, {
    acceptNode: (x) => (x.nodeType === 1 && x.matches(SKIP) ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT),
  });
  let x;
  while ((x = it.nextNode())) { if (x.nodeType === 3) fixText(x); else fixEl(x); }
}

// Menu per scegliere la lingua (italiano, inglese, spagnolo, tedesco, francese).
export function openLangMenu() {
  if (document.getElementById('langmenu')) return;
  const wrap = document.createElement('div');
  wrap.id = 'langmenu'; wrap.setAttribute('translate', 'no');
  wrap.style.cssText = 'position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,.45);display:flex;align-items:center;justify-content:center;padding:20px';
  const box = document.createElement('div');
  box.style.cssText = 'background:#fff;color:#1f3a5f;border-radius:16px;padding:18px;width:min(320px,100%);box-shadow:0 10px 40px rgba(0,0,0,.35);font:16px system-ui,sans-serif';
  const h = document.createElement('div');
  h.textContent = '🌐 Lingua · Language · Idioma · Sprache · Langue';
  h.style.cssText = 'font-weight:700;margin-bottom:12px;text-align:center;font-size:14px';
  box.appendChild(h);
  for (const l of LANGS) {
    const b = document.createElement('button');
    b.type = 'button'; b.textContent = LANG_LABEL[l] + (l === LANG ? '  ✓' : '');
    b.style.cssText = 'display:block;width:100%;margin:6px 0;padding:12px;border-radius:10px;border:2px solid ' + (l === LANG ? '#e8743b' : '#d5dbe6') + ';background:#fff;color:#1f3a5f;font-size:17px;cursor:pointer';
    b.addEventListener('click', () => { wrap.remove(); if (l !== LANG) setLang(l); });
    box.appendChild(b);
  }
  wrap.appendChild(box);
  wrap.addEventListener('click', (e) => { if (e.target === wrap) wrap.remove(); });
  document.body.appendChild(wrap);
}

function langLink() {
  const f = document.querySelector('footer.foot');
  if (!f || f.querySelector('#langsw')) return;
  const a = document.createElement('a');
  a.href = '#'; a.id = 'langsw'; a.setAttribute('translate', 'no');
  a.textContent = LANG_LABEL[LANG];
  a.addEventListener('click', (e) => { e.preventDefault(); openLangMenu(); });
  f.insertBefore(document.createTextNode(' · '), f.querySelector('br'));
  f.insertBefore(a, f.querySelector('br'));
}

export function startI18n() {
  document.documentElement.lang = LANG;
  langLink();
  const hb = document.getElementById('langbtn');
  if (hb) { hb.textContent = '🌐 ' + LANG.toUpperCase(); hb.onclick = openLangMenu; }
  if (LANG === 'it') return;
  document.title = XL?.meta?.title || 'Ubi — leave a memory where it was born';
  const md = document.querySelector('meta[name="description"]');
  if (md) md.content = XL?.meta?.desc || 'Pin photos, videos and audio to a place: they unlock only when you get there.';
  for (const f of ['alert', 'confirm', 'prompt']) {
    const orig = window[f].bind(window);
    window[f] = (m, ...r) => orig(tr(m), ...r);
  }
  walk(document.body);
  new MutationObserver((ms) => {
    for (const m of ms) {
      if (m.type === 'characterData') fixText(m.target);
      else if (m.type === 'attributes') fixEl(m.target);
      else m.addedNodes.forEach(walk);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
}
