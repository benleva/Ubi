#!/bin/sh
# Prepara il sito di prova in modalità demo (/tmp/seedtest/site): stessi file di ubipin.it,
# ma senza Supabase (tutto resta nel browser). Gli altri interruttori restano uguali alla produzione.
set -e
R=$(cd "$(dirname "$0")/.." && pwd)
S=/tmp/seedtest/site
mkdir -p "$S"
cp "$R"/index.html "$R"/app.js "$R"/style.css "$R"/i18n.js "$R"/i18n-*.js "$R"/qr.js "$R"/assistente.js "$R"/assistente-conoscenza.txt "$R"/icon.svg "$S"/
cp "$R"/video/sorgenti/minileaflet.js /tmp/seedtest/
[ -d "$R/video" ] && ln -sfn "$R/video" "$S/video"
sed -E "s#SUPABASE_URL: '[^']*'#SUPABASE_URL: ''#; s#SUPABASE_ANON_KEY: '[^']*'#SUPABASE_ANON_KEY: ''#" "$R/config.js" > "$S/config.js"
grep -q "SUPABASE_URL: ''" "$S/config.js" || { echo "ERRORE: config demo non creata"; exit 1; }
echo "sito di prova pronto in $S"
