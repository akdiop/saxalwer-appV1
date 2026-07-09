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

// Contenu aligné sur le site public www.saxalwer.com : chaque document
// renvoie vers sa version de référence en ligne, qui prévaut en cas de
// divergence.
export const LEGAL_DOCUMENTS: LegalDocument[] = [
  {
    slug: 'avertissement-medical',
    title: 'Avertissement médical',
    updated: 'Mise à jour : Juillet 2026',
    canonicalUrl: 'https://www.saxalwer.com',
    sections: [
      {
        heading: 'Avertissement important',
        body: "SaxalWér est une application d'information et d'orientation en santé sexuelle et reproductive. Elle ne fournit ni diagnostic, ni prescription, ni avis médical personnalisé, et ne remplace en aucun cas une consultation avec un professionnel de santé qualifié.",
      },
      {
        heading: 'Contenus en cours de vérification',
        body: "Les contenus éducatifs de l'application sont progressivement relus et validés par des professionnels de santé. Le statut « Vérification en cours » est affiché tant que cette validation n'est pas achevée.",
      },
      {
        heading: 'Quand consulter',
        body: "En cas de symptôme grave, inhabituel ou persistant — saignements abondants, douleur intense, fièvre élevée, malaise — consultez rapidement un professionnel de santé ou un service d'urgence. L'application propose un annuaire de centres de santé pour vous orienter.",
      },
    ],
  },
  {
    slug: 'cgu',
    title: "Conditions d'utilisation",
    updated: 'Mise à jour : Juillet 2026',
    canonicalUrl: 'https://www.saxalwer.com',
    sections: [
      {
        heading: 'Objet',
        body: "SaxalWér est une application éducative dédiée à la santé sexuelle et reproductive des femmes au Sénégal et en Afrique de l'Ouest. En l'utilisant, vous acceptez les présentes conditions ainsi que la politique de confidentialité. La version de référence de ces conditions est publiée sur www.saxalwer.com et prévaut en cas de divergence.",
      },
      {
        heading: 'Accès sans compte',
        body: "L'application est utilisable sans création de compte : aucune inscription, aucun mot de passe, aucun numéro de téléphone n'est exigé. Une identité technique anonyme est créée pour faire fonctionner certains services (communauté, assistant), sans données nominatives.",
      },
      {
        heading: 'Usage attendu',
        body: "L'application est destinée à un usage personnel et informatif. Vous vous engagez à ne pas l'utiliser à des fins illicites, à ne pas publier dans l'espace communautaire de contenus haineux, dangereux ou d'informations médicales trompeuses, et à respecter les autres utilisatrices.",
      },
      {
        heading: 'Limitation de responsabilité',
        body: "Les informations fournies le sont à titre éducatif. SaxalWér ne saurait être tenue responsable des décisions prises sur la seule base des contenus de l'application. Les décisions de santé doivent toujours être prises avec un professionnel qualifié.",
      },
      {
        heading: 'Propriété intellectuelle',
        body: "Les contenus, textes, illustrations et la marque SaxalWér sont protégés. Toute reproduction à des fins commerciales sans autorisation est interdite. Le partage à des fins éducatives et non commerciales, avec mention de la source, est encouragé.",
      },
      {
        heading: 'Évolution des conditions',
        body: "Ces conditions peuvent évoluer avec l'application. La date de mise à jour figure en haut de cette page ; les changements notables sont signalés dans l'application.",
      },
    ],
  },
  {
    slug: 'confidentialite',
    title: 'Politique de confidentialité',
    updated: 'Mise à jour : Juillet 2026',
    canonicalUrl: 'https://www.saxalwer.com',
    sections: [
      {
        heading: 'Notre principe : la sutura',
        body: "SaxalWér est conçue autour de la confidentialité (sutura) : pas de compte nominatif, pas de collecte d'identité, et un mode discret pour consulter l'application en toute tranquillité.",
      },
      {
        heading: 'Où sont vos données',
        body: "Vos données personnelles (profil, cycle, journal, préférences) sont stockées localement sur votre téléphone, dans un espace sécurisé. Elles ne quittent pas votre appareil, sauf pour les fonctions qui le nécessitent (messages communautaires, questions à l'assistant), toujours sous pseudonyme.",
      },
      {
        heading: 'Statistiques anonymisées',
        body: "Pour améliorer les contenus et l'accompagnement, l'application peut transmettre des statistiques strictement anonymes (par exemple le niveau agrégé de l'orientation sensible ou un terme proposé pour le glossaire). Ces statistiques ne contiennent ni identifiant, ni réponse individuelle, ni donnée permettant de vous reconnaître.",
      },
      {
        heading: 'Aucune vente de données',
        body: "Vos données ne sont jamais vendues ni partagées avec des tiers à des fins commerciales ou publicitaires.",
      },
      {
        heading: 'Vos droits et le contrôle',
        body: "Vous pouvez à tout moment effacer l'ensemble de vos données locales depuis l'écran Profil (« Effacer mes données et quitter »). Pour toute question relative à vos données, écrivez à contact@saxalwer.com.",
      },
    ],
  },
  {
    slug: 'mentions-legales',
    title: 'Mentions légales',
    updated: 'Mise à jour : Juillet 2026',
    canonicalUrl: 'https://www.saxalwer.com',
    sections: [
      {
        heading: 'Éditeur',
        body: "SaxalWér — application mobile et site web d'information en santé sexuelle et reproductive. Site officiel : www.saxalwer.com.",
      },
      {
        heading: 'Hébergement',
        body: "Le site web et l'application web sont hébergés par Vercel Inc. (États-Unis). Les services de données (fonctions et statistiques anonymisées) sont opérés via Supabase. Les données personnelles de l'application restent stockées sur l'appareil de l'utilisatrice.",
      },
      {
        heading: 'Contact',
        body: 'Pour toute question, demande de partenariat ou signalement : contact@saxalwer.com — ou le formulaire de contact sur www.saxalwer.com.',
      },
      {
        heading: 'Crédits',
        body: "Contenus éducatifs élaborés par l'équipe SaxalWér avec l'appui de professionnels de santé (validation en cours). Version de référence des documents légaux : www.saxalwer.com.",
      },
    ],
  },
];

export const LEGAL_ROUTES = ['/legal', '/cgu', '/conditions-utilisation', '/confidentialite', '/mentions-legales', '/avertissement-medical'] as const;
