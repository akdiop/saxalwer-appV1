/* global __dirname */
// Rendu des masters sans son + vignettes : node render.js [id ...]
const path = require('path');
const fs = require('fs');
const { bundle } = require('@remotion/bundler');
const { renderMedia, renderStill, selectComposition } = require('@remotion/renderer');
const { VIDEOS, timeline } = require('./src/scenes');

const EXPORTS = path.resolve(__dirname, '..', 'exports');
const THUMBS = path.join(EXPORTS, 'thumbnails');
const CLIPS = path.join(EXPORTS, 'scenes');
const browserExecutable = process.env.REMOTION_CHROME || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';

(async () => {
  fs.mkdirSync(THUMBS, { recursive: true });
  fs.mkdirSync(CLIPS, { recursive: true });
  const serveUrl = await bundle({ entryPoint: path.join(__dirname, 'src', 'index.js') });
  const only = process.argv.slice(2);
  for (const v of VIDEOS.filter((x) => !only.length || only.includes(x.id))) {
    const composition = await selectComposition({ serveUrl, id: v.id.replace(/_/g, '-'), browserExecutable });
    const out = path.join(EXPORTS, `${v.id}.mp4`);
    await renderMedia({ composition, serveUrl, codec: 'h264', outputLocation: out, browserExecutable, crf: 18, pixelFormat: 'yuv420p', muted: true, concurrency: 4 });
    const tl = timeline(v);
    // Vignette : scène de révélation de la marque.
    const reveal = tl.scenes.find((s) => s.type === 'reveal');
    await renderStill({ composition, serveUrl, frame: reveal.from + Math.round(reveal.frames * 0.8), output: path.join(THUMBS, `${v.id}.jpg`), imageFormat: 'jpeg', jpegQuality: 90, browserExecutable });
    console.log(out);
  }
})().catch((e) => { console.error(e); process.exit(1); });
