/* global __dirname */
// Rendu des trois formats (16:9, 9:16, 1:1), sans son, + vignettes :
//   node render.js [16x9|9x16|1x1]
// STILLS=1 node render.js : une image de contrôle par scène dans out/.
const path = require('path');
const fs = require('fs');
const { bundle } = require('@remotion/bundler');
const { renderMedia, renderStill, selectComposition } = require('@remotion/renderer');
const { VIDEOS, timeline } = require('./src/scenes');

const EXPORTS = path.resolve(__dirname, '..', 'exports');
const be = process.env.REMOTION_CHROME || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';

(async () => {
  fs.mkdirSync(path.join(EXPORTS, 'thumbnails'), { recursive: true });
  fs.mkdirSync(path.join(__dirname, 'out'), { recursive: true });
  const serveUrl = await bundle({ entryPoint: path.join(__dirname, 'src', 'index.js') });
  const only = process.argv.slice(2);
  for (const v of VIDEOS.filter((x) => !only.length || only.some((o) => x.id.endsWith(o)))) {
    const composition = await selectComposition({ serveUrl, id: v.id.replace(/_/g, '-'), browserExecutable: be });
    const tag = v.id.split('_').pop();
    if (process.env.STILLS) {
      for (const s of timeline(v).scenes) await renderStill({ composition, serveUrl, frame: Math.round(s.from + s.frames * 0.85), output: path.join(__dirname, 'out', `${tag}_${String(s.index).padStart(2, '0')}.jpg`), imageFormat: 'jpeg', browserExecutable: be });
      continue;
    }
    await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: path.join(EXPORTS, `${v.id}.mp4`), browserExecutable: be, crf: 18, pixelFormat: 'yuv420p', muted: true, concurrency: 4 });
    await renderStill({ composition, serveUrl, frame: 120, output: path.join(EXPORTS, 'thumbnails', `${v.id}.jpg`), imageFormat: 'jpeg', jpegQuality: 90, browserExecutable: be });
    console.log(v.id, timeline(v).total + 's');
  }
})().catch((e) => { console.error(e); process.exit(1); });
