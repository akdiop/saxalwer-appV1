/**
 * Identifiants des participantes testeuses (champ Airtable « Participant ID »).
 *
 * Format : « SW-P-7K3Q », quatre caractères tirés au hasard. Un code aléatoire ne
 * révèle ni l'ordre ni le nombre d'inscriptions, contrairement à l'ancien format
 * séquentiel (« SW-P-0001 », « SW-P-0002 »…), qui est remplacé automatiquement.
 *
 * L'alphabet exclut les caractères ambigus à l'oral ou à l'écrit : 0/O, 1/I/L, U/V.
 * Un code contient toujours au moins une lettre, pour ne jamais ressembler à
 * l'ancien format tout en chiffres.
 *
 * Fichier sans dépendance : utilisé par la fonction Deno airtable-sync et par les
 * tests Jest.
 */

export const PARTICIPANT_ID_ALPHABET = '23456789ABCDEFGHJKMNPQRSTWXYZ';
export const PARTICIPANT_ID_LENGTH = 4;

const PREFIX = 'SW-P-';
const CURRENT = new RegExp(`^SW-P-[${PARTICIPANT_ID_ALPHABET}]{${PARTICIPANT_ID_LENGTH}}$`);
const LEGACY = /^SW-P-\d+$/;

const clean = (v: unknown) => String(v ?? '').trim().toUpperCase();

/** Identifiant au format aléatoire actuel. */
export const isParticipantId = (v: unknown): boolean => {
  const s = clean(v);
  return CURRENT.test(s) && /[A-Z]/.test(s.slice(PREFIX.length));
};

/** Ancien identifiant séquentiel, à remplacer. */
export const isLegacyParticipantId = (v: unknown): boolean => LEGACY.test(clean(v));

type RandomFill = (bytes: Uint8Array) => Uint8Array;
const defaultRandom: RandomFill = (bytes) => crypto.getRandomValues(bytes);

/**
 * Nouvel identifiant aléatoire, absent de `taken` (qu'il complète).
 * Tirage sans biais : les octets au-delà du dernier multiple de la taille de
 * l'alphabet sont rejetés.
 */
export function newParticipantId(taken: Set<string>, random: RandomFill = defaultRandom): string {
  const n = PARTICIPANT_ID_ALPHABET.length;
  const limit = 256 - (256 % n);
  for (let attempt = 0; attempt < 1000; attempt++) {
    let code = '';
    while (code.length < PARTICIPANT_ID_LENGTH) {
      const bytes = random(new Uint8Array(PARTICIPANT_ID_LENGTH * 2));
      for (const b of bytes) {
        if (b < limit && code.length < PARTICIPANT_ID_LENGTH) code += PARTICIPANT_ID_ALPHABET[b % n];
      }
    }
    const id = `${PREFIX}${code}`;
    if (isParticipantId(id) && !taken.has(id)) {
      taken.add(id);
      return id;
    }
  }
  throw new Error('participant_id_exhausted');
}
