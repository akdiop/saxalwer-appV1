/*
 * Géocode par ADRESSE les structures sans correspondance OSM
 * (data/ssr-a-geocoder.json), via Nominatim (OpenStreetMap).
 *
 * C'est le vrai levier de volume : l'appariement de nom OSM (build-directory.js)
 * ne couvre qu'une minorité ; ici on géocode chaque adresse.
 *
 * Usage (depuis un réseau libre) :
 *   node scripts/geocode-addresses.js
 * Produit : data/healthcenters-geocoded.ts (entrées avec coordonnées, À VALIDER)
 *           data/geocode-cache.json         (cache — relançable sans tout refaire)
 *
 * ⚠️ Politique Nominatim : 1 requête/seconde MAX, User-Agent obligatoire, pas de
 *    parallélisme. ~1700 adresses ≈ 30 min. Le cache évite de refaire les acquis.
 * ⚠️ Beaucoup d'adresses sont informelles (« à côté du garage… ») : une partie
 *    ne sera géocodée qu'au niveau DÉPARTEMENT (precision: "city") — marquée
 *    comme telle, à affiner/valider. On n'invente jamais de coordonnées.
 * ⚠️ Données © OpenStreetMap contributors (ODbL) — attribution requise.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const CACHE_PATH = path.join(ROOT, 'data', 'geocode-cache.json');
const NOMINATIM = 'https://nominatim.openstreetmap.org/search';
const UA = 'SaxalWer-SRH-directory/1.0 (contact: set-your-email)';

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const cleanAddr = (s) =>
  (s || '')
    .replace(/^(?:paramédical \(infirmerie\)|d[’']analyse biomédicale|\(dispensaire\)|mixte|médicale?)/i, '')
    .replace(/\s+/g, ' ')
    .trim();

const cache = fs.existsSync(CACHE_PATH) ? JSON.parse(fs.readFileSync(CACHE_PATH, 'utf8')) : {};
const saveCache = () => fs.writeFileSync(CACHE_PATH, JSON.stringify(cache, null, 0));

async function geocode(query) {
  if (query in cache) return cache[query];
  const url = `${NOMINATIM}?format=json&countrycodes=sn&limit=1&q=${encodeURIComponent(query)}`;
  try {
    const res = await fetch(url, { headers: { 'User-Agent': UA, Accept: 'application/json' } });
    if (!res.ok) { cache[query] = null; return null; }
    const arr = await res.json();
    cache[query] = arr[0] ? { lat: +arr[0].lat, lng: +arr[0].lon } : null;
  } catch {
    cache[query] = null;
  }
  await sleep(1100); // respect strict de la politique 1 req/s
  return cache[query];
}

const tagsWo = [];
const emit = (id, s, lat, lng, precision) =>
  `\t{
\t\tid: ${id},
\t\tname: ${JSON.stringify(s.name)},
\t\ttype: '${s.type}',
\t\ttypeLabel: 'Structure de santé',
\t\ttypeLabelWo: 'Dëkk santé',
\t\tcity: ${JSON.stringify(s.department || s.region || 'Sénégal')},
\t\tcountry: 'Sénégal',
\t\taddress: ${JSON.stringify(s.address || '')},
\t\tlat: ${lat.toFixed(5)},
\t\tlng: ${lng.toFixed(5)},
\t\ttags: ${JSON.stringify(s.tags || [])}, // À VALIDER
\t\ttagsWo: ${JSON.stringify(tagsWo)},
\t}, // Nominatim/${precision} — © OpenStreetMap contributors — À VALIDER`;

(async () => {
  const items = require(path.join(ROOT, 'data', 'ssr-a-geocoder.json'));
  const idsSrc = fs.readFileSync(path.join(ROOT, 'data', 'healthcenters.ts'), 'utf8');
  let id = Math.max(...[...idsSrc.matchAll(/id:\s*(\d+)/g)].map((x) => +x[1])) + 10000; // plage dédiée
  const lines = [];
  let precise = 0;
  let city = 0;
  let failed = 0;

  for (let i = 0; i < items.length; i++) {
    const s = items[i];
    // 1) tentative précise : adresse + département + région
    let hit = await geocode(`${cleanAddr(s.address)}, ${s.department}, ${s.region}, Sénégal`);
    let precision = 'adresse';
    // 2) repli niveau ville/département (centroïde) — moins précis, marqué
    if (!hit) {
      hit = await geocode(`${s.department || s.region}, Sénégal`);
      precision = 'ville';
    }
    if (hit) {
      lines.push(emit(id++, s, hit.lat, hit.lng, precision));
      precision === 'adresse' ? precise++ : city++;
    } else {
      failed++;
    }
    if (i % 25 === 0) {
      saveCache();
      console.error(`  ${i}/${items.length}  (précis ${precise} / ville ${city} / échecs ${failed})`);
    }
  }
  saveCache();

  const header = `// Structures géocodées par adresse (Nominatim) — À VALIDER
// precision "ville" = centroïde de département, à affiner. © OpenStreetMap contributors.
export const HEALTH_CENTER_GEOCODED = [\n${lines.join('\n')}\n];\n`;
  fs.writeFileSync(path.join(ROOT, 'data', 'healthcenters-geocoded.ts'), header);
  console.error(`\n✅ ${lines.length} géocodées (${precise} adresse / ${city} ville) → data/healthcenters-geocoded.ts`);
  console.error(`❌ ${failed} non géocodées.`);
})();
