/* global __dirname */
// Sous-titres provisoires (.srt) calés sur les scènes, à partir de la voix off.
// À recaler après l'enregistrement final : node gen-docs.js
const fs = require('fs');
const path = require('path');
const { VIDEOS, timeline } = require('./src/scenes');

const ts = (s) => { const ms = Math.round(s * 1000); const p = (n, l = 2) => String(n).padStart(l, '0'); return `${p(Math.floor(ms / 3600000))}:${p(Math.floor(ms / 60000) % 60)}:${p(Math.floor(ms / 1000) % 60)},${p(ms % 1000, 3)}`; };
for (const v of VIDEOS) {
  const srt = timeline(v).scenes.map((s, i) => `${i + 1}\n${ts(s.start + 0.3)} --> ${ts(s.end - 0.3)}\n${s.vo}\n`).join('\n');
  fs.writeFileSync(path.resolve(__dirname, '..', 'exports', `${v.id}.srt`), srt);
}
console.log('srt ok');
