/**
 * Contenu de la fiche de consultation (components/ConsultationPrep.tsx) :
 * questions suggérées selon le thème de l'article, conseils pour en parler
 * à deux, et droits tirés de la loi sénégalaise n° 2005-18 du 5 août 2005
 * relative à la santé de la reproduction (JO n° 6245 du 8 octobre 2005).
 *
 * Wolof : orthographe officielle (décret 2005-992). Textes nouveaux, à faire
 * relire (voir /mnt/project-files/wolof/).
 */

export interface Bilingual {
  fr: string;
  wo: string;
}

export type QuestionTheme =
  | 'contraception'
  | 'cycle'
  | 'grossesse'
  | 'postpartum'
  | 'fertilite'
  | 'ist'
  | 'depistage'
  | 'menopause'
  | 'general';

/** Catégorie d'article (data/articles.ts) → thème de questions. */
export const CATEGORY_THEME: Record<string, QuestionTheme> = {
  Contraception: 'contraception',
  'Cycle & règles': 'cycle',
  'Douleurs gynécologiques': 'cycle',
  Grossesse: 'grossesse',
  'Post-partum': 'postpartum',
  Fertilité: 'fertilite',
  Infertilité: 'fertilite',
  'IST & Prévention': 'ist',
  'Pertes vaginales': 'ist',
  'Vulve & santé intime': 'ist',
  'Sexualité & rapports': 'ist',
  'Col & dépistage': 'depistage',
  'Cancers & SSR': 'depistage',
  'Prévention & dépistage': 'depistage',
  Ménopause: 'menopause',
};

