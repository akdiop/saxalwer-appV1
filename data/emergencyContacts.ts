// Contacts d'urgence affichés par screens/emergency.tsx.
export type EmergencyContact = { name: string; nameWo: string; number: string; tel: string; descFr: string; descWo: string };

// Numéros vérifiés (octobre 2026) : SAMU, pompiers, police ; gendarmerie
// (123, gratuit, et 800 00 20 20, communiqué de la Gendarmerie) ; Allô 116
// (Centre Ginddi, ministère de la Famille : enfants en danger et écoute des
// victimes de violences, « Wallu Allo 116 »).
// Non repris faute de source officielle concordante : numéro vert police,
// 800 00 50 50, centre antipoison, pharmacies de garde, SAMU social.
export const EMERGENCY_CONTACTS: EmergencyContact[] = [
  {
    name: 'SAMU National',
    nameWo: 'SAMU',
    number: '1515',
    tel: 'tel:1515',
    descFr: 'Urgences médicales, transport médicalisé.',
    descWo: 'Jamp ci wér-gu-yaram, yóbbu ci loppitaan.',
  },
  {
    name: 'Sapeurs-pompiers',
    nameWo: 'Sapëur-pompier',
    number: '18',
    tel: 'tel:18',
    descFr: 'Incendies, accidents, inondations, secours aux victimes.',
    descWo: 'Safara, aksida, ndox mu bari, dimbali ñi gaañu.',
  },
  {
    name: 'Police secours',
    nameWo: 'Police',
    number: '17',
    tel: 'tel:17',
    descFr: 'Agressions, vols, danger immédiat.',
    descWo: 'Song, sàcc, njàqare ci saa si.',
  },
  {
    name: 'Gendarmerie nationale',
    nameWo: 'Gendarmerie',
    number: '123',
    tel: 'tel:123',
    descFr: 'Appel gratuit. Aussi : 800 00 20 20. Zones rurales et périurbaines.',
    descWo: 'Woote bu amul fay. Itam : 800 00 20 20. Ci àll yi ak ci wetu dëkk yu mag yi.',
  },
  {
    name: 'Allô 116 — violences',
    nameWo: 'Allô 116 — fitna',
    number: '116',
    tel: 'tel:116',
    descFr: 'Écoute et orientation des femmes et des jeunes victimes de violences. Aussi pour un enfant en danger. Gratuit.',
    descWo: 'Déglu ak jubbanti jigéen ñi ak ndaw ñi ñu def fitna. Itam ngir xale bu nekk ci njàqare. Amul fay.',
  },
];
