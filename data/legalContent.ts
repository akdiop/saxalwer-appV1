export interface LegalSection {
  heading: string;
  headingWo?: string;
  body: string;
  bodyWo?: string;
}

export interface LegalDocument {
  slug: 'avertissement-medical' | 'cgu' | 'confidentialite' | 'mentions-legales';
  title: string;
  titleWo?: string;
  updated: string;
  updatedWo?: string;
  /** Version de référence sur le site public. */
  canonicalUrl?: string;
  sections: LegalSection[];
}

// Textes alignés sur les pages légales du site public www.saxalwer.com
// (src/app/conditions-utilisation, /confidentialite, /mentions-legales du
// repo saxalwer-site-vercel). En cas de divergence, la version en ligne
// prévaut. Les précisions propres à l'application mobile sont signalées.
export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    slug: 'avertissement-medical',
    title: 'Avertissement médical',
    titleWo: 'Xibaar bu am solo ci wér-gu-yaram',
    updated: 'Mise à jour : Juin 2026',
    updatedWo: 'Yeesalaat : Suwe 2026',
    canonicalUrl: 'https://www.saxalwer.com/conditions-utilisation',
    sections: [
      {
        heading: 'Absence de consultation médicale',
        headingWo: 'Amul consultation ak doktoor',
        body: "Les contenus disponibles sur SaxalWér ne constituent ni un diagnostic médical, ni une consultation médicale, ni une prescription médicale.\n\nLa plateforme ne remplace pas la consultation d'un médecin, d'une sage-femme ou d'une professionnelle de santé qualifiée. En cas de problème de santé, de symptôme inquiétant ou de situation d'urgence, l'utilisatrice doit consulter une structure de santé ou une professionnelle de santé.",
        bodyWo:
          "Jataay yi nekk ci SaxalWér du diagnostic bu doktoor, du consultation ak doktoor, du wax garab.\n\nApp bi wuutewul consultation ak doktoor, sage-femme walla benn doktoor bu am xam-xam. Su am jafe-jafe ci wér-gu-yaram, xàmmiukaay bu tiit walla jamp, jëfandikukat bi war naa dem ci benn structure wér-gu-yaram walla benn doktoor.",
      },
      {
        heading: 'Nature des services',
        headingWo: 'Lu app bi jëfe',
        body: "SaxalWér propose des contenus pédagogiques relatifs notamment à la santé reproductive, aux menstruations, à la contraception, à la prévention sanitaire et à la santé des femmes à différentes étapes de la vie.\n\nLes informations fournies ont un objectif éducatif, préventif et d'orientation. Les fonctionnalités décrites peuvent évoluer pendant la phase de prototypage et de tests.",
        bodyWo:
          "SaxalWér dafay jox jataay yu jàng, rawatina ci wér-gu-doom, fajar, contraception, wottu wér-gu-yaram ak wér-gu-yaram jigéen ñi ci etap yu wuute ci dund.\n\nXibaar yi ñu jox am nañu jubluwaay bu jàng, bu wottu ak bu jubluji. Fonction yi ñu waxoon mën nañu soppiku ci diggante prototype ak seetlu.",
      },
      {
        heading: 'Contenus en cours de vérification',
        headingWo: 'Jataay yu ñu di seetlu',
        body: "Les contenus éducatifs de l'application sont progressivement relus et validés par des professionnels de santé. Le statut « Vérification en cours » est affiché tant que cette validation n'est pas achevée.",
        bodyWo:
          "Jataay yu jàng yu app bi dañuy jàngat ndank ndank te doktoor yi wóoral leen. Statut « Ci seetlu » day feeñ ba wóoral bi mujjul.",
      },
    ],
  },
  {
    slug: 'cgu',
    title: "Conditions générales d'utilisation",
    titleWo: "Àndandoo yu jëfandikoo",
    updated: 'Mise à jour : Juin 2026',
    updatedWo: 'Yeesalaat : Suwe 2026',
    canonicalUrl: 'https://www.saxalwer.com/conditions-utilisation',
    sections: [
      {
        heading: 'Objet',
        headingWo: 'Njariñ',
        body: "SaxalWér est un service numérique d'information, de sensibilisation et d'orientation concernant la santé des femmes et la santé sexuelle et reproductive.\n\nLa plateforme s'adresse aux utilisatrices à partir de 13 ans et propose notamment :\n• Des contenus éducatifs et des ressources d'information en santé.\n• Des outils numériques d'orientation vers des professionnelles et structures de santé.\n• Des contenus adaptés aux réalités sociales, culturelles et linguistiques locales.\n• Des espaces de participation aux tests utilisatrices et à la recherche, lorsque ces dispositifs sont ouverts.",
        bodyWo:
          "SaxalWér mooy benn service numerig bu xibaar, xamal ak jubluwaay ci wér-gu-yaram jigéen ñi ak wér-gu-doom.\n\nApp bi jëm ci jëfandikukat yi am 13 at walla ëpp te dafay jox :\n• Jataay yu jàng ak xibaar ci wér-gu-yaram.\n• Jumtukaay numerig yu jubluji ci doktoor ak structure yu wér-gu-yaram.\n• Jataay yu jubluji ci xew-xew, aada ak làkk yu réew mi.\n• Bérab yu jëfandikukat yi mën a bokk ci seetlu ak coppite, bu ñu leen ubbi.",
      },
      {
        heading: 'Éditeur de la plateforme',
        headingWo: 'Ku jëfe app bi',
        body: "La plateforme SaxalWér est éditée par le projet SaxalWér, initiative de santé numérique basée à Dakar, Sénégal, portée par Aïdalaye Diop.\n• Dénomination : SaxalWér.\n• Statut juridique : en cours de formalisation.\n• Adresse : Dakar, Sénégal.\n• Email : contact@saxalwer.com.\n• Directrice de publication : Aïdalaye Diop.",
        bodyWo:
          "App bi SaxalWér, projet SaxalWér moo ko jëfe, benn xew-xew wér-gu-yaram numerig bu nekk Dakar, Senegaal, Aïdalaye Diop moo ko taxawal.\n• Tur : SaxalWér.\n• Statut juridique : ci jubluji la.\n• Adres : Dakar, Senegaal.\n• Email : contact@saxalwer.com.\n• Njiitu bind : Aïdalaye Diop.",
      },
      {
        heading: 'Accès à la plateforme',
        headingWo: 'Dugg ci app bi',
        body: "La plateforme est accessible via le site internet SaxalWér et via l'application mobile. L'accès est gratuit, hors coûts éventuels de connexion internet supportés par l'utilisatrice.\n\nSaxalWér peut suspendre ou limiter l'accès au service pour des raisons de maintenance, de mise à jour technique, de sécurité ou d'évolution du service.",
        bodyWo:
          "Mën nga dugg ci app bi ci site internet SaxalWér walla ci application mobile bi. Dugg gi amul njarigal, ludul xaalis internet bi jëfandikukat bi war a fay.\n\nSaxalWér mën na tere walla wàññi dugg gi ci service bi ngir maintenance, yeesalaat teknik, kaaraange walla coppite ci service bi.",
      },
      {
        heading: 'Absence de consultation médicale',
        headingWo: 'Amul consultation ak doktoor',
        body: "Les contenus disponibles sur SaxalWér ne constituent ni un diagnostic médical, ni une consultation médicale, ni une prescription médicale.\n\nLa plateforme ne remplace pas la consultation d'un médecin, d'une sage-femme ou d'une professionnelle de santé qualifiée. En cas de problème de santé, de symptôme inquiétant ou de situation d'urgence, l'utilisatrice doit consulter une structure de santé ou une professionnelle de santé.",
        bodyWo:
          "Jataay yi nekk ci SaxalWér du diagnostic bu doktoor, du consultation ak doktoor, du wax garab.\n\nApp bi wuutewul consultation ak doktoor, sage-femme walla benn doktoor bu am xam-xam. Su am jafe-jafe ci wér-gu-yaram, xàmmiukaay bu tiit walla jamp, jëfandikukat bi war naa dem ci benn structure wér-gu-yaram walla benn doktoor.",
      },
      {
        heading: 'Utilisation responsable',
        headingWo: 'Jëfandikoo bu am ndigël',
        body: "L'utilisatrice s'engage à utiliser la plateforme de manière conforme aux lois en vigueur et dans un esprit de respect, de prudence et de bienveillance. Il est notamment interdit de :\n• Publier ou transmettre des contenus illicites, injurieux, discriminatoires, diffamatoires ou violents.\n• Utiliser la plateforme à des fins frauduleuses, commerciales non autorisées ou contraires à sa finalité de santé éducative.\n• Tenter de compromettre la sécurité, la disponibilité ou l'intégrité du service.\n• Reproduire, copier ou diffuser les contenus sans autorisation préalable.\n• Utiliser SaxalWér pour proposer des diagnostics, traitements, prescriptions ou services médicaux non autorisés.",
        bodyWo:
          "Jëfandikukat bi war naa jëfandikoo app bi ci lu jubluji ak sàrt yi, ci teraal, moytu ak baax. Tere nañu, rawatina :\n• Yónnee walla séddoo jataay yu bon, yu ñaaw, yu wóotéwoo, yu tuñi walla yu am doole.\n• Jëfandikoo app bi ngir njublan, ngir liggéey bu ñu waxul walla lu tegoowul jubluwaay wér-gu-yaram bu jàng.\n• Jéem a metital kaaraange, am walla wóoraat gu service bi.\n• Copi, tas walla séddoo jataay yi te amul ndigël.\n• Jëfandikoo SaxalWér ngir joxe diagnostic, faju, wax garab walla service yu doktoor yu ñu waxul.",
      },
      {
        heading: 'Utilisation par des mineures',
        headingWo: 'Jëfandikoo ci ndaw yi',
        body: "La plateforme peut être utilisée par des adolescentes à partir de 13 ans. Les contenus sont conçus dans une approche pédagogique adaptée à différents groupes d'âge.\n\nLes utilisatrices mineures sont encouragées à consulter un adulte de confiance ou une professionnelle de santé pour toute question médicale. SaxalWér s'engage à appliquer une protection renforcée des données des utilisatrices mineures.",
        bodyWo:
          "Ndaw yi am 13 at mën nañu jëfandikoo app bi. Jataay yi ñu def ci benn jubluwaay bu jàng bu jubluji mboor-mag yu wuute.\n\nJëfandikukat yu ndaw ñu digal leen ñu dem ci benn mag bu ñu wóolu walla benn doktoor ngir laaj yu wér-gu-yaram. SaxalWér dafay teg benn aar bu réy ci xibaar yu jëfandikukat yu ndaw yi.",
      },
      {
        heading: 'Propriété intellectuelle',
        headingWo: 'Alal bu xel',
        body: "L'ensemble des éléments présents sur la plateforme est protégé par le droit de la propriété intellectuelle. Cela inclut notamment le nom SaxalWér, les contenus pédagogiques, les illustrations, les bases de données, le design, les éléments graphiques et le logiciel.\n\nToute reproduction, représentation, modification, publication, adaptation ou diffusion non autorisée est interdite sans autorisation écrite préalable de SaxalWér.",
        bodyWo:
          "Lépp lu nekk ci app bi aar na ko sàrt bu alal bu xel. Ci lii lañu bokk : tur SaxalWér, jataay yu jàng, nataal, base de données, design, jataay graphique ak logiciel bi.\n\nTere nañu copi, wone, soppi, yónnee walla séddoo lu ci ne, su ñu amul ndigël bu bind bu SaxalWér.",
      },
      {
        heading: 'Responsabilité',
        headingWo: 'Ndigël',
        body: "SaxalWér met en œuvre des moyens raisonnables pour assurer la fiabilité des informations, la sécurité du service et la disponibilité de la plateforme.\n\nToutefois, SaxalWér ne peut être tenue responsable d'une mauvaise interprétation des informations, d'un usage inapproprié du service, d'une décision médicale prise sans avis professionnel ou d'une indisponibilité temporaire du service.",
        bodyWo:
          "SaxalWér dafay def lu mën ngir wóoral xibaar yi, kaaraange service bi ak am gu app bi.\n\nWaaye, SaxalWér mënul a nangu ndigël bu jëfandikukat bi doyadi xibaar yi, jëfandikoo service bi bu baaxul, def benn xalaat wér-gu-yaram te doktoor waxul, walla su service bi amul ci diggante bu gàtt.",
      },
      {
        heading: 'Modification des CGU',
        headingWo: 'Soppi Àndandoo yi',
        body: "SaxalWér se réserve le droit de modifier les présentes Conditions Générales d'Utilisation à tout moment. Les modifications importantes seront signalées aux utilisatrices par un moyen approprié.",
        bodyWo:
          "SaxalWér am na sañ-sañ ngir soppi Àndandoo yu jëfandikoo yii bés bu ne. Coppite yu am solo dinañu leen xamal jëfandikukat yi ci benn fexe bu jubluji.",
      },
      {
        heading: 'Droit applicable',
        headingWo: 'Sàrt bu jëm',
        body: "Les présentes conditions sont régies par le droit sénégalais. Tout litige relatif à l'utilisation de la plateforme relève de la compétence des juridictions sénégalaises.",
        bodyWo:
          "Àndandoo yii sàrt bu Senegaal moo leen jëfe. Xëccoo bu ne ci jëfandikoo app bi dañu koy jébbal tribunal yu Senegaal.",
      },
    ],
  },
  {
    slug: 'confidentialite',
    title: 'Politique de confidentialité',
    titleWo: 'Politig ci sutura',
    updated: 'Mise à jour : Mai 2026',
    updatedWo: 'Yeesalaat : Me 2026',
    canonicalUrl: 'https://www.saxalwer.com/confidentialite',
    sections: [
      {
        heading: 'Données collectées',
        headingWo: 'Xibaar yu ñu dajale',
        body: "SaxalWér applique un principe de minimisation : seules les données nécessaires au fonctionnement du service, à la sécurité, à l'amélioration de l'expérience utilisatrice ou à la participation volontaire aux tests peuvent être collectées.\n• Données de contact lorsque vous remplissez un formulaire.\n• Informations volontairement transmises dans les formulaires de test ou de partenariat.\n• Données techniques limitées nécessaires au fonctionnement du service.\n• Préférences linguistiques ou de navigation lorsque cela est utile.",
        bodyWo:
          "SaxalWér dafay wàññi xibaar yi ñu dajale : xibaar yi rekk soxla service bi, kaaraange bi, gën a baax jëfandikukat bi walla bokk ci seetlu bu sa bopp la mën a dajale.\n• Xibaar contact bu nga feesal benn formulaire.\n• Xibaar yu nga jox sa bopp ci formulaire yu seetlu walla partenariat.\n• Xibaar teknik yu néew yu soxla service bi.\n• Tànneef ci làkk walla ci navigation bu ko soxla.",
      },
      {
        heading: "Dans l'application mobile",
        headingWo: 'Ci application mobile bi',
        body: "L'application s'utilise sans création de compte nominatif. Vos données personnelles (profil, cycle, journal, préférences) sont stockées localement sur votre téléphone, dans un espace sécurisé, et ne quittent pas votre appareil sauf pour les fonctions qui le nécessitent (messages communautaires, questions à l'assistant), toujours sous pseudonyme.\n\nL'application peut transmettre des statistiques strictement anonymes (par exemple le niveau agrégé de l'orientation sensible ou un terme proposé pour le glossaire), sans identifiant ni réponse individuelle.",
        bodyWo:
          "App bi mën nga ko jëfandikoo te bindul benn compte ak sa tur. Sa xibaar (profil, weer, journal, tànneef) dañuy nekk ci sa telefon rekk, ci bérab bu aar, te génnuñu ci sa telefon ludul fonction yi ko soxla (bataaxal ci mbokk, laaj ci assistant), ci turu-mbind rekk.\n\nApp bi mën na yónnee statistig yu amul kenn ci topp (misaal : xët bu mboolem jubluwaay bu nëbbu walla benn baat bu ñu artu ngir glossaire), amul kenn ci tontu.",
      },
      {
        heading: 'Finalités',
        headingWo: 'Njariñ yi',
        body: "Les données collectées servent uniquement à répondre aux demandes, gérer les inscriptions volontaires, améliorer le service, documenter les besoins et sécuriser la plateforme.\n\nSaxalWér ne vend pas les données personnelles et ne les utilise pas à des fins publicitaires ciblées.",
        bodyWo:
          "Xibaar yi ñu dajale dañuy jëfe rekk ngir tontu laaj yi, topp bind yu sa bopp, gën a baax service bi, bind soxla yi ak aar app bi.\n\nSaxalWér jaayul xibaar yu sa bopp te jëfandikoowul leen ngir publicité bu jubluji.",
      },
      {
        heading: 'Données de santé',
        headingWo: 'Xibaar ci wér-gu-yaram',
        body: "SaxalWér ne demande pas de diagnostic médical et ne remplace pas une consultation. Les informations relatives à la santé sont traitées avec une prudence renforcée, uniquement lorsqu'elles sont volontairement fournies et nécessaires au service demandé.",
        bodyWo:
          "SaxalWér laajul diagnostic bu doktoor te wuutewul consultation. Xibaar ci wér-gu-yaram dañu leen di jëfe ak moytu bu réy, ci la nga jox sa bopp rekk te soxla service bi la nga laaj.",
      },
      {
        heading: 'Partage des données',
        headingWo: 'Séddoo xibaar yi',
        body: "Les données ne sont partagées qu'avec les prestataires techniques nécessaires au fonctionnement sécurisé du service ou lorsque la loi l'exige. Aucun partage commercial n'est effectué.",
        bodyWo:
          "Xibaar yi dañu leen di séddoo ak ñi jëfe teknik yi soxla ngir service bi dox ci kaaraange, walla bu sàrt bi ko laaj. Amul séddoo ngir njublan.",
      },
      {
        heading: 'Sécurité',
        headingWo: 'Kaaraange',
        body: "SaxalWér met en œuvre des mesures techniques et organisationnelles raisonnables pour protéger les données contre l'accès non autorisé, la perte, l'altération ou la diffusion non souhaitée.",
        bodyWo:
          "SaxalWér dafay def jëf yu teknik ak yu organisation ngir aar xibaar yi ci dugg bu ñu waxul, réer, coppite walla séddoo bu ñu bëggul.",
      },
      {
        heading: 'Vos droits',
        headingWo: 'Sa sañ-sañ',
        body: "Vous pouvez demander l'accès, la rectification ou la suppression de vos données en écrivant à contact@saxalwer.com.\n\nDans l'application, vous pouvez aussi effacer à tout moment l'ensemble de vos données locales depuis l'écran Profil (« Effacer mes données et quitter »).",
        bodyWo:
          "Mën nga laaj dugg, coppite walla fàggu sa xibaar ci bind ci contact@saxalwer.com.\n\nCi app bi, mën nga itam fàggu bés bu ne sa xibaar yu ci sa telefon ci xët Profil (« Fassal sama xibaar te génn »).",
      },
    ],
  },
  {
    slug: 'mentions-legales',
    title: 'Mentions légales',
    titleWo: 'Xibaar ci sàrt yi',
    updated: 'Mise à jour : Mai 2026',
    updatedWo: 'Yeesalaat : Me 2026',
    canonicalUrl: 'https://www.saxalwer.com/mentions-legales',
    sections: [
      {
        heading: 'Éditeur',
        headingWo: 'Ku ko jëfe',
        body: "Le site SaxalWér (www.saxalwer.com) et l'application SaxalWér sont édités par le projet SaxalWér, initiative de santé numérique basée à Dakar, Sénégal.\n• Dénomination : SaxalWér\n• Adresse : Dakar, Sénégal\n• Email : contact@saxalwer.com\n• Directrice de la publication : Aïdalaye Diop, fondatrice et CEO de SaxalWér.",
        bodyWo:
          "Site SaxalWér (www.saxalwer.com) ak application SaxalWér, projet SaxalWér moo leen jëfe, benn xew-xew wér-gu-yaram numerig bu nekk Dakar, Senegaal.\n• Tur : SaxalWér\n• Adres : Dakar, Senegaal\n• Email : contact@saxalwer.com\n• Njiitu bind : Aïdalaye Diop, moo taxawal te CEO bu SaxalWér.",
      },
      {
        heading: 'Hébergement',
        headingWo: 'Bérab bu app bi dëkk',
        body: "Le site est hébergé par Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis. Vercel applique des standards de sécurité conformes aux exigences internationales.\n\nLa base de données et les formulaires sont hébergés via Supabase (Supabase Inc.). Les données personnelles de l'application restent stockées sur l'appareil de l'utilisatrice.",
        bodyWo:
          "Site bi Vercel Inc. moo ko dëkkal, 440 N Barranca Avenue #4133, Covina, CA 91723, Amerik. Vercel dafay sàmm sàrt yu kaaraange yu jubluji ak yu àdduna bi.\n\nBase de données ak formulaire yi Supabase (Supabase Inc.) moo leen dëkkal. Xibaar yu sa bopp yu app bi dañuy des ci telefon bu jëfandikukat bi.",
      },
      {
        heading: 'Propriété intellectuelle',
        headingWo: 'Alal bu xel',
        body: "L'ensemble des contenus présents sur la plateforme SaxalWér (textes, images, logos, vidéos, code source, identité graphique, illustrations, etc.) est protégé par le droit de la propriété intellectuelle.\n\nToute reproduction, représentation, modification, publication ou adaptation totale ou partielle, par quelque procédé que ce soit, est interdite sans autorisation écrite préalable de SaxalWér. Toute utilisation non autorisée pourra faire l'objet de poursuites conformément au droit sénégalais.",
        bodyWo:
          "Lépp lu nekk ci app bi SaxalWér (bataaxal, nataal, logo, video, code source, identité graphique, illustration, jsts.) aar na ko sàrt bu alal bu xel.\n\nTere nañu copi, wone, soppi, yónnee walla soppi lu ci ne, ci lu ci ne fexe, su ñu amul ndigël bu bind bu SaxalWér. Jëfandikoo bu ñu waxul mën na am poursuite ci lu jubluji sàrt bu Senegaal.",
      },
      {
        heading: 'Marque',
        headingWo: 'Marque bi',
        body: "« SaxalWér » est une marque protégée au Sénégal et dans les pays de l'espace OAPI (Organisation Africaine de la Propriété Intellectuelle). Toute utilisation non autorisée de la marque est interdite.",
        bodyWo:
          "« SaxalWér » mooy benn marque bu aar ci Senegaal ak ci réew yu OAPI (Organisation Africaine de la Propriété Intellectuelle). Tere nañu jëfandikoo marque bi te amul ndigël.",
      },
      {
        heading: 'Liens externes',
        headingWo: 'Lëkkalekaay yu biti',
        body: "La plateforme peut contenir des liens vers des ressources externes (OMS, UNFPA, structures de santé sénégalaises). SaxalWér n'exerce aucun contrôle sur le contenu de ces sites et ne peut être tenue responsable de leur disponibilité ou de leur contenu.",
        bodyWo:
          "App bi mën na am lëkkalekaay yu jëm ci xibaar yu biti (OMS, UNFPA, structure yu wér-gu-yaram yu Senegaal). SaxalWér topputul jataay yu site yooyu te mënul a nangu ndigël ci am walla jataay yi ci.",
      },
      {
        heading: 'Responsabilité',
        headingWo: 'Ndigël',
        body: "SaxalWér s'efforce d'assurer l'exactitude et la mise à jour des informations diffusées. Toutefois, le service est fourni « en l'état », sans garantie d'aucune sorte. SaxalWér ne saurait être tenue responsable des conséquences liées à l'utilisation ou à l'impossibilité d'utiliser le service.\n\nLe contenu est à visée éducative et ne constitue en aucun cas un avis médical, juridique ou professionnel.",
        bodyWo:
          "SaxalWér dafay jéem a wóoral xibaar yi te yeesal leen. Waaye, service bi ñu jox nañu ko « ni mu mel », amul garantie bu ci ne. SaxalWér mënul a nangu ndigël ci lu jóge ci jëfandikoo walla mënuwaay jëfandikoo service bi.\n\nJataay bi ngir jàng rekk la te du mukk wax bu doktoor, bu sàrt walla bu xam-xam.",
      },
      {
        heading: 'Droit applicable',
        headingWo: 'Sàrt bu jëm',
        body: "Les présentes mentions sont régies par le droit sénégalais. Tout litige relatif à l'utilisation de la plateforme relève de la compétence exclusive des tribunaux sénégalais.",
        bodyWo:
          "Xibaar yii sàrt bu Senegaal moo leen jëfe. Xëccoo bu ne ci jëfandikoo app bi dañu koy jébbal rekk tribunal yu Senegaal.",
      },
      {
        heading: 'Contact',
        headingWo: 'Jokkoo ak ñu',
        body: 'Pour toute question relative aux mentions légales, écrivez-nous à contact@saxalwer.com.',
        bodyWo: 'Ngir laaj bu ne ci xibaar ci sàrt yi, bind nu ci contact@saxalwer.com.',
      },
    ],
  },
];

export const LEGAL_ROUTES = ['/legal', '/cgu', '/conditions-utilisation', '/confidentialite', '/mentions-legales', '/avertissement-medical'] as const;
