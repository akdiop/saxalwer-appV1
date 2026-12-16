/* global __dirname */
// Génère scripts/voiceover_<lang>.md, subtitles/<id>.srt et storyboard.md. node gen-docs.js
const fs = require('fs');
const path = require('path');
const { VIDEOS, timeline } = require('./src/scenes');

const OUT = path.resolve(__dirname, '..');
for (const d of ['scripts', 'subtitles']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const ts = (s) => { const ms = Math.round(s * 1000); return `00:${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
const mmss = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const words = (t) => t.split(/\s+/).filter(Boolean).length;
const NAMES = { fr: { title: 'Titre', problem: 'Problème', solution: 'Solution', feature: 'Fonction', points: 'Points clés', cta: 'Contact' }, en: { title: 'Title', problem: 'Problem', solution: 'Solution', feature: 'Feature', points: 'Key points', cta: 'Contact' } };
const screen = (s, L) => [s.kicker && s.kicker[L], s.tagline && s.tagline[L], s.title && s.title[L], s.lines && s.lines[L].join(' / '), s.chips && s.chips[L].join(' · '), s.points && s.points[L].join(' / ')].filter(Boolean).join(' — ');
const warn = [];
let sb = '# Storyboard — pitch financement SaxalWér (FR et EN)\n\n1920×1080, 30 i/s, 119 s, sans son. Même image dans les deux langues, seuls les textes changent. Écrans : vraies captures de l’app (dernière version de `main`, données fictives). Illustrations : kit SaxalWér (personnages fictifs).\n';
for (const v of VIDEOS) {
  const L = v.lang;
  const tl = timeline(v);
  sb += `\n## ${v.id}.mp4\n\n| # | ${L === 'fr' ? 'Temps' : 'Time'} | ${L === 'fr' ? 'Scène' : 'Scene'} | ${L === 'fr' ? 'Visuels' : 'Visuals'} | ${L === 'fr' ? 'Texte à l’écran' : 'On-screen text'} |\n| --- | --- | --- | --- | --- |\n`;
  tl.scenes.forEach((s, i) => { sb += `| ${i + 1} | ${mmss(s.start)}–${mmss(s.end)} | ${NAMES[L][s.type]} | ${[s.imgs && s.imgs.map((x) => '`' + x + '`').join(', '), s.character && '`' + s.character + '`'].filter(Boolean).join(' ; ') || '—'} | ${screen(s, L)} |\n`; });
  let md = L === 'fr'
    ? `# Voix off française — pitch financement (119 s)\n\nVoix : femme adulte, posée, confiante et chaleureuse ; ton de présentation à des financeurs, sincère, jamais publicitaire. Prononcer « SaxalWér » : **sa-khal-wèr**. « Bajenu Gox » : ba-djé-nou gox.\n\n| # | Début | Fin | Texte | Débit |\n| --- | --- | --- | --- | --- |\n`
    : `# English voice-over — funding pitch (119 s)\n\nVoice: adult woman, calm, confident and warm; a sincere pitch to funders, never salesy. Pronounce “SaxalWér” **sah-khal-wair** (kh as in Scottish “loch”). “Bajenu Gox”: bah-jeh-noo gokh. A light West African francophone accent is welcome.\n\n| # | Start | End | Text | Rate |\n| --- | --- | --- | --- | --- |\n`;
  tl.scenes.forEach((s, i) => { const r = words(s.vo[L]) / (s.dur - 0.6); if (r > 2.9) warn.push(`${L} #${i + 1} ${r.toFixed(1)}`); md += `| ${i + 1} | ${mmss(s.start)} | ${mmss(s.end)} | ${s.vo[L]} | ${r.toFixed(1)} ${L === 'fr' ? 'mots' : 'words'}/s |\n`; });
  md += `\n${L === 'fr' ? 'Texte continu' : 'Full text'} :\n\n> ${tl.scenes.map((s) => s.vo[L]).join(' ')}\n`;
  fs.writeFileSync(path.join(OUT, 'scripts', `voiceover_${L}.md`), md);
  fs.writeFileSync(path.join(OUT, 'subtitles', `${v.id}.${L}.srt`), tl.scenes.map((s, i) => `${i + 1}\n${ts(s.start + 0.2)} --> ${ts(s.end - 0.3)}\n${s.vo[L]}\n`).join('\n'));
}
fs.writeFileSync(path.join(OUT, 'storyboard.md'), sb);
console.log(warn.length ? 'Débit élevé : ' + warn.join(', ') : 'Débit OK');
