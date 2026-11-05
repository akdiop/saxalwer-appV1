/* global __dirname */
// Copie les cartes « Mythe ou réalité » de l'application (data/mythsRealities.ts)
// dans src/data/myths.json, pour que les Shorts reprennent mot pour mot le
// contenu de l'app. node extract-myths.js
const fs = require('fs');
const path = require('path');
const { transformSync } = require('esbuild');
const src = path.resolve(__dirname, '../../../../data/mythsRealities.ts');
const js = transformSync(fs.readFileSync(src, 'utf8'), { loader: 'ts', format: 'cjs' }).code;
const mod = { exports: {} };
new Function('module', 'exports', js)(mod, mod.exports);
fs.mkdirSync(path.join(__dirname, 'src', 'data'), { recursive: true });
fs.writeFileSync(path.join(__dirname, 'src', 'data', 'myths.json'), JSON.stringify(mod.exports.MYTHS_REALITIES, null, 2) + '\n');
console.log(mod.exports.MYTHS_REALITIES.length, 'cartes');
