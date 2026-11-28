# Strumenti di Ubi (senza intelligenza artificiale)

Comandi fissi per i lavori ripetitivi: girano da soli e non consumano il limite di Claude.

| Comando | Cosa fa | Tempo |
|---|---|---|
| `sh strumenti/prepara-prova.sh` | Crea il sito di prova in modalità demo in `/tmp/seedtest/site` (stessa config della produzione, senza Supabase). | 1 s |
| `python3 strumenti/collaudo.py` | Apre 30 pagine come ospite e come utente, con GPS attivo e negato (60 controlli): errori JavaScript, pagine vuote, testo «undefined/null/NaN», pulsanti senza testo. Stampa solo i problemi. `--foto` salva gli screenshot in `/tmp/collaudo`; si possono indicare solo alcune pagine: `collaudo.py faq arte`. | ~75 s |
| `strumenti/pubblica.sh "descrizione"` | Nuova versione in un comando: numero +1, cache dei telefoni, sintassi, collaudo, riga in `VERSIONI.md`, commit, tag, push, registrazione del codice. Se il collaudo fallisce non pubblica. `FIRMA_COMMIT` = righe di attribuzione da aggiungere ai commit. | ~90 s |

Il collaudo automatico non sostituisce il controllo dei contenuti (testi veri, regole sul 112, grafica): quello resta da fare guardando le pagine toccate.

| `strumenti/video.sh cap_xxx.py funzione Nome.mp4 [chiave]` | Rifà un video tutorial: registrazione, montaggio, copia in `video/`, durata vera in `VIDEOS`, foglio dei fotogrammi in `/tmp/video-fotogrammi.jpg` e ultimo fotogramma in `/tmp/video-ultimo.jpg`. | ~20–60 s |
| `strumenti/riepilogo.sql` | Una sola interrogazione con i numeri di Ubi (iscritti, pin, aperture, segnalazioni, artisti, mostre). Si lancia con lo strumento SQL del connettore Supabase. | 1 s |
