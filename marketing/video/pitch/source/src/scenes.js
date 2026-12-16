// Pitch financement SaxalWér : un scénario, deux langues (fr, en).
// Chaque affirmation s'appuie sur le README de l'application ou sur ses
// écrans réels (public/captures/, données fictives). Aucun chiffre, aucun
// partenariat ni montant n'est inventé : le montant recherché est à ajouter
// par l'équipe (voir ASK.amount).
const FPS = 30;

// Montant de la levée ou de la subvention : laissé vide volontairement.
// Exemple : { fr: '150 000 € sur 18 mois', en: '€150,000 over 18 months' }
const ASK_AMOUNT = null;

const SCENES = [
  {
    type: 'title', dur: 6, character: 'kit/trois_femmes.png',
    tagline: { fr: 'Ton corps, ton rythme, ta paix.', en: 'Your body, your rhythm, your peace.' },
    sub: { fr: 'La santé des femmes, pensée depuis le Sénégal', en: 'Women’s health, built from Senegal' },
    vo: {
      fr: 'SaxalWér. Ton corps, ton rythme, ta paix.',
      en: 'SaxalWér. Your body, your rhythm, your peace.',
    },
  },
  {
    type: 'problem', dur: 13, character: 'kit/reflechissant.png',
    kicker: { fr: 'Le problème', en: 'The problem' },
    lines: {
      fr: ['Au Sénégal, la santé sexuelle et reproductive reste souvent taboue.', 'L’information est rare, très médicale ou importée, et rarement en wolof.', 'Pudeur, coût, distance, peur : autant de freins qui retardent la consultation.'],
      en: ['In Senegal, sexual and reproductive health is still often taboo.', 'Information is scarce, overly clinical or imported, and rarely in Wolof.', 'Modesty, cost, distance, fear: barriers that delay seeing a professional.'],
    },
    vo: {
      fr: 'Au Sénégal, parler de santé sexuelle et reproductive reste souvent tabou. L’information disponible est rare, très médicale ou importée, et rarement en wolof. Pudeur, coût, distance, peur : autant de freins qui retardent la consultation.',
      en: 'In Senegal, sexual and reproductive health is still often taboo. Information is scarce, overly clinical or imported, and rarely in Wolof. Modesty, cost, distance and fear delay care.',
    },
  },
  {
    type: 'solution', dur: 9, character: 'kit/presentatrice.png',
    kicker: { fr: 'Notre réponse', en: 'Our answer' },
    title: { fr: 'Une plateforme d’information, d’orientation et d’autonomie', en: 'A platform for information, guidance and autonomy' },
    chips: { fr: ['S’informer', 'S’orienter', 'Prendre soin de soi'], en: ['Get informed', 'Find care', 'Take care of yourself'] },
    note: { fr: 'En français et en wolof · confidentielle · non diagnostique', en: 'In French and Wolof · confidential · non-diagnostic' },
    vo: {
      fr: 'SaxalWér est une plateforme d’information, d’orientation et d’autonomie, en français et en wolof : pour s’informer, s’orienter et prendre soin de soi.',
      en: 'SaxalWér is a platform for information, guidance and autonomy, in French and Wolof: to get informed, find care, and take care of yourself.',
    },
  },
  {
    type: 'feature', dur: 8, imgs: ['captures/chat.jpg'],
    kicker: { fr: 'Assistante IA', en: 'AI assistant' },
    title: { fr: 'Une assistante qui informe, sans juger', en: 'An assistant that informs, without judgement' },
    points: {
      fr: ['Réponses claires, en français et en wolof', 'Jamais de diagnostic : elle oriente vers une consultation', 'Repère en priorité les urgences et les violences'],
      en: ['Clear answers, in French and Wolof', 'Never a diagnosis: it points to a consultation', 'Flags emergencies and violence first'],
    },
    vo: {
      fr: 'L’assistante répond simplement, en français ou en wolof. Jamais de diagnostic, et les urgences passent en premier.',
      en: 'The assistant answers in plain words, in French or Wolof. It never diagnoses, and flags emergencies first.',
    },
  },
  {
    type: 'feature', dur: 8, imgs: ['captures/article.jpg', 'captures/parcours.jpg'],
    kicker: { fr: 'S’informer', en: 'Get informed' },
    title: { fr: 'Des contenus clairs, à lire ou à écouter', en: 'Clear content, to read or to listen to' },
    points: {
      fr: ['Bibliothèque santé en français et en wolof, avec audio', 'Parcours par étape de vie : premières règles, contraception, grossesse, ménopause', 'Jeux pour apprendre : mythe ou réalité, quiz'],
      en: ['Health library in French and Wolof, with audio', 'Life-stage journeys: first periods, contraception, pregnancy, menopause', 'Learning games: myth or fact, quizzes'],
    },
    vo: {
      fr: 'Des contenus à lire ou à écouter, et des parcours pour chaque étape de vie, des premières règles à la ménopause.',
      en: 'A health library to read or listen to, and journeys for every life stage, from first periods to menopause.',
    },
  },
  {
    type: 'feature', dur: 8, imgs: ['captures/consultation.jpg', 'captures/carte.jpg'],
    kicker: { fr: 'S’orienter', en: 'Find care' },
    title: { fr: 'Du doute à la consultation', en: 'From doubt to consultation' },
    points: {
      fr: ['Comprendre ce qui retient et trouver des pistes concrètes', 'Préparer sa consultation : une fiche à montrer au soignant', 'Carte des structures de santé proches'],
      en: ['Understand what holds you back, with practical next steps', 'Prepare your visit: a summary sheet to show the provider', 'Map of nearby health facilities'],
    },
    vo: {
      fr: 'SaxalWér accompagne du doute jusqu’à la consultation : comprendre ses freins, préparer ses questions, et trouver une structure de santé proche.',
      en: 'SaxalWér walks with women from doubt to consultation: understanding what holds them back, preparing their questions, and finding a nearby facility.',
    },
  },
  {
    type: 'feature', dur: 7, imgs: ['captures/cycle.jpg', 'captures/journal.jpg'],
    kicker: { fr: 'Prendre soin de soi', en: 'Self-care' },
    title: { fr: 'Suivre son corps, à son rythme', en: 'Track your body, at your own pace' },
    points: {
      fr: ['Suivi du cycle, de la grossesse et de la contraception', 'Journal intime et notes vocales', 'Conseils selon les symptômes notés'],
      en: ['Cycle, pregnancy and contraception tracking', 'Private journal and voice notes', 'Tips based on logged symptoms'],
    },
    vo: {
      fr: 'Chacune suit son cycle ou sa grossesse, et tient un journal intime, par écrit ou à voix haute.',
      en: 'Each woman can track her cycle or pregnancy, and keep a private journal, written or spoken.',
    },
  },
  {
    type: 'feature', dur: 8, imgs: ['captures/urgence.jpg', 'captures/bajenu.jpg'],
    kicker: { fr: 'Ne pas rester seule', en: 'Never alone' },
    title: { fr: 'Urgences et relais de proximité', en: 'Emergencies and community relays' },
    points: {
      fr: ['Numéros d’urgence officiels, en un geste', 'Mise en lien avec les Bajenu Gox, marraines de quartier', 'Soutien et écoute'],
      en: ['Official emergency numbers, one tap away', 'Connection with Bajenu Gox, neighbourhood godmothers', 'Support and listening'],
    },
    vo: {
      fr: 'En urgence, les numéros officiels sont à un geste. Et les Bajenu Gox, marraines de quartier, sont proches.',
      en: 'In an emergency, official numbers are one tap away. And SaxalWér connects women with the Bajenu Gox, the neighbourhood godmothers.',
    },
  },
  {
    type: 'feature', dur: 8, imgs: ['captures/simplifie.jpg', 'captures/home_wo.jpg'],
    kicker: { fr: 'Inclusion', en: 'Inclusion' },
    title: { fr: 'Pour toutes, même sans lire', en: 'For every woman, even without reading' },
    points: {
      fr: ['Mode simplifié : grandes tuiles et bouton micro', 'Mode écoute : les textes lus à voix haute', 'Interface entièrement en wolof'],
      en: ['Simplified mode: large tiles and a mic button', 'Listening mode: texts read aloud', 'Full interface in Wolof'],
    },
    vo: {
      fr: 'Mode simplifié, mode écoute, interface en wolof : SaxalWér s’adresse aussi à celles qui lisent peu.',
      en: 'A simplified mode with large tiles, a listening mode, and a full Wolof interface: SaxalWér also serves women who read little.',
    },
  },
  {
    type: 'feature', dur: 8, imgs: ['captures/parametres.jpg'],
    kicker: { fr: 'Confidentialité', en: 'Privacy' },
    title: { fr: 'La confidentialité dès la conception', en: 'Privacy by design' },
    points: {
      fr: ['Sans compte ni e-mail', 'Données de santé chiffrées sur le téléphone', 'Code d’ouverture, mode discret, effacement à tout moment', 'Aucune donnée vendue ni cédée'],
      en: ['No account, no e-mail', 'Health data encrypted on the phone', 'App lock, discreet mode, erase anytime', 'No data ever sold or shared with advertisers'],
    },
    vo: {
      fr: 'Pas de compte, pas d’e-mail : les données de santé restent chiffrées sur le téléphone, et ne sont jamais vendues.',
      en: 'No account, no e-mail: health data stays encrypted on the phone, and is never sold.',
    },
  },
  {
    type: 'points', dur: 10, dark: true,
    kicker: { fr: 'Impact', en: 'Impact' },
    title: { fr: 'Rendre visibles les besoins des femmes', en: 'Making women’s needs visible' },
    points: {
      fr: ['Un laboratoire de données agrégées et anonymes, en préparation', 'Uniquement avec l’accord explicite des utilisatrices, après validation éthique', 'Pour la recherche et des recommandations aux décideurs en santé sexuelle et reproductive'],
      en: ['An aggregated, anonymous data lab, in preparation', 'Only with users’ explicit consent, after ethics approval', 'For research and policy recommendations on sexual and reproductive health'],
    },
    vo: {
      fr: 'Avec leur accord et après validation éthique, des statistiques anonymes aideront la recherche et les décideurs à mieux répondre aux besoins des femmes.',
      en: 'Over time, with users’ explicit consent and after ethics approval, aggregated and anonymous statistics will help researchers and policymakers respond to women’s needs.',
    },
  },
  {
    type: 'points', dur: 8,
    kicker: { fr: 'Où nous en sommes', en: 'Where we are' },
    title: { fr: 'Une application déjà fonctionnelle', en: 'An app that already works' },
    points: {
      fr: ['Version web installable, en test avec les premières utilisatrices', 'Programme de testeuses fondatrices', 'Versions iOS et Android en préparation'],
      en: ['Installable web app, in testing with first users', 'Founding testers programme', 'iOS and Android versions in preparation'],
    },
    vo: {
      fr: 'L’application fonctionne déjà : elle est en test avec ses premières utilisatrices, et les versions iOS et Android sont en préparation.',
      en: 'The app already works: it is being tested by its first users, and the iOS and Android versions are in preparation.',
    },
  },
  {
    type: 'points', dur: 10, dark: true, ask: true,
    kicker: { fr: 'Ce que nous recherchons', en: 'What we are looking for' },
    title: { fr: 'Des partenaires pour passer à l’échelle', en: 'Partners to scale up' },
    points: {
      fr: ['Validation médicale et linguistique des contenus', 'Lancement sur iOS et Android', 'Mise en place éthique et réglementaire du laboratoire de données', 'Diffusion auprès des femmes et des relais communautaires'],
      en: ['Medical and language review of all content', 'Launch on iOS and Android', 'Ethical and regulatory set-up of the data lab', 'Outreach to women and community relays'],
    },
    vo: {
      fr: 'Nous recherchons des partenaires financiers et institutionnels pour valider les contenus, lancer l’application sur mobile, préparer le laboratoire de données et la faire connaître.',
      en: 'We are looking for financial and institutional partners to validate our content, launch on mobile, prepare the data lab, and reach more women.',
    },
  },
  {
    type: 'cta', dur: 8, character: 'kit/presentatrice.png',
    title: { fr: 'Construisons-la ensemble', en: 'Let’s build it together' },
    vo: {
      fr: 'SaxalWér. Construisons-la ensemble, sur www.saxalwer.com.',
      en: 'SaxalWér. Let’s build it together, at www.saxalwer.com.',
    },
  },
];

const LANGS = ['fr', 'en'];
const VIDEOS = LANGS.map((lang) => ({ id: `saxalwer_pitch_financement_${lang}`, lang, width: 1920, height: 1080, scenes: SCENES }));

function timeline(v) {
  let t = 0;
  const scenes = v.scenes.map((s, i) => { const start = t; t += s.dur; return { ...s, index: i, start, end: t, from: Math.round(start * FPS), frames: Math.round(s.dur * FPS) }; });
  return { scenes, total: t, durationInFrames: Math.round(t * FPS) };
}

module.exports = { FPS, VIDEOS, SCENES, timeline, ASK_AMOUNT };
