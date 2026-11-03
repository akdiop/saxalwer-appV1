/* global __dirname */
// Génère scripts/, subtitles/ et storyboards/ à partir des données de capture,
// du minutage (src/timeline.js) et de la narration (narration.js).
// node gen-docs.js
const fs = require('fs');
const path = require('path');
const { timeline } = require('./src/timeline');
const VO = require('./narration');

const OUT = path.resolve(__dirname, '..');
for (const d of ['scripts', 'subtitles', 'storyboards']) fs.mkdirSync(path.join(OUT, d), { recursive: true });

const ts = (s) => {
  const ms = Math.round(s * 1000);
  const h = String(Math.floor(ms / 3600000)).padStart(2, '0');
  const m = String(Math.floor((ms % 3600000) / 60000)).padStart(2, '0');
  const sec = String(Math.floor((ms % 60000) / 1000)).padStart(2, '0');
  return `${h}:${m}:${sec},${String(ms % 1000).padStart(3, '0')}`;
};
const mmss = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const words = (t) => t.split(/\s+/).filter(Boolean).length;

const summary = [];
for (const id of Object.keys(VO)) {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'src', 'data', `${id}.json`), 'utf8'));
  const tl = timeline(data);
  const vo = VO[id];
  if (vo.beats.length !== tl.beats.length) throw new Error(`${id}: ${vo.beats.length} phrases pour ${tl.beats.length} plans`);
  const name = `${id}_${data.slug}`;
  const segs = [
    { start: 0, end: tl.intro, shot: 'Titre', label: data.title, text: vo.intro },
    ...tl.beats.map((b, i) => ({ start: b.start, end: b.end, shot: `Plan ${i + 1}`, label: b.label + (b.sub ? ` — ${b.sub}` : ''), text: vo.beats[i], img: b.img, url: b.url, action: b.tap ? 'toucher' : b.box ? 'surligner' : '—' })),
    { start: tl.outroStart, end: tl.total, shot: 'Fin', label: data.outro.line, text: vo.outro },
  ];

  // SRT : sous-titres français d'origine (non incrustés), une phrase par plan.
  const srt = segs.map((s, i) => `${i + 1}\n${ts(s.start + 0.15)} --> ${ts(s.end - 0.25)}\n${s.text}\n`).join('\n');
  fs.writeFileSync(path.join(OUT, 'subtitles', `${name}.fr.srt`), srt);

  // Script de voix off minuté.
  let md = `# ${id} — ${data.title}\n\nDurée : ${tl.total.toFixed(1)} s · Format 1080×1920 · 30 i/s · Vidéo sans son\n\n`;
  md += `Voix : française, féminine, calme et chaleureuse, tutoiement. Lire « SaxalWér » : **sa-khal-wèr**.\n\n`;
  md += `| # | Début | Fin | Texte à dire | Mots | Débit |\n| --- | --- | --- | --- | --- | --- |\n`;
  segs.forEach((s, i) => {
    const w = words(s.text);
    const rate = w / (s.end - s.start - 0.4);
    md += `| ${i + 1} | ${mmss(s.start)} | ${mmss(s.end)} | ${s.text} | ${w} | ${rate.toFixed(1)} mots/s${rate > 3 ? ' ⚠' : ''} |\n`;
  });
  md += `\nTexte continu (transcription) :\n\n> ${segs.map((s) => s.text).join(' ')}\n`;
  fs.writeFileSync(path.join(OUT, 'scripts', `${name}.md`), md);

  // Storyboard plan par plan.
  let sb = `# Storyboard ${id} — ${data.title}\n\n${data.subtitle}\n\nIllustrations : ouverture \`${data.intro.character}\` + portrait \`${data.intro.portrait}\`, fin \`${data.outro.character}\`.\n\n`;
  sb += `| Plan | Temps | Écran réel (capture) | Route | Animation | Libellé à l'écran | Voix off |\n| --- | --- | --- | --- | --- | --- | --- |\n`;
  for (const s of segs) {
    sb += `| ${s.shot} | ${mmss(s.start)}–${mmss(s.end)} | ${s.img ? `\`source/public/${s.img}\`` : 'carte titre (illustration du kit)'} | ${s.url || '—'} | ${s.action || 'fondu, léger mouvement de l’illustration'} | ${s.label} | ${s.text} |\n`;
  }
  sb += `\nTransitions : fondu de ${(10 / 30).toFixed(2)} s entre deux écrans, glissement vertical après un défilement. Pointeur (cercle terracotta) qui se déplace puis « touche » la cible ; surlignage doré pour les zones à lire.\n`;
  fs.writeFileSync(path.join(OUT, 'storyboards', `${name}.md`), sb);
  summary.push({ id, name, total: tl.total, beats: tl.beats.length });
}
fs.writeFileSync(path.join(__dirname, 'out', 'summary.json'), JSON.stringify(summary, null, 2));
console.log(summary);
