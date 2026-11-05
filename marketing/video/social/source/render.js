/* global __dirname */
// Rendu des masters sans son + couvertures : node render.js [id ...]
// STILLS=1 node render.js : seulement des images de contrôle (out/).
const path = require('path');
const fs = require('fs');
const { bundle } = require('@remotion/bundler');
const { renderMedia, renderStill, selectComposition } = require('@remotion/renderer');
const { VIDEOS, timeline } = require('./src/scenes');

const EXPORTS = path.resolve(__dirname, '..', 'exports');
const COVERS = path.join(EXPORTS, 'covers');
const be = process.env.REMOTION_CHROME || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';

(async () => {
  fs.mkdirSync(COVERS, { recursive: true });
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  const serveUrl = await bundle({ entryPoint: path.join(__dirname, 'src', 'index.js') });
  const only = process.argv.slice(2);
  for (const v of VIDEOS.filter((x) => !only.length || only.some((o) => x.id.startsWith(o)))) {
    const id = v.id.replace(/_/g, '-');
    const composition = await selectComposition({ serveUrl, id, browserExecutable: be });
    if (process.env.STILLS) {
      for (const s of timeline(v).scenes.filter((x) => x.type !== 'loop')) {
        await renderStill({ composition, serveUrl, frame: Math.round(s.from + s.frames * 0.75), output: path.join(__dirname, 'out', `${v.id}_${String(s.index).padStart(2, '0')}.jpg`), imageFormat: 'jpeg', browserExecutable: be });
      }
      continue;
    }
    await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: path.join(EXPORTS, `${v.id}.mp4`), browserExecutable: be, crf: 18, pixelFormat: 'yuv420p', muted: true, concurrency: 4 });
    const cover = await selectComposition({ serveUrl, id: `cover-${id}`, browserExecutable: be });
    await renderStill({ composition: cover, serveUrl, output: path.join(COVERS, `${v.id}.jpg`), imageFormat: 'jpeg', jpegQuality: 92, browserExecutable: be });
    console.log(v.id);
  }
})().catch((e) => { console.error(e); process.exit(1); });
