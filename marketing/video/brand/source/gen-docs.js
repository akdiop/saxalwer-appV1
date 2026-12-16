/* global __dirname */
// Génère storyboard.md, scripts/voiceover_fr_*.md, subtitles/*.srt et les
// clips par scène (exports/scenes/, avec 0,5 s de marge). node gen-docs.js
const fs = require('fs');
const path = require('path');
const cp = require('child_process');
const { VIDEOS, timeline } = require('./src/scenes');

const OUT = path.resolve(__dirname, '..');
for (const d of ['scripts', 'subtitles', 'exports/scenes']) fs.mkdirSync(path.join(OUT, d), { recursive: true });
const ts = (s) => { const ms = Math.round(s * 1000); return `00:${String(Math.floor(ms / 60000)).padStart(2, '0')}:${String(Math.floor((ms % 60000) / 1000)).padStart(2, '0')},${String(ms % 1000).padStart(3, '0')}`; };
const mmss = (s) => `${Math.floor(s / 60)}:${(s % 60).toFixed(1).padStart(4, '0')}`;
const words = (t) => t.split(/\s+/).filter(Boolean).length;
const NAMES = { statement: 'Besoin', reveal: 'Révélation de la marque', feature: 'Fonction', privacy: 'Confidentialité et accessibilité', cta: 'Appel à l’action' };
const onScreen = (s) => s.type === 'statement' ? s.lines.join(' / ') : s.type === 'reveal' ? `SAXALWÉR · ${s.tagline.replace('\n', ' ')} · ${s.line}` : s.type === 'feature' ? `${s.kicker} · ${s.title} · ${s.line}` : s.type === 'privacy' ? `${s.title} · ${s.chips.join(', ')}` : `${s.title} · ${s.url} · mention éducative`;
const visuals = (s) => [s.img && `capture réelle \`${s.img}\``, s.imgs && `captures réelles ${s.imgs.map((i) => `\`${i}\``).join(', ')} (accueil → écran masqué par le bouton œil)`, s.character && `illustration \`${s.character}\``, ['reveal', 'cta'].includes(s.type) && 'logo officiel'].filter(Boolean).join(' ; ');

let sb = '# Storyboard — vidéos de marque SaxalWér\n\nToutes les images d’application sont de vraies captures (export web de l’app, données fictives). Illustrations : kit SaxalWér (personnages fictifs générés par IA) ; les portraits photoréalistes ne sont pas utilisés. Masters sans son, sans sous-titres incrustés.\n';
for (const v of VIDEOS) {
  const tl = timeline(v);
  const label = v.id.match(/(\d+)s_(\d+x\d+)/);
  const short = `${label[1]}s`;
  sb += `\n## ${v.id}.mp4 — ${v.width}×${v.height}, ${tl.total} s\n\n| # | Temps | Scène | Visuels | Texte à l’écran | Voix off |\n| --- | --- | --- | --- | --- | --- |\n`;
  tl.scenes.forEach((s, i) => { sb += `| ${i + 1} | ${mmss(s.start)}–${mmss(s.end)} | ${NAMES[s.type]} | ${visuals(s)} | ${onScreen(s)} | ${s.vo} |\n`; });

  let md = `# Voix off française — ${v.id} (${tl.total} s, ${v.width}×${v.height})\n\nVoix : femme adulte, chaleureuse, posée, confiante ; tutoiement dans les scènes, vouvoiement final « Découvrez ». Prononcer « SaxalWér » : **sa-khal-wèr**.\n\n| # | Début | Fin | Texte | Mots | Débit |\n| --- | --- | --- | --- | --- | --- |\n`;
  tl.scenes.forEach((s, i) => { const r = words(s.vo) / (s.dur - 0.5); md += `| ${i + 1} | ${mmss(s.start)} | ${mmss(s.end)} | ${s.vo} | ${words(s.vo)} | ${r.toFixed(1)} mots/s${r > 3 ? ' ⚠' : ''} |\n`; });
  md += `\nTexte continu :\n\n> ${tl.scenes.map((s) => s.vo).join(' ')}\n`;
  fs.writeFileSync(path.join(OUT, 'scripts', `voiceover_fr_${short}.md`), md);
  fs.writeFileSync(path.join(OUT, 'subtitles', `${v.id}.fr.srt`), tl.scenes.map((s, i) => `${i + 1}\n${ts(s.start + 0.2)} --> ${ts(s.end - 0.3)}\n${s.vo}\n`).join('\n'));

  // Clips par scène avec 0,5 s de marge de chaque côté (pour le montage).
  const src = path.join(OUT, 'exports', `${v.id}.mp4`);
  if (fs.existsSync(src) && v.id.includes('60s')) {
    tl.scenes.forEach((s, i) => {
      const a = Math.max(0, s.start - 0.5); const d = Math.min(tl.total, s.end + 0.5) - a;
      cp.execFileSync('ffmpeg', ['-v', 'error', '-y', '-ss', String(a), '-i', src, '-t', String(d), '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', '-an', path.join(OUT, 'exports', 'scenes', `pitch60_${String(i + 1).padStart(2, '0')}_${s.type}.mp4`)]);
    });
  }
}
sb += '\n## Notes de réalisation\n\n- Fondu de 0,4 s entre scènes ; textes qui montent en douceur ; léger zoom (3,5 %) sur les écrans ; légère dérive verticale des illustrations.\n- Palette de `constants/colors.ts` : lin `#F5F1E6`, vert profond `#1A3C34`, terracotta `#A65D40`, cacao `#4A2F27`, or `#D4AF37` (accents).\n- Typographies : Playfair Display (titres) et Inter (texte), licence OFL.\n- Appel à l’action « Découvrez SaxalWér · saxalwer.com » : le site public indique les applications mobiles « Bientôt disponible », donc pas de « Téléchargez ».\n';
fs.writeFileSync(path.join(OUT, 'storyboard.md'), sb);
console.log('ok');
