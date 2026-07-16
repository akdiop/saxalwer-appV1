export interface ChecklistItem {
  id: string;
  fr: string;
  wo: string;
}

export interface ChecklistGroup {
  id: string;
  titleFr: string;
  titleWo: string;
  items: ChecklistItem[];
}

export interface ChecklistDef {
  id: 'monthly' | 'maternity-bag' | 'appointments';
  titleFr: string;
  titleWo: string;
  subtitleFr: string;
  subtitleWo: string;
  icon: string;
  groups: ChecklistGroup[];
}

// Contenu inspiré de checklists de grossesse "mois par mois" courantes, mais
// débarrassé des démarches propres au système administratif français (CPAM,
// CAF, carte Vitale...) qui n'ont pas de sens pour une utilisatrice au
// Sénégal ou ailleurs en Afrique de l'Ouest : on garde l'universel (suivi
// médical, préparatifs, valise) et on généralise le reste ("ta couverture
// santé si tu en as une" plutôt qu'un organisme précis).
export const PREGNANCY_CHECKLISTS: ChecklistDef[] = [
  {
    id: 'monthly',
    titleFr: 'Check-liste grossesse, mois par mois',
    titleWo: 'Lëndëm bu gatt, weer ci weer',
    subtitleFr: 'Les repères clés à ne pas oublier, du 1er au 9ème mois.',
    subtitleWo: 'Lu am solo bu war a fàttéwoo, li dale ci 1er ba 9ème weer.',
    icon: 'calendar',
    groups: [
      {
        id: 'mois-1',
        titleFr: '1er mois',
        titleWo: 'Weer bu 1',
        items: [
          { id: 'm1-suivi', fr: 'Choisir un professionnel de santé (médecin, sage-femme, gynécologue) pour ton suivi', wo: 'Tannal kenn ku am xam-xam wér-gu-yaram (doktoor, sage-femme, gynécologue) ngir topp sa gatt' },
          { id: 'm1-vitamines', fr: "Commencer l'acide folique et les vitamines prénatales conseillées", wo: 'Tàmbali acide folique ak vitamines yi ñu digal balaa juddu' },
          { id: 'm1-garde', fr: "Penser à une crèche ou une solution de garde si besoin", wo: 'Xalaat crèche walla kenn ku toppatoo doom bi su ko soxla' },
        ],
      },
      {
        id: 'mois-2',
        titleFr: '2ème mois',
        titleWo: 'Weer bu 2',
        items: [
          { id: 'm2-employeur', fr: 'Informer ton employeur de ta grossesse si tu travailles', wo: 'Wax sa patron sa gatt su fekkee dangay liggéey' },
        ],
      },
      {
        id: 'mois-3',
        titleFr: '3ème mois',
        titleWo: 'Weer bu 3',
        items: [
          { id: 'm3-couverture', fr: 'Vérifier ta couverture santé si tu en as une', wo: 'Xool sa assurance wér-gu-yaram su ko amee' },
          { id: 'm3-echo1', fr: '1ère échographie (11 à 13 semaines)', wo: '1ère échographie (11 ba 13 semaine)' },
        ],
      },
      {
        id: 'mois-4',
        titleFr: '4ème mois',
        titleWo: 'Weer bu 4',
        items: [
          { id: 'm4-conge', fr: 'Préparer ton congé de maternité avec ton employeur', wo: 'Waajal sa congé maternité ak sa patron' },
          { id: 'm4-cours', fr: "Te renseigner sur les cours de préparation à l'accouchement", wo: 'Laaj xibaar ci cours yu waajal wasin bi' },
        ],
      },
      {
        id: 'mois-5',
        titleFr: '5ème mois',
        titleWo: 'Weer bu 5',
        items: [
          { id: 'm5-prenoms', fr: 'Réfléchir aux prénoms', wo: 'Xalaat ci turu doom bi' },
          { id: 'm5-liste', fr: 'Commencer ta liste de naissance', wo: 'Tàmbali sa liste bu juddu bi' },
        ],
      },
      {
        id: 'mois-6',
        titleFr: '6ème mois',
        titleWo: 'Weer bu 6',
        items: [
          { id: 'm6-aides', fr: 'Te renseigner sur les aides disponibles autour de la naissance', wo: 'Laaj xibaar ci ndimbal yi am ci juddu bi' },
          { id: 'm6-reco', fr: "Faire les démarches de reconnaissance de l'enfant si nécessaire", wo: "Def démarches yu reconnaissance doom bi su ko soxla" },
        ],
      },
      {
        id: 'mois-7',
        titleFr: '7ème mois',
        titleWo: 'Weer bu 7',
        items: [
          { id: 'm7-fairepart', fr: 'Penser aux faire-part de naissance si tu veux en envoyer', wo: 'Xalaat ci faire-part bu juddu bi su bëggee yónnee ko' },
        ],
      },
      {
        id: 'mois-8',
        titleFr: '8ème mois',
        titleWo: 'Weer bu 8',
        items: [
          { id: 'm8-valise', fr: 'Préparer ta valise de maternité (voir la checklist dédiée)', wo: 'Waajal sa valise maternité (xool lëndëm bu ko yëngal)' },
          { id: 'm8-conge', fr: 'Finaliser ton congé de maternité', wo: 'Jeexal sa congé maternité' },
        ],
      },
      {
        id: 'mois-9',
        titleFr: '9ème mois',
        titleWo: 'Weer bu 9',
        items: [
          { id: 'm9-arrivee', fr: "Préparer l'arrivée de bébé à la maison", wo: "Waajal ndikk bu doom bi ci kër gi" },
          { id: 'm9-numeros', fr: 'Garder les numéros utiles (sage-femme, maternité, urgence) à portée de main', wo: 'Denc numero yu am solo (sage-femme, maternité, jamp) ci lu jege' },
        ],
      },
    ],
  },
  {
    id: 'maternity-bag',
    titleFr: 'La valise de maternité',
    titleWo: 'Valise maternité bi',
    subtitleFr: "Ce qu'il faut préparer pour toi et pour bébé avant l'accouchement.",
    subtitleWo: 'Lu nga war a waajal ngir yow ak doom bi balaa wasin bi.',
    icon: 'briefcase',
    groups: [
      {
        id: 'documents',
        titleFr: 'Documents',
        titleWo: 'Xaymawukaay yi',
        items: [
          { id: 'doc-carnet', fr: 'Carnet de santé / carnet de grossesse', wo: 'Carnet wér-gu-yaram / carnet gatt' },
          { id: 'doc-identite', fr: "Carte d'identité", wo: 'Carte identité' },
          { id: 'doc-assurance', fr: "Carte d'assurance santé (si tu en as une)", wo: 'Carte assurance wér-gu-yaram (su ko amee)' },
          { id: 'doc-echo', fr: 'Comptes-rendus des échographies', wo: 'Rapport yu échographie yi' },
          { id: 'doc-inscription', fr: "Dossier d'inscription à la maternité", wo: 'Dossier inscription ci maternité bi' },
          { id: 'doc-groupe-sanguin', fr: 'Carte de groupe sanguin si tu en as une', wo: 'Carte groupe sanguin su ko amee' },
        ],
      },
      {
        id: 'vetements',
        titleFr: 'Vêtements pour toi',
        titleWo: 'Yére yu yaw',
        items: [
          { id: 'vet-pyjamas', fr: 'Pyjamas confortables (3 à 4)', wo: 'Pyjama yu neex (3 ba 4)' },
          { id: 'vet-soutiens', fr: "Soutiens-gorge d'allaitement", wo: 'Soutiens-gorge yu allaitement' },
          { id: 'vet-sous-vetements', fr: 'Sous-vêtements et chaussettes', wo: 'Sous-vêtements ak chaussette' },
          { id: 'vet-claquettes', fr: 'Claquettes ou chaussons', wo: 'Claquette walla chausson' },
          { id: 'vet-peignoir', fr: 'Un peignoir ou un paréo', wo: 'Benn peignoir walla paréo' },
          { id: 'vet-sortie', fr: 'Une tenue ample pour la sortie', wo: 'Benn yère bu yaatu ngir génn' },
        ],
      },
      {
        id: 'toilette',
        titleFr: 'Toilette & santé',
        titleWo: 'Set ak wér-gu-yaram',
        items: [
          { id: 'toi-brosse', fr: 'Brosse à dents et dentifrice', wo: 'Brosse dents ak dentifrice' },
          { id: 'toi-savon', fr: 'Savon doux et shampoing', wo: 'Savon bu woyof ak shampoing' },
          { id: 'toi-serviettes', fr: 'Serviettes hygiéniques pour grand flux', wo: 'Serviettes hygiéniques yu am solo ci deret bu bari' },
          { id: 'toi-coussinets', fr: "Coussinets d'allaitement", wo: 'Coussinets allaitement' },
          { id: 'toi-trousse', fr: 'Une petite trousse de toilette', wo: 'Benn trousse toilette bu ndaw' },
        ],
      },
      {
        id: 'bebe',
        titleFr: 'Pour bébé',
        titleWo: 'Ngir doom bi',
        items: [
          { id: 'bebe-bodies', fr: 'Bodies (6 à 7)', wo: 'Bodies (6 ba 7)' },
          { id: 'bebe-pyjamas', fr: 'Pyjamas (6 à 7)', wo: 'Pyjama yu doom (6 ba 7)' },
          { id: 'bebe-bonnets', fr: 'Bonnets et chaussettes', wo: 'Bonnet ak chaussette yu doom' },
          { id: 'bebe-couverture', fr: 'Une couverture légère', wo: 'Benn mbaxana bu woyof' },
          { id: 'bebe-couches', fr: 'Couches et lingettes', wo: 'Couches ak lingettes' },
          { id: 'bebe-sortie', fr: 'Une tenue de sortie pour le retour', wo: 'Benn yère bu génn ngir dellu kër' },
          { id: 'bebe-siege', fr: "Un siège auto pour le retour si tu en as un", wo: 'Benn siège auto ngir dellu su ko amee' },
        ],
      },
      {
        id: 'divers',
        titleFr: 'Divers',
        titleWo: 'Yeneen',
        items: [
          { id: 'div-chargeur', fr: 'Chargeur de téléphone', wo: 'Chargeur téléphone' },
          { id: 'div-snacks', fr: 'Snacks et eau', wo: 'Lekk yu ndaw ak ndox' },
          { id: 'div-lecture', fr: "De quoi t'occuper (livre, magazine)", wo: 'Lu la mën a occuper (téere, magazine)' },
          { id: 'div-sac-linge', fr: 'Un sac pour le linge à laver', wo: 'Benn sac ngir yère yu war a set' },
        ],
      },
    ],
  },
  {
    id: 'appointments',
    titleFr: 'Suivi médical de la grossesse',
    titleWo: 'Wottu doktoor ci gatt gi',
    subtitleFr: "Les rendez-vous clés à prévoir, trimestre par trimestre.",
    subtitleWo: 'Rendez-vous yu am solo, trimestre ci trimestre.',
    icon: 'clipboard',
    groups: [
      {
        id: 't1',
        titleFr: '1er trimestre',
        titleWo: 'Njëkk trimestre',
        items: [
          { id: 't1-confirmation', fr: 'Confirmer la grossesse (test ou prise de sang)', wo: 'Wóoral gatt gi (test walla prise de sang)' },
          { id: 't1-rdv1', fr: 'Premier rendez-vous prénatal', wo: 'Njëkk rendez-vous prénatal' },
          { id: 't1-echo', fr: '1ère échographie (11 à 13 semaines)', wo: '1ère échographie (11 ba 13 semaine)' },
        ],
      },
      {
        id: 't2',
        titleFr: '2ème trimestre',
        titleWo: 'Ñaareelu trimestre',
        items: [
          { id: 't2-suivi', fr: 'Rendez-vous de suivi mensuel', wo: 'Rendez-vous suivi bu weer wu nekk' },
          { id: 't2-echo', fr: '2ème échographie (autour de 22 semaines)', wo: '2ème échographie (ci 22 semaine)' },
          { id: 't2-cours', fr: "Cours de préparation à l'accouchement si tu le souhaites", wo: 'Cours préparation wasin bi su ko bëggee' },
        ],
      },
      {
        id: 't3',
        titleFr: '3ème trimestre',
        titleWo: 'Ñetteelu trimestre',
        items: [
          { id: 't3-suivi', fr: 'Rendez-vous de suivi mensuel', wo: 'Rendez-vous suivi bu weer wu nekk' },
          { id: 't3-echo', fr: '3ème échographie', wo: '3ème échographie' },
          { id: 't3-dernier', fr: "Dernière consultation avant l'accouchement", wo: 'Mujj consultation balaa wasin bi' },
        ],
      },
      {
        id: 'postnatal',
        titleFr: "Après l'accouchement",
        titleWo: 'Ginnaaw wasin bi',
        items: [
          { id: 'post-visite', fr: 'Visite postnatale dans les semaines suivant l’accouchement', wo: 'Visite ginnaaw wasin ci semaine yi ci topp' },
          { id: 'post-nouveau-ne', fr: 'Suivi du nouveau-né (1ère semaine, puis 1 mois)', wo: 'Wottu doom bu bees (1ère semaine, gannaaw 1 weer)' },
        ],
      },
      {
        id: 'bebe-suivi',
        titleFr: 'Suivi de bébé (0 à 18 mois)',
        titleWo: 'Wottu doom bi (0 ba 18 weer)',
        items: [
          { id: 'bebe-1m', fr: 'Consultation à 1 mois', wo: 'Consultation ci 1 weer' },
          { id: 'bebe-2m', fr: 'Consultation à 2 mois (vaccins)', wo: 'Consultation ci 2 weer (vaccins)' },
          { id: 'bebe-4m', fr: 'Consultation à 4 mois (vaccins)', wo: 'Consultation ci 4 weer (vaccins)' },
          { id: 'bebe-9m', fr: 'Consultation à 9 mois', wo: 'Consultation ci 9 weer' },
          { id: 'bebe-12m', fr: 'Consultation à 12 mois', wo: 'Consultation ci 12 weer' },
          { id: 'bebe-18m', fr: 'Consultation à 18 mois', wo: 'Consultation ci 18 weer' },
        ],
      },
    ],
  },
];

export function countChecklistItems(def: ChecklistDef): number {
  return def.groups.reduce((sum, group) => sum + group.items.length, 0);
}
