// « Suis-je seule ? » : messages pour normaliser des expériences souvent tues.
// Volontairement sans chiffres : aucune statistique n'est affichée tant
// qu'une source validée n'est pas associée à chaque thème. Textes wolof à
// faire relire par une locutrice native.

export interface NotAloneTopic {
  id: string;
  icon: string;
  fr: string;
  wo: string;
  messageFr: string;
  messageWo: string;
  tag: string;
}

export const NOT_ALONE_TOPICS: NotAloneTopic[] = [
  {
    id: 'painful_periods',
    icon: 'water-outline',
    fr: 'Des règles très douloureuses',
    wo: 'Règles yu metti lool',
    messageFr:
      "Beaucoup de femmes vivent des règles douloureuses en silence, en pensant que c'est normal de souffrir. Une douleur qui t'empêche de vivre mérite d'être prise au sérieux.",
    messageWo:
      'Jigéen ñu bare dañuy muñ règles yu metti te duñu ko wax, ndax dañuy xalaat ne loolu moo war. Metit bu la tere dund, war nañu ko jël ci lu am solo.',
    tag: 'Douleur',
  },
  {
    id: 'trying',
    icon: 'sprout-outline',
    fr: 'Avoir du mal à tomber enceinte',
    wo: 'Jafe-jafe ci am doom',
    messageFr:
      'Les difficultés à concevoir touchent de nombreux couples, et la responsabilité n’est pas toujours du côté de la femme. En parler est un premier pas, pas un aveu.',
    messageWo:
      'Jafe-jafe ci am doom dafay dal ñaari-ñaari yu bare, te du jigéen ji rekk mooy sabab. Wax ko, loolu jëmm bu jëkk la.',
    tag: 'Infertilité',
  },
  {
    id: 'miscarriage',
    icon: 'heart-broken-outline',
    fr: 'Avoir perdu une grossesse',
    wo: 'Ñàkk ab gatt',
    messageFr:
      'Une fausse couche est une épreuve fréquente, et rarement de la faute de la mère. Le chagrin qui suit est légitime, même si l’entourage n’en parle pas.',
    messageWo:
      'Ñàkk ab gatt mën na dal jigéen ju nekk, te du soo moo ko sabab. Naqar bi ci topp dafa yell, su mbokk yi waxul ci sax.',
    tag: 'Fausse couche',
  },
  {
    id: 'postpartum',
    icon: 'baby-carriage',
    fr: 'Me sentir triste après l’accouchement',
    wo: 'Naqar ginnaaw wàcc',
    messageFr:
      'Se sentir épuisée, triste ou dépassée après une naissance arrive à beaucoup de mères. Ce n’est pas un manque d’amour pour ton enfant, et cela se soigne.',
    messageWo:
      'Sonn, naqar walla jaaxle ginnaaw wàcc dafay dal yaay yu bare. Du ne bëggoo sa doom, te mën nañu ko faj.',
    tag: 'Santé mentale',
  },
  {
    id: 'intimate',
    icon: 'flower-outline',
    fr: 'Des pertes, démangeaisons ou odeurs',
    wo: 'Pertes, xaw walla xet',
    messageFr:
      'Les infections intimes sont très courantes et n’ont rien à voir avec la propreté ou la moralité. Elles se soignent bien quand on consulte.',
    messageWo:
      'Infections intimes yi dañuy faral di am, te lenn bokku ci set walla jikko. Dañuy wér bu baax su nga demee consulter.',
    tag: 'Hygiène intime',
  },
  {
    id: 'menopause',
    icon: 'weather-sunset',
    fr: 'Les bouffées de chaleur et la ménopause',
    wo: 'Tàngaay ak ménopause',
    messageFr:
      'Toutes les femmes traversent la ménopause, mais peu en parlent. Bouffées de chaleur, sommeil difficile, humeur changeante : des solutions existent.',
    messageWo:
      'Jigéen ñépp dañuy jaar ci ménopause, waaye néew ñoo ciy wax. Tàngaay, nelaw bu metti, xol buy soppiku : am na ay pexe.',
    tag: 'Ménopause',
  },
  {
    id: 'sexuality',
    icon: 'heart-outline',
    fr: 'Des douleurs ou un malaise pendant les rapports',
    wo: 'Metit walla jaaxle ci séy',
    messageFr:
      'La douleur pendant les rapports n’est pas un devoir à supporter. C’est une raison de consulter, et beaucoup de femmes vivent la même chose sans oser le dire.',
    messageWo:
      'Metit ci séy du lu ñu war a muñ. Sabab la ngir dem consulter, te jigéen ñu bare am nañu loolu te ñemewuñu ko wax.',
    tag: 'Sexualité',
  },
];
