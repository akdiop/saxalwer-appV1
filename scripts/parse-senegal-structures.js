/*
 * Parse le texte brut du « Répertoire des structures de santé privées du
 * Sénégal » (produit par extract-pdf-structures.py) en enregistrements
 * structurés : région, département, nom, type, catégorie, adresse.
 *
 * Usage :
 *   python3 scripts/extract-pdf-structures.py repertoire.pdf > repertoire.txt
 *   node scripts/parse-senegal-structures.js repertoire.txt > data/senegal-structures-prives.json
 *
 * ⚠️ Le PDF concatène les colonnes sans séparateur : ce parseur s'appuie sur la
 *    liste des régions/départements/types comme ancres. Le résultat est une
 *    extraction BRUTE — quelques bruits résiduels (préfixe de département non
 *    reconnu collé au nom, catégorie mal isolée) subsistent et doivent être
 *    nettoyés/validés avant usage en production. Il N'Y A PAS de coordonnées
 *    GPS dans la source : un géocodage est nécessaire (cf. triangulate-centers.js)
 *    avant intégration à la carte de l'app.
 */
const fs = require('fs');

const input = process.argv[2];
if (!input) {
  console.error('usage: node parse-senegal-structures.js <repertoire.txt>');
  process.exit(1);
}

let t = fs.readFileSync(input, 'utf8');
t = t.replace(/Nom de la structureTYPEAdresse/g, ' ');
t = t.replace(/LOCALISATION REPERTOIRE STRUCTURES PRIVEES EN[^\n]*/g, ' ');
t = t.replace(/[\r\n]/g, ' ');

const REGIONS = ['Dakar', 'Thies', 'Thiès', 'Diourbel', 'Fatick', 'Kaolack', 'Kaffrine', 'Kolda', 'Louga', 'Matam', 'Tambacounda', 'Kédougou', 'Sédhiou', 'Ziguinchor', 'Saint-Louis'];
const TYPES = ['Cabinet dentaire', 'Poste de santé', 'Centre de santé', 'Clinique', 'Cabinet', 'Pharmacie', 'Dépôt', 'Laboratoire', 'Officine'];
const DEPTS = ['DAKAR CENTRE', 'DAKAR OUEST', 'DAKAR SUD', 'DAKAR NORD', 'KEUR MASSAR', 'GUEDIAWAYE', 'PIKINE', 'RUFISQUE', 'MBAO', 'THIES', 'MBOUR', 'TIVAOUANE', 'DIOURBEL', 'BAMBEY', 'MBACKE', 'TOUBA', 'FATICK', 'FOUNDIOUGNE', 'GOSSAS', 'KAOLACK', 'GUINGUINEO', 'NIORO', 'KAFFRINE', 'BIRKELANE', 'KOUNGHEUL', 'KOLDA', 'VELINGARA', 'LOUGA', 'KEBEMER', 'LINGUERE', 'MATAM', 'KANEL', 'RANEROU', 'TAMBACOUNDA', 'BAKEL', 'GOUDIRY', 'KOUMPENTOUM', 'KEDOUGOU', 'SALEMATA', 'SARAYA', 'SEDHIOU', 'BOUNKILING', 'GOUDOMP', 'ZIGUINCHOR', 'BIGNONA', 'OUSSOUYE', 'SAINT-LOUIS', 'SAINT LOUIS', 'DAGANA', 'PODOR'];
const CATS = ['médicale', 'médical', 'mixte', "d’accouchement", "d'accouchement", 'dentaire', 'chirurgicale', 'de nuit', 'privé', 'privée'].sort((a, b) => b.length - a.length);

const DELIM = String.fromCharCode(1);
t = t.replace(new RegExp('(' + REGIONS.join('|') + ')', 'g'), DELIM + '$1');

const out = [];
for (const r of t.split(DELIM).map((s) => s.trim()).filter(Boolean)) {
  const region = REGIONS.find((rg) => r.startsWith(rg));
  if (!region) continue;
  const rest = r.slice(region.length);
  let type = null;
  let ti = -1;
  for (const ty of TYPES) {
    const idx = rest.indexOf(ty);
    if (idx >= 0 && (ti < 0 || idx < ti)) {
      ti = idx;
      type = ty;
    }
  }
  if (!type) continue;
  let deptName = rest.slice(0, ti).trim();
  let address = rest.slice(ti + type.length).trim();
  let department = '';
  const dhit = DEPTS.filter((d) => deptName.startsWith(d)).sort((a, b) => b.length - a.length)[0];
  if (dhit) {
    department = dhit;
    deptName = deptName.slice(dhit.length).trim();
  }
  if (deptName.length < 3) continue;
  let category = '';
  for (const c of CATS) {
    if (address.toLowerCase().startsWith(c.toLowerCase())) {
      category = c;
      address = address.slice(c.length).trim();
      break;
    }
  }
  out.push({ region, department, name: deptName, type, category, address });
}

process.stdout.write(JSON.stringify(out, null, 1));
console.error(`${out.length} structures parsées.`);
