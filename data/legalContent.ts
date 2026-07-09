export interface LegalSection {
  heading: string;
  body: string;
}

export interface LegalDocument {
  slug: 'avertissement-medical' | 'cgu' | 'confidentialite' | 'mentions-legales';
  title: string;
  updated: string;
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
    updated: 'Mise à jour : Juin 2026',
    canonicalUrl: 'https://www.saxalwer.com/conditions-utilisation',
    sections: [
      {
        heading: 'Absence de consultation médicale',
        body: "Les contenus disponibles sur SaxalWér ne constituent ni un diagnostic médical, ni une consultation médicale, ni une prescription médicale.\n\nLa plateforme ne remplace pas la consultation d'un médecin, d'une sage-femme ou d'une professionnelle de santé qualifiée. En cas de problème de santé, de symptôme inquiétant ou de situation d'urgence, l'utilisatrice doit consulter une structure de santé ou une professionnelle de santé.",
      },
      {
        heading: 'Nature des services',
        body: "SaxalWér propose des contenus pédagogiques relatifs notamment à la santé reproductive, aux menstruations, à la contraception, à la prévention sanitaire et à la santé des femmes à différentes étapes de la vie.\n\nLes informations fournies ont un objectif éducatif, préventif et d'orientation. Les fonctionnalités décrites peuvent évoluer pendant la phase de prototypage et de tests.",
      },
      {
        heading: 'Contenus en cours de vérification',
        body: "Les contenus éducatifs de l'application sont progressivement relus et validés par des professionnels de santé. Le statut « Vérification en cours » est affiché tant que cette validation n'est pas achevée.",
      },
    ],
  },
  {
    slug: 'cgu',
    title: "Conditions générales d'utilisation",
    updated: 'Mise à jour : Juin 2026',
    canonicalUrl: 'https://www.saxalwer.com/conditions-utilisation',
    sections: [
      {
        heading: 'Objet',
        body: "SaxalWér est un service numérique d'information, de sensibilisation et d'orientation concernant la santé des femmes et la santé sexuelle et reproductive.\n\nLa plateforme s'adresse aux utilisatrices à partir de 13 ans et propose notamment :\n• Des contenus éducatifs et des ressources d'information en santé.\n• Des outils numériques d'orientation vers des professionnelles et structures de santé.\n• Des contenus adaptés aux réalités sociales, culturelles et linguistiques locales.\n• Des espaces de participation aux tests utilisatrices et à la recherche, lorsque ces dispositifs sont ouverts.",
      },
      {
        heading: 'Éditeur de la plateforme',
        body: "La plateforme SaxalWér est éditée par le projet SaxalWér, initiative de santé numérique basée à Dakar, Sénégal, portée par Aïdalaye Diop.\n• Dénomination : SaxalWér.\n• Statut juridique : en cours de formalisation.\n• Adresse : Dakar, Sénégal.\n• Email : contact@saxalwer.com.\n• Directrice de publication : Aïdalaye Diop.",
      },
      {
        heading: 'Accès à la plateforme',
        body: "La plateforme est accessible via le site internet SaxalWér et via l'application mobile. L'accès est gratuit, hors coûts éventuels de connexion internet supportés par l'utilisatrice.\n\nSaxalWér peut suspendre ou limiter l'accès au service pour des raisons de maintenance, de mise à jour technique, de sécurité ou d'évolution du service.",
      },
      {
        heading: 'Absence de consultation médicale',
        body: "Les contenus disponibles sur SaxalWér ne constituent ni un diagnostic médical, ni une consultation médicale, ni une prescription médicale.\n\nLa plateforme ne remplace pas la consultation d'un médecin, d'une sage-femme ou d'une professionnelle de santé qualifiée. En cas de problème de santé, de symptôme inquiétant ou de situation d'urgence, l'utilisatrice doit consulter une structure de santé ou une professionnelle de santé.",
      },
      {
        heading: 'Utilisation responsable',
        body: "L'utilisatrice s'engage à utiliser la plateforme de manière conforme aux lois en vigueur et dans un esprit de respect, de prudence et de bienveillance. Il est notamment interdit de :\n• Publier ou transmettre des contenus illicites, injurieux, discriminatoires, diffamatoires ou violents.\n• Utiliser la plateforme à des fins frauduleuses, commerciales non autorisées ou contraires à sa finalité de santé éducative.\n• Tenter de compromettre la sécurité, la disponibilité ou l'intégrité du service.\n• Reproduire, copier ou diffuser les contenus sans autorisation préalable.\n• Utiliser SaxalWér pour proposer des diagnostics, traitements, prescriptions ou services médicaux non autorisés.",
      },
      {
        heading: 'Utilisation par des mineures',
        body: "La plateforme peut être utilisée par des adolescentes à partir de 13 ans. Les contenus sont conçus dans une approche pédagogique adaptée à différents groupes d'âge.\n\nLes utilisatrices mineures sont encouragées à consulter un adulte de confiance ou une professionnelle de santé pour toute question médicale. SaxalWér s'engage à appliquer une protection renforcée des données des utilisatrices mineures.",
      },
      {
        heading: 'Propriété intellectuelle',
        body: "L'ensemble des éléments présents sur la plateforme est protégé par le droit de la propriété intellectuelle. Cela inclut notamment le nom SaxalWér, les contenus pédagogiques, les illustrations, les bases de données, le design, les éléments graphiques et le logiciel.\n\nToute reproduction, représentation, modification, publication, adaptation ou diffusion non autorisée est interdite sans autorisation écrite préalable de SaxalWér.",
      },
      {
        heading: 'Responsabilité',
        body: "SaxalWér met en œuvre des moyens raisonnables pour assurer la fiabilité des informations, la sécurité du service et la disponibilité de la plateforme.\n\nToutefois, SaxalWér ne peut être tenue responsable d'une mauvaise interprétation des informations, d'un usage inapproprié du service, d'une décision médicale prise sans avis professionnel ou d'une indisponibilité temporaire du service.",
      },
      {
        heading: 'Modification des CGU',
        body: "SaxalWér se réserve le droit de modifier les présentes Conditions Générales d'Utilisation à tout moment. Les modifications importantes seront signalées aux utilisatrices par un moyen approprié.",
      },
      {
        heading: 'Droit applicable',
        body: "Les présentes conditions sont régies par le droit sénégalais. Tout litige relatif à l'utilisation de la plateforme relève de la compétence des juridictions sénégalaises.",
      },
    ],
  },
  {
    slug: 'confidentialite',
    title: 'Politique de confidentialité',
    updated: 'Mise à jour : Mai 2026',
    canonicalUrl: 'https://www.saxalwer.com/confidentialite',
    sections: [
      {
        heading: 'Données collectées',
        body: "SaxalWér applique un principe de minimisation : seules les données nécessaires au fonctionnement du service, à la sécurité, à l'amélioration de l'expérience utilisatrice ou à la participation volontaire aux tests peuvent être collectées.\n• Données de contact lorsque vous remplissez un formulaire.\n• Informations volontairement transmises dans les formulaires de test ou de partenariat.\n• Données techniques limitées nécessaires au fonctionnement du service.\n• Préférences linguistiques ou de navigation lorsque cela est utile.",
      },
      {
        heading: "Dans l'application mobile",
        body: "L'application s'utilise sans création de compte nominatif. Vos données personnelles (profil, cycle, journal, préférences) sont stockées localement sur votre téléphone, dans un espace sécurisé, et ne quittent pas votre appareil sauf pour les fonctions qui le nécessitent (messages communautaires, questions à l'assistant), toujours sous pseudonyme.\n\nL'application peut transmettre des statistiques strictement anonymes (par exemple le niveau agrégé de l'orientation sensible ou un terme proposé pour le glossaire), sans identifiant ni réponse individuelle.",
      },
      {
        heading: 'Finalités',
        body: "Les données collectées servent uniquement à répondre aux demandes, gérer les inscriptions volontaires, améliorer le service, documenter les besoins et sécuriser la plateforme.\n\nSaxalWér ne vend pas les données personnelles et ne les utilise pas à des fins publicitaires ciblées.",
      },
      {
        heading: 'Données de santé',
        body: "SaxalWér ne demande pas de diagnostic médical et ne remplace pas une consultation. Les informations relatives à la santé sont traitées avec une prudence renforcée, uniquement lorsqu'elles sont volontairement fournies et nécessaires au service demandé.",
      },
      {
        heading: 'Partage des données',
        body: "Les données ne sont partagées qu'avec les prestataires techniques nécessaires au fonctionnement sécurisé du service ou lorsque la loi l'exige. Aucun partage commercial n'est effectué.",
      },
      {
        heading: 'Sécurité',
        body: "SaxalWér met en œuvre des mesures techniques et organisationnelles raisonnables pour protéger les données contre l'accès non autorisé, la perte, l'altération ou la diffusion non souhaitée.",
      },
      {
        heading: 'Vos droits',
        body: "Vous pouvez demander l'accès, la rectification ou la suppression de vos données en écrivant à contact@saxalwer.com.\n\nDans l'application, vous pouvez aussi effacer à tout moment l'ensemble de vos données locales depuis l'écran Profil (« Effacer mes données et quitter »).",
      },
    ],
  },
  {
    slug: 'mentions-legales',
    title: 'Mentions légales',
    updated: 'Mise à jour : Mai 2026',
    canonicalUrl: 'https://www.saxalwer.com/mentions-legales',
    sections: [
      {
        heading: 'Éditeur',
        body: "Le site SaxalWér (www.saxalwer.com) et l'application SaxalWér sont édités par le projet SaxalWér, initiative de santé numérique basée à Dakar, Sénégal.\n• Dénomination : SaxalWér\n• Adresse : Dakar, Sénégal\n• Email : contact@saxalwer.com\n• Directrice de la publication : Aïdalaye Diop, fondatrice et CEO de SaxalWér.",
      },
      {
        heading: 'Hébergement',
        body: "Le site est hébergé par Vercel Inc., 440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis. Vercel applique des standards de sécurité conformes aux exigences internationales.\n\nLa base de données et les formulaires sont hébergés via Supabase (Supabase Inc.). Les données personnelles de l'application restent stockées sur l'appareil de l'utilisatrice.",
      },
      {
        heading: 'Propriété intellectuelle',
        body: "L'ensemble des contenus présents sur la plateforme SaxalWér (textes, images, logos, vidéos, code source, identité graphique, illustrations, etc.) est protégé par le droit de la propriété intellectuelle.\n\nToute reproduction, représentation, modification, publication ou adaptation totale ou partielle, par quelque procédé que ce soit, est interdite sans autorisation écrite préalable de SaxalWér. Toute utilisation non autorisée pourra faire l'objet de poursuites conformément au droit sénégalais.",
      },
      {
        heading: 'Marque',
        body: "« SaxalWér » est une marque protégée au Sénégal et dans les pays de l'espace OAPI (Organisation Africaine de la Propriété Intellectuelle). Toute utilisation non autorisée de la marque est interdite.",
      },
      {
        heading: 'Liens externes',
        body: "La plateforme peut contenir des liens vers des ressources externes (OMS, UNFPA, structures de santé sénégalaises). SaxalWér n'exerce aucun contrôle sur le contenu de ces sites et ne peut être tenue responsable de leur disponibilité ou de leur contenu.",
      },
      {
        heading: 'Responsabilité',
        body: "SaxalWér s'efforce d'assurer l'exactitude et la mise à jour des informations diffusées. Toutefois, le service est fourni « en l'état », sans garantie d'aucune sorte. SaxalWér ne saurait être tenue responsable des conséquences liées à l'utilisation ou à l'impossibilité d'utiliser le service.\n\nLe contenu est à visée éducative et ne constitue en aucun cas un avis médical, juridique ou professionnel.",
      },
      {
        heading: 'Droit applicable',
        body: "Les présentes mentions sont régies par le droit sénégalais. Tout litige relatif à l'utilisation de la plateforme relève de la compétence exclusive des tribunaux sénégalais.",
      },
      {
        heading: 'Contact',
        body: 'Pour toute question relative aux mentions légales, écrivez-nous à contact@saxalwer.com.',
      },
    ],
  },
];

export const LEGAL_ROUTES = ['/legal', '/cgu', '/conditions-utilisation', '/confidentialite', '/mentions-legales', '/avertissement-medical'] as const;
