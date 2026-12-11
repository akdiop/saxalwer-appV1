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
    labelWo: 'Xibaar',
    description: 'Frequent and often benign - read/listen to content',
    descriptionFr: 'Sujet fréquent et souvent bénin → lecture / écoute',
    descriptionWo: 'Lu bari te yomb → jàng walla déglu',
    color: '#8B7355',
    backgroundColor: '#F5F1E6',
    borderColor: '#8B7355',
    icon: 'information-outline',
    actionText: 'Learn more',
    actionTextFr: 'En savoir plus',
    actionTextWo: 'Xam ci lu ëpp',
  },
  prevention: {
    label: 'Prevention',
    labelFr: 'Prévention',
    labelWo: 'Aar sa bopp',
    description: 'Not urgent but monitor - practical advice',
    descriptionFr: 'Pas urgent mais à surveiller → conseils pratiques',
    descriptionWo: 'Du urgence, waaye toppatoo ko → ay digal',
    color: '#88937B',
    backgroundColor: '#E8EDD5',
    borderColor: '#88937B',
    icon: 'alert-circle-outline',
    actionText: 'Monitor & take action',
    actionTextFr: 'Surveiller et agir',
    actionTextWo: 'Toppatoo te jëf',
  },
  consultation: {
    label: 'Consult Professional',
    labelFr: 'Consultation conseillée',
    labelWo: 'Seetal doktoor',
    description: 'Medical advice recommended - seek professional',
    descriptionFr: 'Avis médical recommandé → orienter',
    descriptionWo: 'Baax na nga laaj ab professionnel santé',
    color: '#1A8F6F',
    backgroundColor: '#D4EFE8',
    borderColor: '#1A8F6F',
    icon: 'hospital-box-outline',
    actionText: 'Find a professional',
    actionTextFr: 'Trouver une professionnelle',
    actionTextWo: 'Seet ab professionnelle',
  },
  prioritaire: {
    label: 'Urgent Consultation',
    labelFr: 'Consultation rapide',
    labelWo: 'Seetal doktoor bu gaaw',
    description: 'Quick consultation recommended',
    descriptionFr: 'Consultation rapide recommandée',
    descriptionWo: 'Demal ci poste de santé bu gaaw, tey walla ëllëg',
    color: '#A65D40',
    backgroundColor: '#F5E6D3',
    borderColor: '#A65D40',
    icon: 'alert-octagon-outline',
    actionText: 'Contact now',
    actionTextFr: 'Contacter maintenant',
    actionTextWo: 'Woo léegi',
  },
  urgence: {
    label: 'Emergency',
    labelFr: 'Urgence médicale',
    labelWo: 'Urgence : demal léegi',
    description: 'Immediate medical care needed',
    descriptionFr: 'Prise en charge immédiate nécessaire',
    descriptionWo: 'War nga dem léegi ci urgences walla woo 1515',
    color: '#8B1538',
    backgroundColor: '#FFE4E1',
    borderColor: '#8B1538',
    icon: 'alert-circle',
    actionText: 'Call emergency now',
    actionTextFr: 'Appeler urgences maintenant',
    actionTextWo: 'Woo urgences léegi',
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
