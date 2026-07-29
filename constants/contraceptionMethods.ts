export type ContraceptionMethod = {
  id: string;
  fr: string;
  wo: string;
};

// Partagé entre edit-profile.tsx et tracker.tsx : aucune méthode n'est
// sélectionnée par défaut nulle part où cette liste est utilisée — la
// pilule n'est qu'une option parmi d'autres, jamais présélectionnée.
export const CONTRACEPTION_METHODS: ContraceptionMethod[] = [
  { id: 'pilule', fr: 'Pilule', wo: 'Pilule' },
  { id: 'implant', fr: 'Implant', wo: 'Implant' },
  { id: 'diu-cuivre', fr: 'DIU cuivre (stérilet)', wo: 'DIU cuivre (stérilet)' },
  { id: 'diu-hormonal', fr: 'DIU hormonal', wo: 'DIU hormonal' },
  { id: 'injection', fr: 'Injection', wo: 'Injection' },
  { id: 'preservatif', fr: 'Préservatif', wo: 'Préservatif' },
  { id: 'naturelle', fr: 'Méthode naturelle', wo: 'Méthode naturelle' },
  { id: 'autre', fr: 'Autre', wo: 'Yeneen' },
];
