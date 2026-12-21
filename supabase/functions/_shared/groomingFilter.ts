// Repérage des signaux de manipulation d'une mineure (« grooming ») dans les
// salons 15-17 ans (logique pure, testée par Jest :
// __tests__/security/groomingFilter.test.ts).
//
// Dans ces salons, TOUT message est déjà relu avant publication. Ce filtre ne
// bloque rien de plus : il marque le message 'grooming' pour que la
// modératrice le voie EN PREMIER dans la file, avec un avertissement. Un faux
// positif coûte donc une relecture attentive, pas une censure.
//
// Les MÊMES motifs sont recopiés mot pour mot dans la migration
// 20261221140000_community_minor_protection.sql
// (community_private.grooming_patterns), qui fait foi côté base. Le test
// Jest vérifie que chaque motif ci-dessous y figure à l'identique.
//
// Syntaxe commune JavaScript / PostgreSQL (ARE) : pas de \b ni d'assertions ;
// pas d'apostrophe dans les motifs (un « . » la remplace, ce qui couvre aussi
// l'apostrophe typographique des claviers de téléphone). Comparaison
// insensible à la casse, après la même normalisation que le filtre anti-contact.
//
// Aucun import : ce fichier est aussi chargé par Jest et par tsc. Le texte
// doit être normalisé avant (normalizeForFilter de contactFilter.ts), comme
// le fait community_private.has_grooming_signal côté base.
//
// Motifs en français uniquement. Des motifs en wolof sont à écrire avec une
// personne locutrice et à faire valider (« à valider ») avant d'être ajoutés.

export const GROOMING_PATTERNS: readonly string[] = [
  // Questions sur l'âge, le lieu de vie, l'école.
  String.raw`(tu as|t.as|vous avez) quel [aâ]ge`,
  String.raw`quel [aâ]ge (as-tu|tu as|t.as|avez-vous)`,
  String.raw`(tu habites|t.habites|tu vis|tu restes|tu es) o[uù]([^a-z]|$)`,
  String.raw`(quel|quelle|dans quel|dans quelle) (quartier|[eé]cole|lyc[eé]e|coll[eè]ge)([^a-z]|$)`,
  // Demandes de photos ou de vidéos.
  String.raw`(envoie|envoies|envoyer|montre|montres)(-| )?(moi )?(une |ta |des |tes )?(photo|pic|selfie|vid[eé]o)`,
  String.raw`(photo|pic|selfie)s? de toi`,
  String.raw`(^|[^a-z])(nude|nudes|photo nue|toute nue)([^a-z]|$)`,
  // Secret et isolement.
  String.raw`dis (rien|pas|le pas) (a|à) (personne|tes parents|ta m[eè]re|ton p[eè]re|ta famille)`,
  String.raw`(notre|un) (petit )?secret`,
  String.raw`garde (le|ça|ca) pour toi`,
  String.raw`(^|[^a-z])entre nous([^a-z]|$)`,
  String.raw`(tu es|t.es) (seule|toute seule)`,
  String.raw`(tes parents|ta m[eè]re|ton p[eè]re) (sont|est) (l[aà]|absente?s?|pas l[aà])`,
  // Cadeaux, argent, crédit.
  String.raw`(t.offrir|t.acheter|te payer|je te paie|je te paye|un cadeau)`,
  String.raw`(orange money|wave|free money|transfert|du cr[eé]dit)`,
  // Poursuivre ailleurs.
  String.raw`(parler|discuter|continuer) ailleurs`,
  String.raw`ajoute(-| )?moi`,
  // Flatterie sur la maturité ou le physique.
  String.raw`(tu es|t.es) (tr[eè]s |trop |si )?(mature|belle|jolie|sexy|charmante)`,
  String.raw`pas comme les (autres|filles) de ton [aâ]ge`,
];

const compiled = GROOMING_PATTERNS.map((source) => new RegExp(source, 'i'));

/** Vrai si le texte (déjà normalisé) contient au moins un signal à montrer en priorité. */
export function hasGroomingSignal(normalizedText: string): boolean {
  return compiled.some((pattern) => pattern.test(normalizedText));
}
