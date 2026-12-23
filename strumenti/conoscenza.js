// Genera assistente-conoscenza.txt (testo semplice) dalla guida FAQ dell'app: lo legge l'assistente.
// Uso: node strumenti/conoscenza.js   (da lanciare dopo ogni modifica alla FAQ; pubblica.sh lo fa da solo)
const fs = require('fs');
const t = fs.readFileSync('app.js', 'utf8');
const i = t.indexOf('const FAQ_GUIDE = ') + 'const FAQ_GUIDE = '.length;
let d = 0, q = null, k = i;
for (; k < t.length; k++) {
  const c = t[k];
  if (q) { if (c === '\\') { k++; continue; } if (c === q) q = null; }
  else if ('`\'"'.includes(c)) q = c;
  else if (c === '[') d++;
  else if (c === ']' && --d === 0) break;
}
const blk = t.slice(i, k + 1).replace(/\$\{[^}]*\}/g, '');
const a = new Function('return ' + blk)();
const txt = a.map(([ti, h]) => '## ' + ti + '\n' + h.replace(/<li>/g, '\n- ').replace(/<\/(p|ul|ol|tr|h\d)>/g, '\n').replace(/<[^>]+>/g, '')
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\n{3,}/g, '\n\n').trim()).join('\n\n');
fs.writeFileSync('assistente-conoscenza.txt', txt + '\n');
console.log('conoscenza:', a.length, 'voci,', txt.length, 'caratteri');
