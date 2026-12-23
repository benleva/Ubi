#!/bin/sh
# Pubblica una nuova versione di Ubi in un solo comando:
#   strumenti/pubblica.sh "Descrizione breve della modifica"
# Fa: numero di versione +1, cache dei telefoni, controllo sintassi, collaudo completo,
# riga in VERSIONI.md, commit, tag, push e registrazione del codice del commit.
# Si ferma al primo errore: se il collaudo fallisce non pubblica nulla.
set -e
cd "$(dirname "$0")/.."
D="$1"
[ -n "$D" ] || { echo 'Uso: strumenti/pubblica.sh "descrizione"'; exit 1; }
[ -n "$(git status --porcelain)" ] || { echo "Nessuna modifica da pubblicare."; exit 1; }
OLD=$(sed -n "s/.*APP_VERSION = 'v\.\([0-9]*\)'.*/\1/p" app.js | head -1)
[ -n "$OLD" ] || { echo "Non trovo il numero di versione in app.js"; exit 1; }
NEW=$((OLD + 1)); V="v.$NEW"
sed -i "s/APP_VERSION = 'v\.$OLD'/APP_VERSION = '$V'/" app.js
node strumenti/conoscenza.js >/dev/null
./aggiorna-versione.sh >/dev/null
node --input-type=module --check < app.js || { echo "ERRORE di sintassi in app.js"; git checkout app.js index.html; exit 1; }
if [ "$SALTA_COLLAUDO" != "1" ]; then
  python3 strumenti/collaudo.py || { echo "Collaudo fallito: non pubblico. (versione rimessa a v.$OLD)"; sed -i "s/APP_VERSION = '$V'/APP_VERSION = 'v.$OLD'/" app.js; exit 1; }
fi
OGGI=$(TZ=Europe/Rome date +%d/%m/%Y)
python3 - "$V" "$OGGI" "$D" <<'P'
import sys
v, d, t = sys.argv[1:]
L = open('VERSIONI.md').read().split('\n')
i = max(k for k, l in enumerate(L) if l.startswith('| v.'))
L.insert(i + 1, f'| {v} | {d} | (da registrare) | {t} |')
open('VERSIONI.md', 'w').write('\n'.join(L))
P
FIRMA="${FIRMA_COMMIT:-}"
git add -A
git commit -q -m "$V: $D${FIRMA:+

$FIRMA}"
git tag "$V" 2>/dev/null || true
git push -q origin main
H=$(git rev-parse --short HEAD)
sed -i "s#| $V | $OGGI | (da registrare) |#| $V | $OGGI | $H |#" VERSIONI.md
git commit -q -am "Registro versioni: $V $H${FIRMA:+

$FIRMA}"
git push -q origin main
git push -q origin "$V" 2>/dev/null || true
echo "Pubblicata $V ($H). ubipin.it si aggiorna in pochi minuti."
