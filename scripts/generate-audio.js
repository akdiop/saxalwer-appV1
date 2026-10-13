#!/usr/bin/env node

/**
 * Génère les fichiers audio de data/audioContent.ts avec une voix IA
 * ElevenLabs (français uniquement — ElevenLabs ne couvre pas le wolof, ces
 * pistes-là restent 'bientot' et attendent une voix humaine ou un autre
 * prestataire), les upload dans le bucket Supabase Storage "audio-content",
 * puis met à jour source/status directement dans data/audioContent.ts.
 *
 * Usage :
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
 *   ELEVENLABS_API_KEY=... ELEVENLABS_VOICE_ID=... \
 *   node scripts/generate-audio.js [id-piste ...]
 *
 * Sans argument, traite toutes les pistes françaises encore 'bientot'.
 * SUPABASE_SERVICE_ROLE_KEY et ELEVENLABS_API_KEY sont des secrets : ne les
 * mets jamais dans .env.example ni dans un fichier commité, seulement dans
 * ton shell ou un .env local ignoré par git.
 */

const fs = require('fs');
const path = require('path');
const { Buffer } = require('node:buffer');
const { createClient } = require('@supabase/supabase-js');

// Comme scripts/reset-project.js : à lancer depuis la racine du projet
// (npm run generate:audio).
const DATA_FILE = path.join(process.cwd(), 'data', 'audioContent.ts');
const BUCKET = 'audio-content';
const ELEVENLABS_MODEL_ID = process.env.ELEVENLABS_MODEL_ID?.trim() || 'eleven_multilingual_v2';

function requireEnv(name) {
  const value = process.env[name]?.trim();
  if (!value) {
    console.error(`Variable d'environnement manquante : ${name}`);
    process.exit(1);
  }
  return value;
}

// Extrait les objets { ... } de premier niveau du tableau AUDIO_CONTENTS en
// comptant les accolades — pas besoin d'un vrai parseur TS pour ce fichier
// de données, chaque piste est un objet plat sans accolades imbriquées à
// part celles de l'objet lui-même.
function parseAudioEntries(source) {
  const entries = [];
  const arrayStart = source.indexOf('export const AUDIO_CONTENTS');
  if (arrayStart === -1) throw new Error('AUDIO_CONTENTS introuvable');

  let depth = 0;
  let objectStart = -1;
  for (let i = arrayStart; i < source.length; i += 1) {
    const char = source[i];
    if (char === '{') {
      if (depth === 0) objectStart = i;
      depth += 1;
    } else if (char === '}') {
      depth -= 1;
      if (depth === 0 && objectStart !== -1) {
        const block = source.slice(objectStart, i + 1);
        const id = block.match(/id:\s*'([^']+)'/)?.[1];
        const language = block.match(/language:\s*'([^']+)'/)?.[1];
        const status = block.match(/status:\s*'([^']+)'/)?.[1];
        const scriptMatch = block.match(/script:\s*\n?\s*"((?:[^"\\]|\\.)*)"/);
        const script = scriptMatch ? scriptMatch[1].replace(/\\"/g, '"') : undefined;
        if (id) entries.push({ id, language, status, script, start: objectStart, end: i + 1 });
        objectStart = -1;
      }
    }
  }
  return entries;
}

async function synthesize(text, voiceId, apiKey) {
  const response = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${voiceId}`,
    {
      method: 'POST',
      headers: {
        'xi-api-key': apiKey,
        'Content-Type': 'application/json',
        Accept: 'audio/mpeg',
      },
      body: JSON.stringify({
        text,
        model_id: ELEVENLABS_MODEL_ID,
        voice_settings: { stability: 0.5, similarity_boost: 0.75 },
      }),
    }
  );

  if (!response.ok) {
    const details = await response.text();
    throw new Error(`ElevenLabs a répondu ${response.status} : ${details}`);
  }

  return Buffer.from(await response.arrayBuffer());
}

async function main() {
  const supabaseUrl = requireEnv('SUPABASE_URL');
  const serviceRoleKey = requireEnv('SUPABASE_SERVICE_ROLE_KEY');
  const elevenLabsApiKey = requireEnv('ELEVENLABS_API_KEY');
  const voiceId = requireEnv('ELEVENLABS_VOICE_ID');

  const requestedIds = process.argv.slice(2);
  const source = fs.readFileSync(DATA_FILE, 'utf8');
  const entries = parseAudioEntries(source);

  const targets = entries.filter((entry) => {
    if (requestedIds.length > 0) return requestedIds.includes(entry.id);
    return entry.language === 'fr' && entry.status === 'bientot';
  });

  if (targets.length === 0) {
    console.log('Rien à générer.');
    return;
  }

  const skippedNoScript = targets.filter((entry) => !entry.script);
  if (skippedNoScript.length > 0) {
    console.warn(
      `Pistes sans champ "script", ignorées : ${skippedNoScript.map((e) => e.id).join(', ')}`
    );
  }
  const toGenerate = targets.filter((entry) => entry.script);

  const supabase = createClient(supabaseUrl, serviceRoleKey);

  // On patche le texte source en repartant de la fin pour ne pas décaler les
  // index des entrées précédentes pendant qu'on remplace au fil de l'eau.
  let updatedSource = source;
  const patches = [];

  for (const entry of toGenerate) {
    console.log(`Génération de "${entry.id}"...`);
    const audioBuffer = await synthesize(entry.script, voiceId, elevenLabsApiKey);
    const objectPath = `${entry.id}.mp3`;

    const { error: uploadError } = await supabase.storage
      .from(BUCKET)
      .upload(objectPath, audioBuffer, { contentType: 'audio/mpeg', upsert: true });
    if (uploadError) throw new Error(`Upload échoué pour ${entry.id} : ${uploadError.message}`);

    const { data: publicUrlData } = supabase.storage.from(BUCKET).getPublicUrl(objectPath);
    console.log(`  -> ${publicUrlData.publicUrl}`);
    patches.push({ entry, url: publicUrlData.publicUrl });
  }

  patches
    .sort((a, b) => b.entry.start - a.entry.start)
    .forEach(({ entry, url }) => {
      const block = updatedSource.slice(entry.start, entry.end);
      const patchedBlock = block
        .replace(/status:\s*'bientot'/, "status: 'disponible'")
        .replace(/source:\s*null/, `source: '${url}'`);
      updatedSource =
        updatedSource.slice(0, entry.start) + patchedBlock + updatedSource.slice(entry.end);
    });

  fs.writeFileSync(DATA_FILE, updatedSource);
  console.log(`\n${patches.length} piste(s) générée(s) et data/audioContent.ts mis à jour.`);
  console.log('Pense à relire les textes narrés par une personne de l\'équipe avant publication.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
