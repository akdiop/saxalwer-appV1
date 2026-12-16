/* global __dirname */
// Images de contrôle : une par scène (à 70 %), pour chaque format. node stills.js
const path = require('path');
const { bundle } = require('@remotion/bundler');
const { renderStill, selectComposition } = require('@remotion/renderer');
const { VIDEOS, timeline } = require('./src/scenes');
const be = process.env.REMOTION_CHROME || '/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell';
(async () => {
  const serveUrl = await bundle({ entryPoint: path.join(__dirname, 'src', 'index.js') });
  for (const v of VIDEOS) {
    const composition = await selectComposition({ serveUrl, id: v.id.replace(/_/g, '-'), browserExecutable: be });
    for (const s of timeline(v).scenes) {
      await renderStill({ composition, serveUrl, frame: Math.round(s.from + s.frames * 0.7), output: path.join(__dirname, 'out', `${v.id}_${s.index}.jpg`), imageFormat: 'jpeg', browserExecutable: be });
    }
  }
})().catch((e) => { console.error(e.message); process.exit(1); });
