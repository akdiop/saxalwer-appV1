/**
 * Urgency Levels - Non-medicalized alerts
 * Based on SaxalWér architecture: user guidance without diagnosis
 */

export type UrgencyLevel = 'information' | 'prevention' | 'consultation' | 'prioritaire' | 'urgence';

// Libellés wolof réécrits (MED-02 : « Urgence bu ndaw » signifiait « petite
// urgence ») : wolof À VALIDER par une locutrice avant production.
export const URGENCY_CONFIG: Record<UrgencyLevel, {
  label: string;
  labelFr: string;
  labelWo: string;
  description: string;
  descriptionFr: string;
  descriptionWo: string;
  color: string;
  backgroundColor: string;
  borderColor: string;
  icon: string;
  actionText: string;
  actionTextFr: string;
  actionTextWo: string;
}> = {
  information: {
    label: 'General Information',
    labelFr: 'Information générale',
    labelWo: 'Xibaar yu daanaka',
    description: 'Frequent and often benign - read/listen to content',
    descriptionFr: 'Sujet fréquent et souvent bénin → lecture / écoute',
    descriptionWo: 'Lu bari te ci lu bari du lu metti : jàng walla déglu xibaar yi',
    color: '#8B7355',
    backgroundColor: '#F5F1E6',
    borderColor: '#8B7355',
    icon: 'information-outline',
    actionText: 'Learn more',
    actionTextFr: 'En savoir plus',
    actionTextWo: 'Gën a xam',
  },
  prevention: {
    label: 'Prevention',
    labelFr: 'Prévention',
    labelWo: 'Moytu',
    description: 'Not urgent but monitor - practical advice',
    descriptionFr: 'Pas urgent mais à surveiller → conseils pratiques',
    descriptionWo: 'Du lu jamp, waaye topp ko : ay digal yu am njariñ',
    color: '#88937B',
    backgroundColor: '#E8EDD5',
    borderColor: '#88937B',
    icon: 'alert-circle-outline',
    actionText: 'Monitor & take action',
    actionTextFr: 'Surveiller et agir',
    actionTextWo: 'Topp ko te jëf',
  },
  consultation: {
    label: 'Consult Professional',
    labelFr: 'Consultation conseillée',
    labelWo: 'Seeti ab liggéeykatu wér-gu-yaram',
    description: 'Medical advice recommended - seek professional',
    descriptionFr: 'Avis médical recommandé → orienter',
    descriptionWo: 'Digal nañu la nga laaj ab liggéeykatu wér-gu-yaram',
    color: '#1A8F6F',
    backgroundColor: '#D4EFE8',
    borderColor: '#1A8F6F',
    icon: 'hospital-box-outline',
    actionText: 'Find a professional',
    actionTextFr: 'Trouver une professionnelle',
    actionTextWo: 'Wut ab liggéeykatu wér-gu-yaram',
  },
  prioritaire: {
    label: 'Urgent Consultation',
    labelFr: 'Consultation rapide',
    labelWo: 'Consultation bu gaaw',
    description: 'Quick consultation recommended',
    descriptionFr: 'Consultation rapide recommandée',
    descriptionWo: 'Digal nañu la nga gaaw a seeti doktoor, tey walla ëllëg',
    color: '#A65D40',
    backgroundColor: '#F5E6D3',
    borderColor: '#A65D40',
    icon: 'alert-octagon-outline',
    actionText: 'Contact now',
    actionTextFr: 'Contacter maintenant',
    actionTextWo: 'Jokkoo léegi',
  },
  urgence: {
    label: 'Emergency',
    labelFr: 'Urgence médicale',
    labelWo: 'Lu jamp (urgence)',
    description: 'Immediate medical care needed',
    descriptionFr: 'Prise en charge immédiate nécessaire',
    descriptionWo: 'Soxla nga faju ci saa si : demal léegi ci urgences walla woo 1515',
    color: '#8B1538',
    backgroundColor: '#FFE4E1',
    borderColor: '#8B1538',
    icon: 'alert-circle',
    actionText: 'Call emergency now',
    actionTextFr: 'Appeler urgences maintenant',
    actionTextWo: 'Woo urgence léegi',
  },
};

export const URGENCY_COLORS = {
  beige: '#F5F1E6',
  softGreen: '#E8EDD5',
  green: '#D4EFE8',
  darkGreen: '#1A8F6F',
  copper: '#A65D40',
  darkRed: '#8B1538',
};
