/* global __dirname */
// Génère voix_off_a_lire.md : tous les textes de voix off (pitch FR/EN,
// vidéos de marque), phrase par phrase, avec le moment où les dire.
// node voix_off_a_lire.js
const fs = require('fs');
const path = require('path');
const P = require('./pitch/source/src/scenes');
const B = require('./brand/source/src/scenes');
const SO = require('./social/source/src/scenes');
const TL = require('./tutorials/source/src/timeline');
const NAR = require('./tutorials/source/narration');
const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
let md = `# Voix off SaxalWér : textes à lire

À lire tel quel, ou à coller dans ElevenLabs. Chaque phrase commence au moment indiqué et doit finir avant le suivant. Le débit visé est calme, environ 2 à 2,5 mots par seconde.

**Prononciation :**
- « SaxalWér » : *sa-khal-wèr* (le « kh » comme dans « khalife »)
- « Bajenu Gox » : *ba-djé-nou gokh*
- « www.saxalwer.com » : *double-v double-v double-v point sa-khal-wèr point com*

**Si vous enregistrez vous-même :**
- un endroit calme et sans écho (une pièce avec des rideaux, ou sous une couverture) ;
- le téléphone à environ 20 cm de la bouche ;
- une prise par vidéo, avec une petite pause entre les phrases ;
- importez ensuite le fichier audio dans ElevenLabs, ou envoyez-le-moi pour que je le cale sur la vidéo.
`;
for (const v of P.VIDEOS) {
  const tl = P.timeline(v);
  md += `\n---\n\n## Pitch financement, ${v.lang === 'fr' ? 'version française' : 'English version'} (${mmss(tl.total)})\n\nFichier vidéo : \`pitch/exports/${v.id}.mp4\`\n\n`;
  tl.scenes.forEach((s) => { md += `**${mmss(s.start)}**  ${s.vo[v.lang]}\n\n`; });
}
for (const v of B.VIDEOS) {
  const tl = B.timeline(v);
  md += `\n---\n\n## Vidéo de marque ${tl.total} s (${v.width}×${v.height})\n\nFichier vidéo : \`brand/exports/${v.id}.mp4\`\n\n`;
  tl.scenes.forEach((s) => { md += `**${mmss(s.start)}**  ${s.vo}\n\n`; });
}
for (const v of SO.VIDEOS.filter((x) => x.id.startsWith('C'))) {
  const tl = SO.timeline(v);
  md += `\n---\n\n## TikTok : ${v.title} (${tl.total} s)\n\nFichier vidéo : \`social/exports/${v.id}.mp4\`\n\n`;
  tl.scenes.filter((s) => s.type !== 'loop').forEach((s) => { md += `**${mmss(s.start)}**  ${s.vo}\n\n`; });
}
for (const id of ['T08', 'T09']) {
  const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'tutorials/source/src/data', `${id}.json`), 'utf8'));
  const tl = TL.timeline(data);
  const vo = NAR[id];
  md += `\n---\n\n## Tutoriel TikTok : ${data.title} (${tl.total} s)\n\nFichier vidéo : \`tutorials/exports/${id}_${data.slug}.mp4\`\n\n`;
  md += `**0:00**  ${vo.intro}\n\n`;
  tl.beats.forEach((b, i) => { md += `**${mmss(b.start)}**  ${vo.beats[i]}\n\n`; });
  md += `**${mmss(tl.outroStart)}**  ${vo.outro}\n\n`;
}
fs.writeFileSync(path.join(__dirname, 'voix_off_a_lire.md'), md);
console.log('ok');
