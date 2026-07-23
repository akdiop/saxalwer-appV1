/*
 * Construit l'annuaire géocodé des structures de santé SSR du Sénégal.
 *
 * Combine :
 *   - notre base existante (data/healthcenters.ts) — dédoublonnage ;
 *   - le répertoire officiel privé filtré SSR (data/senegal-structures-prives-ssr.json)
 *     — noms + adresses, SANS coordonnées ;
 *   - OpenStreetMap via Overpass — établissements de santé AVEC coordonnées.
 *
 * Deux façons d'obtenir un lat/lng :
 *   A) le nom du répertoire correspond à un établissement OSM → on prend ses
 *      coordonnées (géocodage par appariement de nom) ;
 *   B) OSM connaît un établissement de santé qu'on n'a ni dans notre base ni
 *      (par nom) dans le répertoire → on l'ajoute tel quel (natif OSM).
 * Les entrées du répertoire sans correspondance OSM restent NON géocodées et
 * sont écrites à part (à géocoder via un géocodeur d'adresses, plus tard).
 *
 * ⚠️ À lancer depuis un réseau libre (le sandbox de dev bloque Overpass) :
 *      node scripts/build-directory.js > directory-build.log
 *    Génère :
 *      - data/healthcenters-additions.ts   (entrées géocodées, prêtes à VALIDER)
 *      - data/ssr-a-geocoder.json          (répertoire sans match OSM)
 *
 * ⚠️ Données OSM sous licence ODbL — attribution « © OpenStreetMap
 *    contributors ». VALIDER cliniquement chaque entrée avant production.
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
// Plusieurs instances Overpass : si l'une renvoie 406/429/5xx (ou est filtrée
// par un proxy d'entreprise), on bascule sur la suivante.
const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
];
const DEDUPE_RADIUS_M = 300;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// POST form-encodé (« data=<QL> ») avec en-têtes explicites : c'est le format
// canonique attendu par Overpass. Un corps brut sans Content-Type déclenche des
// 406/400 selon l'instance.
async function overpassFetch(query) {
  let lastErr;
  for (const url of OVERPASS_ENDPOINTS) {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Accept: 'application/json',
            'User-Agent': 'SaxalWer-directory-build/1.0',
          },
          body: 'data=' + encodeURIComponent(query),
        });
        if (res.ok) return res.json();
        lastErr = new Error(`HTTP ${res.status} @ ${new URL(url).host}`);
        if (res.status === 429 || res.status >= 500) {
          await sleep(3000 * (attempt + 1));
          continue;
        }
        break; // 4xx non transitoire : on passe au miroir suivant
      } catch (e) {
        lastErr = e;
        await sleep(1500);
      }
    }
    console.error(`  … ${new URL(url).host} indisponible (${lastErr && lastErr.message}), miroir suivant`);
  }
  throw lastErr || new Error('Tous les miroirs Overpass ont échoué');
}

const toRad = (d) => (d * Math.PI) / 180;
const haversine = (a, b) => {
  const R = 6371000;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const s = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(s));
};
const norm = (s) => (s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();

// Mots trop génériques ou honorifiques pour distinguer deux établissements :
// s'appuyer dessus faisait apparier TOUTES les « Pharmacie … » au premier nœud
// OSM nommé « Pharmacie ». On exige au moins un token DISTINCTIF partagé.
const STOP = new Set(['pharmacie', 'pharmacies', 'cabinet', 'clinique', 'centre', 'medical', 'medicale', 'medico', 'sante', 'poste', 'laboratoire', 'labo', 'dispensaire', 'complexe', 'institut', 'maison', 'docteur', 'mixte', 'prive', 'privee', 'paramedical', 'infirmerie', 'de', 'du', 'des', 'la', 'le', 'les', 'et', 'au', 'aux', 'saint', 'sainte', 'serigne', 'cheikh', 'mame', 'adja', 'hadj', 'hadji', 'sokhna', 'dr', 'sante', 'soins']);
const distinctive = (name) => norm(name).split(' ').filter((w) => w.length >= 4 && !STOP.has(w));
// Match SÛR : égalité exacte OU au moins un token distinctif commun (ex. « nema »,
// « emmanuel », « pasteur »). « Pharmacie » seul → aucun token distinctif → pas de match.
const strongMatch = (msasName, osm) => {
  if (osm.norm === norm(msasName)) return true;
  const a = new Set(distinctive(msasName));
  return distinctive(osm.name).some((w) => a.has(w));
};

// Répare le mojibake CP1252/utf8 (« FRANÃ‡AIS » -> « FRANÇAIS », « NÂ°69 » ->
// « N°69 ») par table de correspondance — plus fiable qu'un ré-encodage, car
// certains octets viennent de Windows-1252 (‡ = 0x87), pas de latin1.
const MOJIBAKE = [
  ['Ã‡', 'Ç'], ['Ã©', 'é'], ['Ã¨', 'è'], ['Ã ', 'à'], ['Ã´', 'ô'], ['Ã¢', 'â'],
  ['Ã®', 'î'], ['Ã¯', 'ï'], ['Ã‰', 'É'], ['Ãª', 'ê'], ['Ã¹', 'ù'], ['Ã»', 'û'],
  ['Ã§', 'ç'], ['Ã‹', 'Ë'], ['Ã€', 'À'], ['Â°', '°'],
];
const fixMojibake = (s) => {
  if (!/[ÃÂ]/.test(s)) return s;
  let out = s;
  for (const [from, to] of MOJIBAKE) out = out.split(from).join(to);
  return out.replace(/Â/g, ''); // « Â » résiduel isolé (artefact d'espace insécable)
};
// Retire un préfixe de localité collé au nom (« POUTCABINET… », « MBAOCLINIQUE… »).
const GLUED = ['DIAMENIADIO', 'DIAMNIADIO', 'M’BAO', 'MBAO', 'POUT', 'DIOFFIOR', 'SANGALKAM', 'SEBIKOTANE', 'BARGNY'];
const stripGlued = (name) => {
  for (const g of GLUED) if (name.startsWith(g) && name.length > g.length + 3) return name.slice(g.length).trim();
  return name;
};
const clean = (s) => stripGlued(fixMojibake(s || '')).trim();

// Spécialités hors périmètre SSR : on les écarte (une « CABINET CARDIOLOGIE »
// n'a pas sa place dans un annuaire de santé sexuelle et reproductive).
const NON_SSR = /dentaire|dentiste|cardiolog|pediatr|kinesi|kine\b|ort(h|)ophon|orthoped|rhumato|ophtalmo|ophtalm|dermato|radiolog|imagerie|optique|opticien|psychiatr|psycholog|neurolog|\borl\b|urolog|stomatolog|esthetique/i;

// Services par défaut selon type + nom (À VALIDER). On ne met PLUS « Gynécologie »
// par défaut sur tout cabinet — seulement si le nom l'indique.
const tagsFor = (name, type) => {
  if (type === 'pharmacie') return ['Contraception', 'Planning familial'];
  if (type === 'laboratoire') return ['Dépistage', 'Analyses'];
  if (type === 'poste') return ['Planning familial', 'Maternité'];
  if (type === 'hopital') return ['Gynécologie', 'Maternité', 'Urgences'];
  if (/gyneco|obstetr|maternit|accouch|sage.?femme|planning|asbef|marie\s*stopes/i.test(name)) {
    return ['Gynécologie', 'Maternité', 'Planning familial'];
  }
  return ['Consultations'];
};

function loadOurs() {
  const src = fs.readFileSync(path.join(ROOT, 'data', 'healthcenters.ts'), 'utf8');
  const out = [];
  const re = /name:\s*'([^']+)'[\s\S]*?lat:\s*(-?\d+\.?\d*)[\s\S]*?lng:\s*(-?\d+\.?\d*)/g;
  let m;
  while ((m = re.exec(src))) out.push({ name: m[1], lat: +m[2], lng: +m[3], norm: norm(m[1]) });
  // id max pour numéroter les ajouts
  const ids = [...src.matchAll(/id:\s*(\d+)/g)].map((x) => +x[1]);
  return { list: out, maxId: ids.length ? Math.max(...ids) : 0 };
}

async function loadOsm() {
  const query = `[out:json][timeout:120];
    area["ISO3166-1"="SN"][admin_level=2]->.sn;
    (
      nwr["amenity"~"hospital|clinic|doctors|pharmacy"](area.sn);
      nwr["healthcare"](area.sn);
    );
    out center tags;`;
  const data = await overpassFetch(query);
  return (data.elements || [])
    .map((e) => {
      const t = e.tags || {};
      const lat = e.lat ?? e.center?.lat;
      const lng = e.lon ?? e.center?.lon;
      if (!t.name || lat == null || lng == null) return null;
      return {
        name: t.name,
        lat,
        lng,
        amenity: t.amenity || t.healthcare || '',
        city: t['addr:city'] || t['addr:place'] || '',
        phone: t.phone || t['contact:phone'] || '',
        norm: norm(t.name),
      };
    })
    .filter(Boolean);
}

const osmType = (amenity) => {
  if (/hospital/.test(amenity)) return 'hopital';
  if (/pharmacy/.test(amenity)) return 'pharmacie';
  if (/clinic|doctors/.test(amenity)) return 'prive';
  return 'public';
};

const emit = (id, rawName, type, city, rawAddress, lat, lng, phone, origin) => {
  const name = clean(rawName);
  const address = clean(rawAddress);
  return `\t{
\t\tid: ${id},
\t\tname: ${JSON.stringify(name)},
\t\ttype: '${type}',
\t\ttypeLabel: 'Structure de santé',
\t\ttypeLabelWo: 'Dëkk santé',
\t\tcity: ${JSON.stringify(city || 'Sénégal')},
\t\tcountry: 'Sénégal',
\t\taddress: ${JSON.stringify(address || city || '')},
\t\tlat: ${Number(lat).toFixed(5)},
\t\tlng: ${Number(lng).toFixed(5)},${phone ? `\n\t\tphone: ${JSON.stringify(phone)},` : ''}
\t\ttags: ${JSON.stringify(tagsFor(name, type))}, // À VALIDER
\t\ttagsWo: [],
\t}, // ${origin} — © OpenStreetMap contributors — À VALIDER`;
};

(async () => {
  const { list: ours, maxId } = loadOurs();
  const ssr = require(path.join(ROOT, 'data', 'senegal-structures-prives-ssr.json'));
  let osm;
  try {
    osm = await loadOsm();
  } catch (e) {
    console.error(`Overpass indisponible (${e.message}). Lance ce script depuis un réseau libre.`);
    process.exit(1);
  }
  console.error(`Base: ${ours.length} | SSR répertoire: ${ssr.length} | OSM: ${osm.length}`);

  const nearExisting = (p) => ours.some((o) => haversine(o, p) <= DEDUPE_RADIUS_M);
  const lines = [];
  const geocoded = new Set();
  let id = maxId + 1;

  // A) Répertoire officiel géocodé par appariement de nom DISTINCTIF avec OSM.
  // Sans correspondance sûre (le cas le plus fréquent, OSM couvre mal le privé
  // sénégalais) → bucket « à géocoder par adresse » (Nominatim). On n'invente
  // jamais de coordonnées par appariement flou.
  const ungeocoded = [];
  let excluded = 0;
  for (const s of ssr) {
    if (NON_SSR.test(s.name)) { excluded++; continue; }
    const hit = osm.find((o) => o.norm && strongMatch(s.name, o) && !NON_SSR.test(o.name));
    if (hit && !nearExisting(hit)) {
      lines.push(emit(id++, s.name, s.type, s.region, s.address, hit.lat, hit.lng, hit.phone, `MSAS+OSM ${s.sourceType}`));
      geocoded.add(hit.norm);
    } else if (!hit) {
      ungeocoded.push(s);
    }
  }

  // B) Établissements OSM absents de notre base ET non déjà émis (hors dentaire
  // et autres spécialités non-SSR).
  for (const o of osm) {
    if (geocoded.has(o.norm)) continue;
    if (/dentist/.test(o.amenity) || NON_SSR.test(o.name)) continue;
    if (ours.some((x) => x.norm === o.norm) || nearExisting(o)) continue;
    lines.push(emit(id++, o.name, osmType(o.amenity), o.city, o.city, o.lat, o.lng, o.phone, `OSM ${o.amenity}`));
  }
  console.error(`(${excluded} structures hors périmètre SSR écartées)`);

  const header = `// Ajouts d'annuaire générés par scripts/build-directory.js — À VALIDER
// Sources : Répertoire MSAS des structures privées + OpenStreetMap (ODbL).
// Coller dans data/healthcenters.ts après validation clinique/éditoriale.
export const HEALTH_CENTER_ADDITIONS = [\n${lines.join('\n')}\n];\n`;
  fs.writeFileSync(path.join(ROOT, 'data', 'healthcenters-additions.ts'), header);
  fs.writeFileSync(path.join(ROOT, 'data', 'ssr-a-geocoder.json'), JSON.stringify(ungeocoded, null, 1));

  console.error(`\n✅ ${lines.length} entrées géocodées → data/healthcenters-additions.ts`);
  console.error(`↩︎  ${ungeocoded.length} sans match OSM → data/ssr-a-geocoder.json (à géocoder par adresse)`);
})();
