#!/bin/sh
# Rifà un video tutorial in un solo comando, senza guidare i passaggi a mano.
#   strumenti/video.sh cap_radio.py radioamatori Ubi-tutorial-radioamatori.mp4 [chiave_VIDEOS]
# Fa: sito di prova, copia degli strumenti in /home/claude/video, registrazione (Playwright),
# montaggio (ffmpeg), copia in video/, durata vera aggiornata in VIDEOS (se dai la chiave),
# e un foglio unico con tutti i fotogrammi da guardare: /tmp/video-fotogrammi.jpg (+ ultimo fotogramma).
set -e
R=$(cd "$(dirname "$0")/.." && pwd); S="$R/video/sorgenti"; W=/home/claude/video
CAP="$1"; FUNC="$2"; OUT="$3"; KEY="$4"
[ -n "$OUT" ] || { echo "Uso: strumenti/video.sh cap_xxx.py funzione Nome-video.mp4 [chiave_VIDEOS]"; exit 1; }
sh "$R/strumenti/prepara-prova.sh" >/dev/null
mkdir -p "$W"; cp "$S"/cap_lib.py "$S"/compose.py "$S"/cap_utenti.py "$S"/minileaflet.js "$S"/qrm.mjs "$S"/sheet.py "$S/$CAP" "$W"/
cd "$W"
echo "→ registrazione…"; python3 "$CAP" "$FUNC" >/tmp/video-reg.log 2>&1 || { tail -5 /tmp/video-reg.log; exit 1; }
echo "→ montaggio…"; python3 compose.py "$W/$FUNC" "/tmp/$OUT.tmp.mp4" >/tmp/video-mont.log 2>&1 || { tail -5 /tmp/video-mont.log; exit 1; }
mv "/tmp/$OUT.tmp.mp4" "$R/video/$OUT"
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$R/video/$OUT" | awk '{printf "%d", $1+0.5}')
python3 sheet.py "$FUNC" >/dev/null && mv "/tmp/sh_$FUNC.jpg" /tmp/video-fotogrammi.jpg
ffmpeg -v error -y -sseof -0.1 -i "$R/video/$OUT" -frames:v 1 -vf scale=360:-1 /tmp/video-ultimo.jpg
if [ -n "$KEY" ]; then
  sed -i -E "s#(^  $KEY: \{ f: 'video/$OUT', s: )[0-9]+#\1$DUR#" "$R/app.js"
  grep -q "$KEY: { f: 'video/$OUT', s: $DUR" "$R/app.js" && echo "VIDEOS.$KEY aggiornato a $DUR s" || echo "ATTENZIONE: chiave $KEY non trovata in VIDEOS, durata da mettere a mano: $DUR s"
fi
echo "Pronto: video/$OUT ($DUR s, $(du -h "$R/video/$OUT" | cut -f1)). Guarda /tmp/video-fotogrammi.jpg e /tmp/video-ultimo.jpg prima di pubblicare."
