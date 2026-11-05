/* global __dirname */
// Génère scripts/, subtitles/ et storyboard.md. node gen-docs.js
const fs = require('fs');
const path = require('path');
const { VIDEOS, timeline } = require('./src/scenes');

const OUT = path.resolve(__dirname, '..');
for (const d of ['scripts', 'subtitles']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const ts = (s) => { const ms = Math.round(s * 1000); return `00:${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
const mmss = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const words = (t) => t.split(/\s+/).filter(Boolean).length;
const TODO = /^\[à écrire/;
const screen = (s) => [s.kicker, s.label, s.oldName && `${s.oldName} barré → ${s.newName}`, s.text, s.small, s.chips && s.chips.join(' · '), s.note].filter(Boolean).join(' / ').replace(/ /g, ' ');
const NAMES = { question: 'Question (accroche)', pause: 'Pause', stamp: 'Tampon du verdict', calendar: 'Calendrier', card: 'Carte texte', explain: 'Explication', rename: 'Changement de nom', chips: 'Points clés', cta: 'Signature et appel à l’action' };

let sb = '# Storyboard — vidéos réseaux du « SaxalWér Video Playbook »\n\nFormat 1080×1920, 30 i/s, sans son. Graphismes seulement : cartes, tampon, calendrier, illustrations du kit (personnages fictifs), logo. Titres en Cormorant Garamond, texte en Inter, fond beige #F7F0DE, vert #1A3C34, terracotta #A65D40. Pas de trait d’union dans le texte à l’écran. Les 0,5 dernières secondes reprennent la carte d’ouverture (boucle).\n';
const summary = [];
for (const v of VIDEOS) {
  const tl = timeline(v);
  const scenes = tl.scenes.filter((s) => s.type !== 'loop');
  sb += `\n## ${v.id}.mp4 — ${tl.total} s\n\n${v.title}. Source du contenu : ${v.source}.\n\n| # | Temps | Scène | Texte à l’écran | Voix off FR |\n| --- | --- | --- | --- | --- |\n`;
  scenes.forEach((s, i) => { sb += `| ${i + 1} | ${mmss(s.start)}–${mmss(s.end)} | ${NAMES[s.type]} | ${screen(s)} | ${s.vo} |\n`; });

  let md = `# ${v.id} — ${v.title}\n\nDurée ${tl.total} s · 1080×1920 · sans son. Source du contenu : ${v.source}.\n\nVoix : celle de la « grande sœur » du playbook, chaleureuse et directe, tutoiement. Prononcer « SaxalWér » : **sa-khal-wèr**.\n\n## Voix off française\n\n| # | Début | Fin | Texte | Débit |\n| --- | --- | --- | --- | --- |\n`;
  scenes.forEach((s, i) => { const r = words(s.vo) / Math.max(0.5, s.dur - 0.4); md += `| ${i + 1} | ${mmss(s.start)} | ${mmss(s.end)} | ${s.vo} | ${r.toFixed(1)} mots/s${r > 3.2 ? ' ⚠ accélérer légèrement ou raccourcir' : ''} |\n`; });
  md += `\n## Voix off wolof (même image)\n\nTextes repris de la traduction wolof de l’app quand elle existe, **à relire par une locutrice native et une professionnelle de santé** (l’app l’indique elle même). Les lignes « à écrire » sont à rédiger par l’équipe, dans le registre de l’audience.\n\n| # | Début | Fin | Texte wolof |\n| --- | --- | --- | --- |\n`;
  scenes.forEach((s, i) => { md += `| ${i + 1} | ${mmss(s.start)} | ${mmss(s.end)} | ${s.wo} |\n`; });
  md += `\nTranscription FR :\n\n> ${scenes.map((s) => s.vo).join(' ')}\n`;
  fs.writeFileSync(path.join(OUT, 'scripts', `${v.id}.md`), md);
  fs.writeFileSync(path.join(OUT, 'subtitles', `${v.id}.fr.srt`), scenes.map((s, i) => `${i + 1}\n${ts(s.start + 0.15)} --> ${ts(s.end - 0.2)}\n${s.vo}\n`).join('\n'));
  const wo = scenes.filter((s) => !TODO.test(s.wo));
  if (wo.length) fs.writeFileSync(path.join(OUT, 'subtitles', `${v.id}.wo.brouillon.srt`), wo.map((s, i) => `${i + 1}\n${ts(s.start + 0.15)} --> ${ts(s.end - 0.2)}\n${s.wo}\n`).join('\n'));
  summary.push(`${v.id} ${tl.total}s`);
}
fs.writeFileSync(path.join(OUT, 'storyboard.md'), sb);
console.log(summary.join('\n'));