export const QUESTION_BANK: Record<QuestionTheme, Bilingual[]> = {
  contraception: [
    {
      fr: 'Quelle méthode convient le mieux à ma santé et à ma vie ?',
      wo: 'Ban pexe moo gën a dëppoo ak sama wér-gu-yaram ak sama dund ?',
    },
    {
      fr: 'Quels effets secondaires sont possibles, et que faire s’ils arrivent ?',
      wo: 'Ban jafe-jafe la mën a indi, te lan laa war a def su amee ?',
    },
    {
      fr: 'Combien coûte cette méthode ici, et où la renouveler ?',
      wo: 'Ñaata lay jar fii, te fan laa koy yeesalaat ?',
    },
  ],
  cycle: [
    {
      fr: 'Mes règles sont-elles normales (durée, quantité, douleur) ?',
      wo: 'Ndax sama weer baax na (ñaata fan, ñaata deret, metit bi) ?',
    },
    {
      fr: 'Quel examen peut expliquer mes douleurs ou mes saignements ?',
      wo: 'Ban seetu moo mën a leeral sama metit walla sama deret ?',
    },
    {
      fr: 'Que puis-je prendre contre la douleur, et quand dois-je revenir ?',
      wo: 'Lan laa mën a jël ngir metit bi, te kañ laa war a délsi ?',
    },
  ],
  grossesse: [
    {
      fr: 'Quels examens et quelles consultations prénatales dois-je faire, et quand ?',
      wo: 'Ban seetu ak ban ndaje laa war a def ngir topp sama ëmb, te kañ ?',
    },
    {
      fr: 'Quels signes doivent me faire venir tout de suite ?',
      wo: 'Ban màndarga moo war a tax ma ñëw ci saa si ?',
    },
    {
      fr: 'Que dois-je manger, et que dois-je éviter ?',
      wo: 'Lan laa war a lekk, te lan laa war a moytu ?',
    },
  ],
  postpartum: [
    {
      fr: 'Quand et comment reprendre une contraception, même si j’allaite ?',
      wo: 'Kañ ak naka laa mën a delloo contraception, doonte maa ngi nàmpal ?',
    },
    {
      fr: 'Mes saignements et ma cicatrisation sont-ils normaux ?',
      wo: 'Ndax sama deret ak sama gaañu-gaañu yi dañuy wér ni mu ware ?',
    },
    {
      fr: 'Je me sens triste ou épuisée : est-ce normal, et qui peut m’aider ?',
      wo: 'Dama naqarlu walla sonn lool : ndax lu jaadu la, te kan moo ma mën a dimbali ?',
    },
  ],
  fertilite: [
    {
      fr: 'Quels examens pour moi, et lesquels pour mon mari ?',
      wo: 'Ban seetu laa war a def, te ban la sama jëkkër war a def ?',
    },
    {
      fr: 'Combien de temps essayer avant de faire des examens ?',
      wo: 'Ñaata diir laa war a jéem balaa ma def ay seetu ?',
    },
    {
      fr: 'Mon cycle montre-t-il une ovulation ?',
      wo: 'Ndax sama weer dafay wone ne ovulation am na ?',
    },
  ],
  ist: [
    {
      fr: 'Quel dépistage me conseillez-vous, et est-il gratuit ici ?',
      wo: 'Ban dépistage nga ma digle, te ndax fii dafa ñàkk pey ?',
    },
    {
      fr: 'Mon partenaire doit-il aussi être examiné ou traité ?',
      wo: 'Ndax sama nawle war naa seetu walla faju moom itam ?',
    },
    {
      fr: 'Comment éviter que ça revienne ?',
      wo: 'Naka laa mën a def ngir mu bañ a dellusi ?',
    },
  ],
  depistage: [
    {
      fr: 'À quel âge, et tous les combien, dois-je me faire dépister ?',
      wo: 'Ci ban at, te ñaata yoon, laa war a def dépistage ?',
    },
    {
      fr: 'Le dépistage est-il gratuit ou moins cher quelque part ?',
      wo: 'Ndax dépistage bi am na fu mu ñàkk pey walla mu yomb ?',
    },
    {
      fr: 'Quand aurai-je les résultats, et que se passe-t-il ensuite ?',
      wo: 'Kañ laa am njeexital yi, te lan lay topp ?',
    },
  ],
  menopause: [
    {
      fr: 'Mes symptômes sont-ils liés à la ménopause ?',
      wo: 'Ndax samay màndarga ci ménopause lañu jóge ?',
    },
    {
      fr: 'Que faire contre les bouffées de chaleur et les troubles du sommeil ?',
      wo: 'Lan laa mën a def ngir tàngaay bi ak nelaw bu metti ?',
    },
    {
      fr: 'Quels examens faire à mon âge ?',
      wo: 'Ban seetu laa war a def ci sama at ?',
    },
  ],
  general: [
    {
      fr: 'Qu’est-ce qui peut expliquer ce que je ressens ?',
      wo: 'Lan moo mën a leeral li may yëg ?',
    },
    {
      fr: 'Que dois-je faire, et pendant combien de temps ?',
      wo: 'Lan laa war a def, te ñaata diir ?',
    },
    {
      fr: 'Quand dois-je revenir, et quels signes doivent m’inquiéter ?',
      wo: 'Kañ laa war a délsi, te ban màndarga moo war a tax ma tiit ?',
    },
  ],
};

/** Questions ajoutées quand la fiche détecte un désaccord dans le couple. */
export const PARTNER_QUESTIONS: Bilingual[] = [
  {
    fr: 'Puis-je vous parler seule, en toute confidentialité ?',
    wo: 'Ndax mën naa wax ak yaw man rekk, ci sutura ?',
  },
  {
    fr: 'Mon mari peut-il venir à un rendez-vous pour poser ses questions ?',
    wo: 'Ndax sama jëkkër mën na ñëw ci benn ndaje ngir laaj ay laajam ?',
  },
];

