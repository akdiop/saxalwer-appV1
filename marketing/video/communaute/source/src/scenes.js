// « Construisons SaxalWér ensemble » : co-construction, avis de la communauté,
// appel à la première cohorte de testeuses, ambassadrices et partenaires.
// Sources des textes : pages « Participer aux tests » et « Partenaires » du
// site (saxalwer-site-vercel), écrans de l'app (À propos, Ton avis, Deviens
// partenaire, Espace de discussion) et README de l'app. Rien n'est inventé :
// aucun chiffre, aucun partenaire nommé, aucune promesse de rémunération.
// `short: true` = scène gardée dans les versions courtes (9:16 et 1:1).
const FPS = 30;

const SCENES = [
  {
    type: 'statement', dark: true, short: true, dur: 6, shortDur: 5,
    lines: ['SaxalWér ne se construit pas pour vous.', 'Elle se construit avec vous.'],
    vo: 'SaxalWér ne se construit pas pour vous. Elle se construit avec vous.',
  },
  {
    type: 'statement', short: true, dur: 9, shortDur: 8, character: 'kit/reflechissant.png',
    kicker: 'Pourquoi',
    lines: ['Silences, tabous, normes sociales, barrières de langue, contraintes d’accès…', 'Une application utile doit partir des réalités vécues par les femmes.'],
    vo: 'Silences, tabous, normes sociales, langues, contraintes d’accès aux soins : une application utile doit partir des réalités vécues par les femmes.',
  },
  {
    type: 'gallery', short: true, dur: 10, shortDur: 8,
    kicker: 'Ce qui existe déjà',
    title: 'Une application déjà fonctionnelle',
    imgs: ['captures/chat.jpg', 'captures/article.jpg', 'captures/consultation.jpg', 'captures/cycle.jpg', 'captures/urgence.jpg', 'captures/home_wo.jpg'],
    caption: 'Assistante en français et en wolof · bibliothèque à lire ou à écouter · préparation de la consultation · suivi du cycle · urgences',
    vo: 'L’application fonctionne déjà : assistante en français et en wolof, bibliothèque à écouter, consultation, suivi du cycle, urgences.',
  },
  {
    type: 'gallery', dur: 9,
    kicker: 'Et bien plus',
    title: 'Orientation, jeux, discrétion',
    imgs: ['captures/orientation.jpg', 'captures/orientation_sensible.jpg', 'captures/jeux.jpg', 'captures/simplifie.jpg', 'captures/parametres.jpg', 'captures/bajenu.jpg'],
    caption: 'Orientation et orientation sensible · jeux pour apprendre · mode simplifié · confidentialité · Bajenu Gox',
    vo: 'Et aussi : une orientation attentive aux tabous, des jeux, un mode simplifié et les Bajenu Gox.',
  },
  {
    type: 'feature', short: true, dur: 9, shortDur: 8, imgs: ['captures/feedback.jpg'],
    kicker: 'Votre voix compte',
    title: 'Votre avis, directement dans l’app',
    points: ['Une suggestion, un problème, une fonctionnalité souhaitée', 'Ce qui vous plaît, ou un témoignage pour inspirer d’autres femmes', 'Chaque retour est pris au sérieux'],
    vo: 'Dans l’app, chacune peut donner son avis : une idée, un problème, un témoignage. Chaque retour est pris au sérieux.',
  },
  {
    type: 'feature', short: true, dur: 10, shortDur: 9, imgs: ['captures/apropos_acteurs.jpg'],
    kicker: 'Avec nos communautés',
    title: 'Conçue avec et pour nos communautés',
    points: ['Bajenu Gox : marraines de quartier, relais communautaires', 'Sages-femmes communautaires : validation médicale et formation', 'Associations de femmes : groupes de parole et retours terrain', 'Jeunes ambassadrices : la voix des adolescentes et des jeunes femmes'],
    vo: 'SaxalWér se construit avec les Bajenu Gox, les sages-femmes communautaires, les associations de femmes, et les jeunes ambassadrices.',
  },
  {
    type: 'feature', dur: 8, imgs: ['captures/communaute.jpg'],
    kicker: 'Entre femmes',
    title: 'Un espace de discussion sécurisé',
    points: ['Des salons thématiques : douleurs, contraception, maternité, ménopause', 'Échanges privés, anonymat possible', 'Signalement des messages inappropriés'],
    vo: 'Un espace de discussion entre femmes, avec des salons thématiques, des échanges privés et l’anonymat possible.',
  },
  {
    type: 'call', dark: true, short: true, dur: 7, shortDur: 6,
    kicker: 'Appel à participation',
    title: 'Nous recherchons notre première cohorte',
    chips: ['Testeuses', 'Ambassadrices', 'Partenaires'],
    vo: 'Aujourd’hui, nous recherchons notre première cohorte : des testeuses, des ambassadrices et des partenaires.',
  },
  {
    type: 'feature', short: true, dur: 11, shortDur: 10, imgs: ['captures/site_participer_mob.jpg'],
    kicker: 'Testeuses',
    title: 'Toutes les femmes du Sénégal',
    points: ['Femmes et filles de 18 ans et plus ; adolescentes avec l’accord d’une tutrice', 'Toutes les régions : Dakar, Thiès, Saint-Louis, Tambacounda, Ziguinchor…', 'Français, wolof, pulaar, sérère', 'Tous les niveaux de numérique, tous les statuts'],
    vo: 'Testeuses : toutes les femmes du Sénégal, de toutes les régions, qu’elles parlent français, wolof, pulaar ou sérère, quel que soit leur niveau en numérique.',
  },
  {
    type: 'points', dur: 11,
    kicker: 'Ce que ça implique',
    title: 'Un peu de temps, aucun engagement',
    points: ['30 à 60 minutes pour tester un prototype, en ligne ou en personne', 'Un groupe de discussion d’environ 90 minutes', 'Une participation volontaire, retrait possible à tout moment', 'Des échanges anonymisés, protégés par la loi sénégalaise 2008-12', 'Non rémunéré à ce stade ; transport pris en charge si besoin pour les rencontres'],
    vo: 'Trente à soixante minutes pour tester un prototype, ou un groupe de discussion d’environ une heure et demie. Volontaire, anonymisé, et vous pouvez arrêter à tout moment.',
  },
  {
    type: 'feature', short: true, dur: 10, shortDur: 9, imgs: ['captures/apropos_acteurs.jpg'],
    kicker: 'Ambassadrices',
    title: 'Portez la voix des jeunes femmes',
    points: ['Faire remonter les besoins et les questions des adolescentes', 'Faire connaître SaxalWér dans votre école, votre quartier, votre association', 'Inscription dans l’app : « Deviens partenaire », profil Jeunes ambassadrices'],
    vo: 'Ambassadrices : portez la voix des adolescentes et des jeunes femmes, et faites connaître SaxalWér autour de vous.',
  },
  {
    type: 'points', short: true, dur: 13, shortDur: 11, dark: true, columns: true,
    kicker: 'Partenaires',
    title: 'Construire ensemble',
    points: ['Professionnel(le)s et structures de santé', 'Organisations communautaires', 'Associations de droits des femmes', 'Universités et chercheur·euses', 'Développeur·euses et spécialistes tech', 'Traducteur·rices et linguistes', 'Institutions publiques', 'Fondations et coopération', 'Médias et autres expertises'],
    vo: 'Partenaires : structures de santé, organisations communautaires, associations, universités, spécialistes tech, linguistes, institutions, fondations et médias. Construisons ensemble.',
  },
  {
    type: 'points', dur: 9,
    kicker: 'Professionnel(le)s de santé',
    title: 'Rejoignez l’annuaire SaxalWér',
    points: ['Apparaître dans l’annuaire des professionnel(le)s', 'Contribuer à la validation des contenus éducatifs', 'Orienter vos patientes vers une information fiable'],
    vo: 'Professionnelles et professionnels de santé : rejoignez l’annuaire, et aidez-nous à valider les contenus.',
  },
  {
    type: 'points', dark: true, dur: 13,
    kicker: 'Le potentiel',
    title: 'Ce que nous construisons ensemble',
    points: ['Une plateforme pensée depuis et pour le Sénégal', 'Le wolof aujourd’hui, le pulaar et le sérère avec nos partenaires linguistes', 'Un laboratoire de données anonymes, avec accord et validation éthique, pour la recherche et les politiques de santé (en préparation)', 'Une innovation africaine, à fort potentiel en Afrique de l’Ouest', 'Les versions iOS et Android, en préparation'],
    vo: 'Ensemble, nous construisons une plateforme pensée depuis le Sénégal, dans les langues locales, utile à la recherche et aux politiques de santé, avec un potentiel pour toute l’Afrique de l’Ouest.',
  },
  {
    type: 'cta', short: true, dur: 10, shortDur: 9, character: 'kit/trois_femmes.png',
    title: 'Rejoignez la première cohorte',
    chips: ['Testeuse', 'Ambassadrice', 'Partenaire'],
    vo: 'Testeuse, ambassadrice ou partenaire : rejoignez la première cohorte sur www.saxalwer.com.',
  },
];

const FORMATS = [
  { id: 'saxalwer_communaute_16x9', width: 1920, height: 1080, short: false },
  { id: 'saxalwer_communaute_9x16', width: 1080, height: 1920, short: true },
  { id: 'saxalwer_communaute_1x1', width: 1080, height: 1080, short: true },
];

const VIDEOS = FORMATS.map((f) => ({
  ...f,
  scenes: SCENES.filter((s) => !f.short || s.short).map((s) => ({ ...s, dur: f.short && s.shortDur ? s.shortDur : s.dur })),
}));

function timeline(v) {
  let t = 0;
  const scenes = v.scenes.map((s, i) => { const start = t; t += s.dur; return { ...s, index: i, start, end: t, from: Math.round(start * FPS), frames: Math.round(s.dur * FPS) }; });
  return { scenes, total: t, durationInFrames: Math.round(t * FPS) };
}

module.exports = { FPS, VIDEOS, SCENES, timeline };
