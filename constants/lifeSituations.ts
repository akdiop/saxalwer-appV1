import type { LifeSituation } from '../context/appcontext';

// Labels partagés entre le filtre de la bibliothèque (screens/library.tsx)
// et le sélecteur d'étape de vie du profil (screens/edit-profile.tsx), pour
// que la même situation s'appelle pareil aux deux endroits.
export const LIFE_SITUATION_OPTIONS: { fr: string; wo: string; value: LifeSituation }[] = [
  { fr: 'Par curiosité', wo: 'Xam-xam', value: 'curious' },
  { fr: 'Mon cycle', wo: 'Sama weer', value: 'cycles' },
  { fr: 'Contraception', wo: 'Contraception', value: 'contraception' },
  { fr: 'Projet bébé', wo: 'Yéeney am doom', value: 'trying' },
  { fr: 'Grossesse', wo: 'Ëmb', value: 'pregnant' },
  { fr: 'Post-partum', wo: 'Ginnaaw wasin', value: 'postpartum' },
  { fr: 'Ménopause', wo: 'Ménopause', value: 'menopause' },
  { fr: 'Santé générale', wo: 'Wér-gu-yaram ci lépp', value: 'general' },
  { fr: 'Je préfère ne pas dire', wo: 'Begguma wax', value: 'prefer-not-say' },
];