export const DIALOGUE_TIPS: Bilingual[] = [
  {
    fr: 'Choisis un moment calme, à deux, loin de la famille et pas pendant une dispute.',
    wo: 'Tànnal ab diir bu dal, yeen ñaar rekk, sore njaboot gi, te bañ ko def ci biir xuloo.',
  },
  {
    fr: 'Parle de la santé de la famille plutôt que de la méthode : l’OMS conseille d’attendre au moins 2 ans après une naissance avant une nouvelle grossesse, pour la santé de la mère et du bébé.',
    wo: 'Waxal ci wér-gu-yaramu njaboot gi, te bañ a tàmbalee ci pexe mi : OMS dafay digle ñu xaar lu mu néew néew ñaari at ginnaaw wasin, balaa beneen ëmb, ngir wér-gu-yaramu yaay ji ak liir bi.',
  },
  {
    fr: 'Écoute d’abord ses peurs (stérilité, effets secondaires, religion). Beaucoup viennent d’idées fausses que la sage-femme peut corriger.',
    wo: 'Dégglul ci njëkk li muy ragal (jur gu dog, jafe-jafe yi, diine). Lu bare ci, ay xalaat yu dëggul lañu, te fajkat bu jigéen bi mën na leen leeral.',
  },
  {
    fr: 'Propose-lui de venir avec toi : la sage-femme peut répondre à ses questions.',
    wo: 'Digal ko mu ànd ak yaw : fajkat bu jigéen bi mën na tontu ay laajam.',
  },
  {
    fr: 'Un imam ou une bajenu gox de confiance peut aussi vous aider à en parler.',
    wo: 'Ab imaam walla ab bajenu gox bu nga wóolu mën na leen dimbali itam ngir ngeen waxtaan ci.',
  },
  {
    fr: 'Si tu as peur de sa réaction, ta sécurité passe d’abord. Tu peux en parler seule avec la sage-femme : la consultation est confidentielle.',
    wo: 'Bu nga ragalee li mu mën a def, sa kaaraange moo jiitu. Mën nga ko wax ak fajkat bu jigéen bi yaw rekk : seetu bi ci sutura lay am.',
  },
];

export const LAW_REFERENCE: Bilingual = {
  fr: 'Loi n° 2005-18 du 5 août 2005 relative à la santé de la reproduction (Sénégal)',
  wo: 'Yoon wi n° 2005-18 bu 5 ut 2005 ci wér-gu-yaramu jur (Senegaal)',
};

export const LAW_SOURCE_URL =
  'https://www.prb.org/app/uploads/2018/05/Loi-n%C2%B0-2005-18-du-5-Aou%CC%82t-2005-Relative-a%CC%80-la-Sante%CC%81-de-la-Reproduction.-Se%CC%81ne%CC%81gal.pdf';

export interface RightItem extends Bilingual {
  article: string;
}

/** Résumés fidèles des articles ; les guillemets reprennent le texte de loi. */
export const REPRODUCTIVE_RIGHTS: RightItem[] = [
  {
    article: 'Art. 9',
    fr: '« Toute personne a le droit de décider librement des questions relatives à la santé de la reproduction la concernant. » « Tout couple ou tout individu » décide du nombre de ses enfants et de l’espacement des naissances.',
    wo: 'Bépp nit am na sañ-sañ dogal ci boppam li aju ci wér-gu-yaramu jur gu ko jëm. Bépp jëkkër ak jabar, walla bépp nit, mën na dogal ñaata doom lay am ak diir bi ci seen diggante.',
  },
  {
    article: 'Art. 1',
    fr: 'Toute personne a le droit d’être informée et d’utiliser la méthode d’espacement des naissances de son choix, si elle n’est pas contraire à la loi.',
    wo: 'Bépp nit am na sañ-sañ xam te jëfandikoo pexe mi mu tànn ngir xaaj diggante jur yi, su dee yoon wi tereewul ko.',
  },
  {
    article: 'Art. 10',
    fr: 'Tu as droit aux soins de santé de la reproduction sans discrimination liée à ton âge ou à ta situation de femme mariée ou non.',
    wo: 'Am nga sañ-sañ am fajug wér-gu-yaramu jur te kenn du la ko tere ndax sa at walla ndax sa séy.',
  },
  {
    article: 'Art. 11',
    fr: 'Confidentialité : aucune information te concernant ne peut être divulguée sans ton autorisation expresse.',
    wo: 'Sutura : kenn mënul a siiwal benn xibaar bu la jëm te nangoo ko.',
  },
  {
    article: 'Art. 13',
    fr: 'Les violences et les sévices sexuels sont punis par la loi.',
    wo: 'Yoon wi dafay mbugal fitna yépp ak notaange ci wàllu séy.',
  },
];

export const LEGAL_DISCLAIMER: Bilingual = {
  fr: 'Repères pour connaître tes droits, pas un avis juridique.',
  wo: 'Ay misaal ngir nga xam say sañ-sañ, du ndigalu yoon.',
};
