/* global __dirname */
/**
 * Copie les modules purs du Data Lab (contrat, validation, ingestion, KPI, synchronisation) vers le
 * code des fonctions Supabase, qui ne peut pas importer hors de supabase/.
 * Seuls les chemins d'import changent (extension .ts exigée par Deno).
 * Usage : npm run sync:datalab   (un test vérifie que les copies sont à jour)
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..');
const SOURCE_DIR = path.join(ROOT, 'lib', 'datalab');
const TARGET_DIR = path.join(ROOT, 'supabase', 'functions', '_shared', 'datalab');
const FILES = ['events.ts', 'validate.ts', 'ingest.ts', 'kpis.ts', 'airtableSync.ts'];

const render = (file) => {
  const source = fs.readFileSync(path.join(SOURCE_DIR, file), 'utf8');
  const body = source.replace(/from '\.\/(events|validate|kpis)'/g, "from './$1.ts'");
  return `// FICHIER GÉNÉRÉ — ne pas modifier. Source : lib/datalab/${file} (npm run sync:datalab)\n${body}`;
};

const expected = () => Object.fromEntries(FILES.map((file) => [file, render(file)]));

if (require.main === module) {
  fs.mkdirSync(TARGET_DIR, { recursive: true });
  for (const [file, content] of Object.entries(expected())) {
    fs.writeFileSync(path.join(TARGET_DIR, file), content);
  }
  console.log(`Synchronisé : ${FILES.join(', ')}`);
}

module.exports = { expected, TARGET_DIR, FILES };
