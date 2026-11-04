/* global __dirname */
// Capture des écrans RÉELS de l'application SaxalWér (export web local), avec
// des données fictives, pour les tutoriels vidéo.
//
// Prérequis : un export web de l'app servi en local, par exemple :
//   (racine du dépôt) npx expo export --platform web --output-dir /tmp/saxalwer-dist
//   npx serve@14.2.4 -s /tmp/saxalwer-dist -l 8089
// Puis : node capture/capture.js [T01 T02 ...]
//
// Sorties : public/captures/<id>/NN.jpg (1170x2532, viewport 390x844 @3x)
//           src/data/<id>.json (libellés, zones touchées / surlignées en px CSS)
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');
const { TUTORIALS, BASE_SETUP } = require('./tutorials');

const APP = process.env.APP_URL || 'http://localhost:8089';
const ROOT = path.resolve(__dirname, '..');
const WORK = path.join(ROOT, 'out', 'profiles', process.argv.slice(2).join('-') || 'all');
const DPR = 3;
const CONTEXT = {
  viewport: { width: 390, height: 844 },
  deviceScaleFactor: DPR,
  locale: 'fr-FR',
  timezoneId: 'Africa/Dakar',
  // Position fictive (Dakar, quartier Castor) pour la carte des centres.
  geolocation: { latitude: 14.6928, longitude: -17.4467 },
  permissions: ['geolocation'],
  executablePath: process.env.CHROMIUM_PATH || undefined,
};

function locate(page, t) {
  if (typeof t === 'string') return page.getByText(t, { exact: false }).first();
  if (t.t) {
    let l = page.getByText(t.t, { exact: !!t.exact });
    if (t.visible) l = l.filter({ visible: true });
    return t.last ? l.last() : l.nth(t.nth || 0);
  }
  if (t.role) return page.getByRole(t.role, { name: t.name, exact: !!t.exact }).nth(t.nth || 0);
  if (t.label) { const l = page.getByLabel(t.label, { exact: !!t.exact }); return t.last ? l.last() : l.nth(t.nth || 0); }
  if (t.ph) return page.getByPlaceholder(t.ph).first();
  if (t.css) return page.locator(t.css).nth(t.nth || 0);
  throw new Error('cible inconnue ' + JSON.stringify(t));
}

async function bbox(page, t) {
  const list = Array.isArray(t) ? t : [t];
  const boxes = [];
  for (const one of list) {
    const b = await locate(page, one).boundingBox({ timeout: 8000 });
    if (b) boxes.push(b);
  }
  if (!boxes.length) return null;
  const x = Math.min(...boxes.map((b) => b.x));
  const y = Math.min(...boxes.map((b) => b.y));
  const r = Math.max(...boxes.map((b) => b.x + b.width));
  const btm = Math.max(...boxes.map((b) => b.y + b.height));
  const pad = 6;
  return { x: Math.round(x - pad), y: Math.round(y - pad), w: Math.round(r - x + 2 * pad), h: Math.round(btm - y + 2 * pad) };
}

async function act(page, a) {
  if (a.goto) { await page.goto(APP + a.goto, { waitUntil: 'load' }); await page.waitForTimeout(a.wait ?? 2500); return; }
  if (a.click) { const l = locate(page, a.click); await l.scrollIntoViewIfNeeded().catch(() => {}); await l.click({ timeout: 8000 }); await page.waitForTimeout(a.wait ?? 1000); return; }
  if (a.fill) { const l = locate(page, a.fill[0]); await l.click(); await l.fill(a.fill[1]); await page.waitForTimeout(a.wait ?? 500); return; }
  if (a.scroll) { await page.mouse.move(195, 480); await page.mouse.wheel(0, a.scroll); await page.waitForTimeout(a.wait ?? 900); return; }
  if (a.scrollTo) { await locate(page, a.scrollTo).scrollIntoViewIfNeeded(); await page.waitForTimeout(a.wait ?? 700); return; }
  if (a.key) { await page.keyboard.press(a.key); await page.waitForTimeout(a.wait ?? 600); return; }
  if (a.sleep) { await page.waitForTimeout(a.sleep); return; }
  if (a.blur) { await page.evaluate(() => document.activeElement && document.activeElement.blur()); await page.waitForTimeout(400); return; }
  throw new Error('action inconnue ' + JSON.stringify(a));
}

