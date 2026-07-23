/*
 * Triangulation des centres de santé.
 *
 * Compare notre base (data/healthcenters.ts) à une source EXTERNE qui porte de
 * vraies coordonnées GPS — OpenStreetMap via l'API Overpass — pour repérer :
 *   1. les centres qu'on a déjà et qui existent aussi dans OSM (couverts) ;
 *   2. les établissements de santé RÉELS (avec lat/lng) qu'OSM connaît et qui
 *      manquent chez nous → générés en objets HealthCenter prêts à coller.
 *
 * Pourquoi OSM et pas annuaire-senegal.com : ce dernier bloque le scraping
 * (403) ET ne fournit pas de coordonnées — or la carte de l'app en a besoin.
 * OSM est ouvert, cartographié, et donne le lat/lng. Si tu préfères l'annuaire,
 * exporte sa liste en CSV (nom;ville;adresse;tel) et adapte loadExternal().
 *
 * ⚠️ À exécuter depuis une machine à réseau libre (le sandbox de dev bloque
 *    Overpass). Node 18+ (fetch natif), aucune dépendance :
 *      node scripts/triangulate-centers.js > triangulation.txt
 *
 * ⚠️ Données OSM sous licence ODbL : attribution « © OpenStreetMap
 *    contributors » requise si tu réutilises ces entrées.
 * ⚠️ VALIDER cliniquement chaque entrée ajoutée (nom exact, services réels)
 *    avant mise en production — OSM est communautaire, pas une source médicale.
 */
const fs = require('fs');
const path = require('path');

const HC_PATH = path.join(__dirname, '..', 'data', 'healthcenters.ts');
const MATCH_RADIUS_M = 400; // en-deçà : considéré comme le même établissement
const OVERPASS = 'https://overpass-api.de/api/interpreter';

const toRad = (d) => (d * Math.PI) / 180;
const haversine = (a, b) => {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
};

const normName = (s) =>
  (s || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

// Extraction légère de notre base TS (name/lat/lng/city/country par objet).
function loadOurs() {
  const src = fs.readFileSync(HC_PATH, 'utf8');
  const blocks = src.split(/\n\s*\{\s*\n/).slice(1);
  const out = [];
  for (const b of blocks) {
    const name = /name:\s*'([^']+)'/.exec(b);
    const lat = /lat:\s*(-?\d+\.?\d*)/.exec(b);
    const lng = /lng:\s*(-?\d+\.?\d*)/.exec(b);
    const city = /city:\s*'([^']+)'/.exec(b);
    const country = /country:\s*'([^']*)'/.exec(b);
    if (name && lat && lng) {
      out.push({
        name: name[1],
        lat: parseFloat(lat[1]),
        lng: parseFloat(lng[1]),
        city: city ? city[1] : '',
        country: country ? country[1] : '',
        norm: normName(name[1]),
      });
    }
  }
  return out;
}

async function loadExternal() {
  const query = `[out:json][timeout:90];
    area["ISO3166-1"="SN"][admin_level=2]->.sn;
    (
      node["amenity"~"hospital|clinic|doctors|pharmacy"](area.sn);
      way["amenity"~"hospital|clinic|doctors|pharmacy"](area.sn);
      node["healthcare"](area.sn);
      way["healthcare"](area.sn);
    );
    out center tags;`;
  const res = await fetch(OVERPASS, { method: 'POST', body: query });
  if (!res.ok) throw new Error(`Overpass HTTP ${res.status}`);
  const data = await res.json();
  return (data.elements || [])
    .map((e) => {
      const t = e.tags || {};
      const lat = e.lat ?? e.center?.lat;
      const lng = e.lon ?? e.center?.lon;
      if (!t.name || lat == null || lng == null) return null;
      const amenity = t.amenity || t.healthcare || '';
      return {
        name: t.name,
        lat,
        lng,
        city: t['addr:city'] || t['addr:place'] || '',
        address: [t['addr:street'], t['addr:housenumber']].filter(Boolean).join(' '),
        phone: t.phone || t['contact:phone'] || '',
        amenity,
        norm: normName(t.name),
      };
    })
    .filter(Boolean);
}

const guessType = (amenity) => {
  if (/hospital/.test(amenity)) return 'hopital';
  if (/pharmacy/.test(amenity)) return 'pharmacie';
  if (/clinic|doctors/.test(amenity)) return 'prive';
  return 'public';
};

(async () => {
  const ours = loadOurs();
  console.log(`Notre base : ${ours.length} centres (dont ${ours.filter((o) => /Sénégal/.test(o.country)).length} au Sénégal).`);

  let ext;
  try {
    ext = await loadExternal();
  } catch (e) {
    console.error(`\nÉchec de la récupération OSM : ${e.message}`);
    console.error("Lance ce script depuis une machine à réseau libre (le sandbox bloque Overpass).");
    process.exit(1);
  }
  console.log(`OSM (Sénégal, nommés) : ${ext.length} établissements.\n`);

  const covered = [];
  const missing = [];
  for (const e of ext) {
    const nameHit = ours.find((o) => o.norm && (o.norm === e.norm || o.norm.includes(e.norm) || e.norm.includes(o.norm)));
    const near = ours.find((o) => haversine(o, e) <= MATCH_RADIUS_M);
    if (nameHit || near) covered.push(e);
    else missing.push(e);
  }

  console.log(`✅ Déjà couverts (nom ou < ${MATCH_RADIUS_M} m) : ${covered.length}`);
  console.log(`🆕 Manquants (réels, avec GPS) : ${missing.length}\n`);
  console.log('--- Entrées HealthCenter prêtes à coller (tags/services À COMPLÉTER + valider) ---\n');

  let id = ours.length + 1;
  for (const m of missing.sort((a, b) => (a.city || '').localeCompare(b.city || ''))) {
    console.log(`\t{
\t\tid: ${id++},
\t\tname: ${JSON.stringify(m.name)},
\t\ttype: '${guessType(m.amenity)}',
\t\ttypeLabel: 'Centre de santé',
\t\ttypeLabelWo: 'Dëkk santé',
\t\tcity: ${JSON.stringify(m.city || 'Sénégal')},
\t\tcountry: 'Sénégal',
\t\taddress: ${JSON.stringify(m.address || m.city || '')},
\t\tlat: ${Number(m.lat).toFixed(5)},
\t\tlng: ${Number(m.lng).toFixed(5)},${m.phone ? `\n\t\tphone: ${JSON.stringify(m.phone)},` : ''}
\t\ttags: [], // À COMPLÉTER (Planning familial, Maternité, Dépistage...)
\t\ttagsWo: [],
\t}, // OSM ${m.amenity} — © OpenStreetMap contributors — À VALIDER`);
  }
})();
