/**
 * Textes des notifications locales.
 *
 * Une notification s'affiche sur l'écran verrouillé, donc sous les yeux de
 * l'entourage. Par défaut, toute notification qui révèle le cycle, la
 * contraception, la grossesse ou des symptômes reste neutre : elle ne dit
 * pas de quoi il s'agit. Le détail n'apparaît que si l'utilisatrice l'a
 * activé elle-même, et jamais en mode discret.
 */

export type SensitiveNotificationKind =
  | 'periodSoon'
  | 'cycleHint'
  | 'ovulation'
  | 'pillReminder'
  | 'symptomLog'
  | 'pregnancyWeekly';

export const NEUTRAL_NOTIFICATION_BODY = {
  fr: 'Tu as un rappel dans SaxalWér.',
  wo: 'Am nga ab fàttali ci SaxalWér.',
} as const;

/** Le détail n'est montré que sur activation explicite, et jamais en mode discret. */
export const shouldShowNotificationDetails = (showDetails: boolean | undefined, discreteMode: boolean): boolean =>
  showDetails === true && !discreteMode;

const DETAILED: Record<Exclude<SensitiveNotificationKind, 'cycleHint'>, { fr: string; wo: string }> = {
  periodSoon: {
    fr: 'Tes règles sont prévues dans 2 jours. Pense à préparer de quoi te protéger.',
    wo: 'Sa weer dafay ñëw ci ñaari fan. Bul fàtte waajal li ngay jëfandikoo.',
  },
  ovulation: {
    fr: "Aujourd'hui est ton jour de fécondité la plus élevée d'après ton suivi de cycle.",
    wo: 'Tey mooy bés bi nga gën a mën a jur, ci ni sa toppatoo weer di wone.',
  },
  pillReminder: {
    fr: 'Heure de prendre ta pilule.',
    wo: 'Waxtu jël sa pilule jot na.',
  },
  symptomLog: {
    fr: "Prends un instant pour noter tes symptômes aujourd'hui.",
    wo: 'Jël ab diir ngir bind say màndarga tey.',
  },
  pregnancyWeekly: {
    fr: 'Ton suivi de grossesse de la semaine est à jour — jette un œil.',
    wo: 'Sa toppatoo ëmb bu ayubés bii yees na — xoolal ko.',
  },
};

/**
 * Corps d'une notification sensible. `hint` est le texte détaillé propre au
 * jour de cycle, utilisé seulement pour `cycleHint`.
 */
export function sensitiveNotificationBody(
  kind: SensitiveNotificationKind,
  options: { wo: boolean; detailed: boolean; hint?: string | null }
): string {
  const lang = options.wo ? 'wo' : 'fr';
  if (!options.detailed) return NEUTRAL_NOTIFICATION_BODY[lang];
  if (kind === 'cycleHint') return options.hint || NEUTRAL_NOTIFICATION_BODY[lang];
  return DETAILED[kind][lang];
}