async function run(page, steps) { for (const s of steps) await act(page, s); }

async function makeBase() {
  const dir = path.join(WORK, 'base');
  fs.rmSync(dir, { recursive: true, force: true });
  const ctx = await chromium.launchPersistentContext(dir, CONTEXT);
  const page = ctx.pages()[0] || (await ctx.newPage());
  page.setDefaultTimeout(6000);
  await run(page, BASE_SETUP);
  await ctx.close();
  return dir;
}

async function capture(tut, baseDir) {
  const dir = path.join(WORK, tut.id);
  fs.rmSync(dir, { recursive: true, force: true });
  if (!tut.fresh) fs.cpSync(baseDir, dir, { recursive: true });
  const ctx = await chromium.launchPersistentContext(dir, CONTEXT);
  const page = ctx.pages()[0] || (await ctx.newPage());
  page.setDefaultTimeout(6000);
  const imgDir = path.join(ROOT, 'public', 'captures', tut.id);
  fs.rmSync(imgDir, { recursive: true, force: true });
  fs.mkdirSync(imgDir, { recursive: true });
  await run(page, tut.setup || []);
  const beats = [];
  let n = 0;
  for (const beat of tut.beats) {
    await run(page, beat.pre || []);
    if (beat.tap) await locate(page, beat.tap).scrollIntoViewIfNeeded().catch(() => {});
    if (beat.tap || beat.pre) await page.waitForTimeout(350);
    const file = `${String(++n).padStart(2, '0')}.jpg`;
    await page.screenshot({ path: path.join(imgDir, file), type: 'jpeg', quality: 88 });
    const rec = { img: `captures/${tut.id}/${file}`, label: beat.label, sub: beat.sub || null, dur: beat.dur || 4, url: page.url().replace(APP, '') };
    if (beat.box) rec.box = await bbox(page, beat.box);
    if (beat.tap) rec.tap = await bbox(page, beat.tap);
    if (beat.type) rec.tap = await bbox(page, beat.type[0]);
    if (beat.scroll) rec.scroll = beat.scroll;
    beats.push(rec);
    // Action qui mène à l'écran suivant.
    if (beat.tap) await act(page, { click: beat.tap, wait: beat.wait });
    if (beat.type) { const l = locate(page, beat.type[0]); await l.click(); await l.pressSequentially(beat.type[1], { delay: 25 }); await page.waitForTimeout(beat.wait ?? 600); }
    if (beat.key) await act(page, { key: beat.key, wait: beat.wait });
    if (beat.scroll) await act(page, { scroll: beat.scroll, wait: beat.wait });
    if (beat.after) await run(page, beat.after);
    console.log(tut.id, file, beat.label, rec.tap ? 'tap' : '', rec.box ? 'box' : '');
  }
  await ctx.close();
  const data = { id: tut.id, slug: tut.slug, title: tut.title, subtitle: tut.subtitle, intro: tut.intro, outro: tut.outro, beats, capturedAt: new Date().toISOString(), viewport: CONTEXT.viewport, dpr: DPR };
  fs.mkdirSync(path.join(ROOT, 'src', 'data'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src', 'data', `${tut.id}.json`), JSON.stringify(data, null, 2) + '\n');
}

(async () => {
  const only = process.argv.slice(2);
  const list = TUTORIALS.filter((t) => !only.length || only.includes(t.id));
  const baseDir = list.some((t) => !t.fresh) ? await makeBase() : null;
  for (const t of list) {
    try { await capture(t, baseDir); } catch (e) { console.error('ECHEC', t.id, e.message.split('\n')[0]); process.exit(1); }
  }
})();
