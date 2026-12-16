// Filtre anti-contact des salons de la communauté (logique pure, testée par
// Jest : __tests__/security/contactFilter.test.ts).
//
// Un message qui propose un moyen de contact hors de l'application (numéro,
// réseau social, e-mail, lien) ou une rencontre n'est PAS publié : il passe
// en attente de modération ('pending'), dans tous les salons. But : empêcher
// qu'une adulte (ou une personne malveillante) entre en contact direct avec
// une utilisatrice, en particulier une 15-17 ans.
//
// Les MÊMES motifs sont recopiés mot pour mot dans la migration
// 20261211090000_secure_community_anonymity_and_age.sql
// (community_private.contact_patterns), qui fait foi côté base. Le test Jest
// vérifie que chaque motif ci-dessous y figure à l'identique.
//
// Syntaxe commune JavaScript / PostgreSQL (ARE) : pas de \b (retour arrière
// en PostgreSQL), pas d'assertions ; bornes de mots explicites. Comparaison
// insensible à la casse (drapeau i / opérateur ~*).

export const CONTACT_PATTERNS: readonly string[] = [
  // Réseaux sociaux et messageries.
  String.raw`(^|[^a-z0-9])(whats ?app|watsap|wa\.me|snap ?chat|snap|insta|instagram|telegram|t\.me|tik ?tok|facebook|messenger|fb)([^a-z0-9]|$)`,
  // Adresse e-mail.
  String.raw`[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}`,
  // Identifiant de réseau social (@pseudo).
  String.raw`(^|\s)@[a-z0-9_.]{3,}`,
  // Liens.
  String.raw`(https?://|www\.)`,
  String.raw`[a-z0-9-]+\.(com|net|org|sn|fr|io|me|ly|app|link|co)([^a-z0-9]|$)`,
  // Propositions de rencontre.
  String.raw`(^|[^a-z])(on se voit|on peut se voir|se voir|se rencontrer|rendez-vous|rendez vous|rdv|viens chez|venir chez|passe chez|on se retrouve|retrouve-moi|retrouve moi)([^a-z]|$)`,
  // Demande de coordonnées ou de conversation privée.
  String.raw`(^|[^a-z])(ton|ta|tes|votre|vos) (num[eé]ro|num|tel|t[eé]l[eé]phone|adresse|contact)([^a-z]|$)`,
  String.raw`(^|[^a-z])(en priv[eé]|inbox|dm|mp)([^a-z]|$)`,
];

// Normalisation avant filtrage (identique à
// community_private.normalize_for_filter) : NFKC (pleine chasse, ligatures…),
// suppression des caractères de format invisibles (largeur nulle, marques
// de direction, trait d'union conditionnel), chiffres arabo-indiens -> 0-9.
// Les deux chaînes ci-dessous figurent à l'identique dans la migration.
// Chaîne littérale aux barres obliques doublées (et non String.raw) : le
// texte du motif reste lisible et identique à celui de la migration.
export const INVISIBLE_FORMAT_CHARS =
  '[\\u00AD\\u061C\\u180E\\u200B-\\u200F\\u202A-\\u202E\\u2060-\\u2064\\u2066-\\u206F\\uFEFF]';
export const ARABIC_INDIC_DIGITS = '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹';
export const ASCII_DIGITS = '01234567890123456789';

// Numéros de téléphone : séparateurs retirés (espace . ( ) - / _ , ;), puis
// 9 chiffres consécutifs ou plus. Couvre +221 77 123 45 67, 77/123/45/67,
// 77_123_45_67, 00221771234567, (33) 821 00 00 et les formats
// internationaux ; une date jj/mm/aaaa (8 chiffres) ne déclenche pas.
export const PHONE_SEPARATORS = String.raw`[\s.()/_,;-]`;
export const PHONE_DIGITS = '[0-9]{9,}';

const invisible = new RegExp(INVISIBLE_FORMAT_CHARS, 'g');
const separators = new RegExp(PHONE_SEPARATORS, 'g');
const compiled = CONTACT_PATTERNS.map((source) => new RegExp(source, 'i'));
const phoneDigits = new RegExp(PHONE_DIGITS);

export function normalizeForFilter(text: string): string {
  return Array.from(text.normalize('NFKC').replace(invisible, ''))
    .map((char) => {
      const index = ARABIC_INDIC_DIGITS.indexOf(char);
      return index >= 0 ? ASCII_DIGITS[index] : char;
    })
    .join('');
}

export type ContactFlag = 'phone' | 'pattern';

/** Renvoie la raison de mise en attente, ou null si rien n'est détecté. */
export function detectContact(text: string): ContactFlag | null {
  const normalized = normalizeForFilter(text);
  if (phoneDigits.test(normalized.replace(separators, ''))) {
    return 'phone';
  }
  return compiled.some((pattern) => pattern.test(normalized)) ? 'pattern' : null;
}
