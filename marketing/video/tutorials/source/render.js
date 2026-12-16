/* global __dirname */
// Rendu des MP4 (sans son) + vignettes : node render.js [T01 T02 ...]
const path = require('path');
const fs = require('fs');
const { bundle } = require('@remotion/bundler');
const { renderMedia, renderStill, selectComposition } = require('@remotion/renderer');

const EXPORTS = path.resolve(__dirname, '..', 'exports');
const THUMBS = path.join(EXPORTS, 'thumbnails');
const browserExecutable = process.env.REMOTION_CHROME || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';

(async () => {
  fs.mkdirSync(THUMBS, { recursive: true });
  const serveUrl = await bundle({ entryPoint: path.join(__dirname, 'src', 'index.js') });
  const ids = ['T01', 'T02', 'T03', 'T04', 'T05', 'T06', 'T07', 'T08', 'T09', 'T10'];
  const only = process.argv.slice(2);
  const names = { T01: 'bienvenue', T02: 'assistante', T03: 'suivi-cycle', T04: 'centres-de-sante', T05: 'bibliotheque', T06: 'journal', T07: 'confidentialite', T08: 'orientation', T09: 'jeux', T10: 'orientation-sensible' };
  for (const id of ids.filter((i) => !only.length || only.includes(i))) {
    const compId = `${id}-${names[id]}`;
    const composition = await selectComposition({ serveUrl, id: compId, browserExecutable });
    const out = path.join(EXPORTS, `${id}_${names[id]}.mp4`);
    await renderMedia({
      composition, serveUrl, codec: 'h264', outputLocation: out, browserExecutable,
      crf: 20, pixelFormat: 'yuv420p', muted: true, concurrency: Number(process.env.CONCURRENCY || 4),
      onProgress: ({ progress }) => { if (Math.round(progress * 100) % 25 === 0) process.stdout.write(`\r${compId} ${Math.round(progress * 100)}%`); },
    });
    await renderStill({ composition, serveUrl, output: path.join(THUMBS, `${id}_${names[id]}.jpg`), frame: 75, imageFormat: 'jpeg', jpegQuality: 88, browserExecutable });
    console.log(`\n${out}`);
  }
})().catch((e) => { console.error(e); process.exit(1); });
