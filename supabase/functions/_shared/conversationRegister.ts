/**
 * Registres conversationnels de l'assistante (santé intime).
 *
 * La pudeur est une PRÉFÉRENCE DE CONVERSATION, choisie par l'utilisatrice
 * et modifiable à tout moment — jamais une caractéristique déduite de son
 * âge, de sa religion, de sa langue, de son origine ou de sa situation.
 * Une même personne peut parler indirectement de sexualité et vouloir les
 * termes exacts pour comprendre une maladie : l'assistante suit aussi une
 * préférence exprimée ponctuellement dans la conversation.
 *
 * Ce module est pur (aucune API Deno) : il est importé par la fonction
 * chat-assistant ET testé par Jest côté app.
 *
 * Aucun remplacement automatique de texte : le lexique guide la façon dont
 * le modèle formule SA réponse ; les articles récupérés (RAG) lui sont
 * transmis intacts.
 */

export type ConversationRegister = 'direct' | 'doux' | 'pudique';
export type AssistantLanguage = 'fr' | 'wo' | 'en';

export const DEFAULT_REGISTER: ConversationRegister = 'doux';

export const normalizeRegister = (value: unknown): ConversationRegister =>
  value === 'direct' || value === 'doux' || value === 'pudique' ? value : DEFAULT_REGISTER;

export const normalizeLanguage = (value: unknown): AssistantLanguage =>
  value === 'wo' || value === 'en' ? value : 'fr';

/**
 * Statut d'une formulation wolof :
 * - 'courant' : usage répandu, à confirmer par une locutrice avant diffusion large ;
 * - 'a-valider' : proposition, NE PAS présenter comme un terme établi ;
 * - 'a-collecter' : aucune proposition, à recueillir auprès de locutrices.
 */
export type WolofStatus = 'courant' | 'a-valider' | 'a-collecter';

export type LexiconEntry = {
  id: string;
  /** Terme médical de référence, toujours conservé. */
  medical: { fr: string; en: string };
  doux: { fr: string[]; en: string[] };
  pudique: { fr: string[]; en: string[] };
  wo: { forms: string[]; status: WolofStatus; note: string };
  /** Limites d'usage des formulations alternatives. */
  limits: string;
  /** Notions à ne jamais confondre avec celle-ci. */
  neverConfuseWith: string[];
};

export const INTIMATE_LEXICON: LexiconEntry[] = [
  {
    id: 'vulve',
    medical: { fr: 'vulve', en: 'vulva' },
    doux: { fr: ['zone intime externe'], en: ['external intimate area'] },
    pudique: { fr: ['partie extérieure de ton intimité'], en: ['the outer part of your intimate area'] },
    wo: { forms: [], status: 'a-collecter', note: 'Aucune proposition : à recueillir auprès de locutrices et de sages-femmes.' },
    limits: 'Désigne uniquement l’extérieur. Pour des démangeaisons, boutons ou plaies, préciser « à l’extérieur ».',
    neverConfuseWith: ['vagin'],
  },
  {
    id: 'vagin',
    medical: { fr: 'vagin', en: 'vagina' },
    doux: { fr: ['canal vaginal'], en: ['vaginal canal'] },
    pudique: { fr: ['partie intérieure de ton intimité'], en: ['the inner part of your intimate area'] },
    wo: { forms: [], status: 'a-collecter', note: 'Aucune proposition : à recueillir.' },
    limits: 'Désigne l’intérieur. Pertes, douleurs pendant les relations, saignements : préciser « à l’intérieur ».',
    neverConfuseWith: ['vulve', 'uterus'],
  },
  {
    id: 'menstruations',
    medical: { fr: 'menstruations (règles)', en: 'menstruation (period)' },
    doux: { fr: ['ta période', 'tes règles'], en: ['your period'] },
    pudique: { fr: ['tes jours du mois'], en: ['your days of the month'] },
    wo: { forms: ['weer'], status: 'a-valider', note: '« weer » (mois) sert déjà dans l’app pour « cycle » : vérifier s’il désigne aussi les règles, sans ambiguïté.' },
    limits: 'Seulement les jours de saignement. Pour la durée, l’abondance ou un retard, rester précise (nombre de jours, protections).',
    neverConfuseWith: ['cycle'],
  },
  {
    id: 'sang-menstruel',
    medical: { fr: 'sang menstruel', en: 'menstrual blood' },
    doux: { fr: ['saignements des règles'], en: ['period bleeding'] },
    pudique: { fr: ['le sang pendant tes jours'], en: ['the blood during your days'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Toujours pouvoir préciser la quantité (protections par heure), la couleur et les caillots. Ne pas confondre avec un saignement hors des règles.',
    neverConfuseWith: ['pertes'],
  },
  {
    id: 'cycle',
    medical: { fr: 'cycle menstruel', en: 'menstrual cycle' },
    doux: { fr: ['ton cycle, du premier jour des règles au suivant'], en: ['your cycle, from the first day of one period to the next'] },
    pudique: { fr: ['ton rythme du mois'], en: ['your monthly rhythm'] },
    wo: { forms: ['weer'], status: 'a-valider', note: 'Même mot proposé que pour les règles : à départager par une locutrice.' },
    limits: 'Le cycle entier (environ un mois), pas seulement les règles.',
    neverConfuseWith: ['menstruations'],
  },
  {
    id: 'pertes',
    medical: { fr: 'pertes vaginales (leucorrhées)', en: 'vaginal discharge' },
    doux: { fr: ['sécrétions vaginales'], en: ['vaginal secretions'] },
    pudique: { fr: ['pertes intimes'], en: ['intimate discharge'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Toujours pouvoir demander couleur, odeur, quantité. Ne pas confondre avec un saignement.',
    neverConfuseWith: ['menstruations'],
  },
  {
    id: 'uterus',
    medical: { fr: 'utérus', en: 'uterus' },
    doux: { fr: ['matrice'], en: ['womb'] },
    pudique: { fr: ['l’endroit où se développe un bébé pendant la grossesse'], en: ['where a baby develops during pregnancy'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Ne jamais dire seulement « le ventre » : ambigu avec l’estomac et les intestins.',
    neverConfuseWith: ['vagin'],
  },
  {
    id: 'seins',
    medical: { fr: 'seins (glandes mammaires)', en: 'breasts' },
    doux: { fr: ['poitrine'], en: ['chest'] },
    pudique: { fr: ['ta poitrine'], en: ['your chest'] },
    wo: { forms: ['ween'], status: 'courant', note: 'Usage répandu, à confirmer par une locutrice.' },
    limits: 'Boule, écoulement, peau qui change : rester précise sur le côté et l’endroit.',
    neverConfuseWith: [],
  },
  {
    id: 'mamelons',
    medical: { fr: 'mamelons', en: 'nipples' },
    doux: { fr: ['bout des seins'], en: ['tips of the breasts'] },
    pudique: { fr: ['partie sensible de la poitrine'], en: ['the sensitive part of the chest'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Écoulement, croûte, mamelon qui se rétracte : rester précise (quel côté, depuis quand).',
    neverConfuseWith: [],
  },
  {
    id: 'douleurs-pelviennes',
    medical: { fr: 'douleurs pelviennes', en: 'pelvic pain' },
    doux: { fr: ['douleurs dans le bas-ventre'], en: ['lower belly pain'] },
    pudique: { fr: ['gêne dans le bas du ventre'], en: ['discomfort low in the belly'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Toujours pouvoir situer (côté, intensité, lien avec les règles ou les relations). Douleur brutale d’un côté : alerte.',
    neverConfuseWith: [],
  },
  {
    id: 'demangeaisons',
    medical: { fr: 'démangeaisons vulvaires', en: 'itching' },
    doux: { fr: ['démangeaisons intimes'], en: ['intimate itching'] },
    pudique: { fr: ['ça te gratte à l’extérieur'], en: ['it itches on the outside'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Une démangeaison n’est pas forcément une infection : demander pertes, brûlures, savons utilisés. Préciser extérieur (vulve) ou intérieur (vagin).',
    neverConfuseWith: ['infection', 'irritation'],
  },
  {
    id: 'irritation',
    medical: { fr: 'irritation (inflammation sans infection)', en: 'irritation' },
    doux: { fr: ['une peau irritée, par un savon ou des frottements'], en: ['irritated skin, from soap or rubbing'] },
    pudique: { fr: ['une gêne de la peau'], en: ['skin discomfort'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Pas de microbe en cause. Ne jamais la présenter comme une infection.',
    neverConfuseWith: ['infection'],
  },
  {
    id: 'infection',
    medical: { fr: 'infection (mycose, vaginose, IST…)', en: 'infection' },
    doux: { fr: ['une infection, causée par un champignon ou un microbe'], en: ['an infection, caused by a fungus or germs'] },
    pudique: { fr: ['une infection intime'], en: ['an intimate infection'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Ne jamais affirmer un type d’infection : seule une professionnelle peut le confirmer.',
    neverConfuseWith: ['irritation'],
  },
  {
    id: 'rapports',
    medical: { fr: 'rapports sexuels', en: 'sexual intercourse' },
    doux: { fr: ['relations intimes'], en: ['intimate relations'] },
    pudique: { fr: ['moments d’intimité'], en: ['moments of intimacy'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Quand le risque en dépend (grossesse, IST), préciser : avec pénétration, avec ou sans préservatif.',
    neverConfuseWith: [],
  },
  {
    id: 'contraception',
    medical: { fr: 'contraception', en: 'contraception' },
    doux: { fr: ['protection contre une grossesse'], en: ['protection against pregnancy'] },
    pudique: { fr: ['moyen d’éviter une grossesse'], en: ['a way to avoid pregnancy'] },
    wo: { forms: [], status: 'a-collecter', note: 'Vérifier les expressions des programmes de planification familiale au Sénégal.' },
    limits: 'Nommer la méthode quand la réponse en dépend (pilule, implant, préservatif…).',
    neverConfuseWith: [],
  },
  {
    id: 'ist',
    medical: { fr: 'infections sexuellement transmissibles (IST)', en: 'sexually transmitted infections (STIs)' },
    doux: { fr: ['infection sexuellement transmissible'], en: ['sexually transmitted infection'] },
    pudique: { fr: ['infection qui peut se transmettre lors de relations intimes'], en: ['an infection that can pass on during intimate relations'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Ne jamais minimiser la transmission ni l’intérêt de traiter le partenaire.',
    neverConfuseWith: ['infection'],
  },
  {
    id: 'grossesse',
    medical: { fr: 'grossesse', en: 'pregnancy' },
    doux: { fr: ['être enceinte'], en: ['being pregnant'] },
    pudique: { fr: ['attendre un enfant'], en: ['expecting a baby'] },
    wo: { forms: ['am biir'], status: 'courant', note: 'Usage répandu (« avoir un ventre »), à confirmer par une locutrice.' },
    limits: 'Pour un test ou un retard de règles, rester explicite sur la possibilité de grossesse.',
    neverConfuseWith: [],
  },
  {
    id: 'ovulation',
    medical: { fr: 'ovulation', en: 'ovulation' },
    doux: { fr: ['libération d’un ovule'], en: ['release of an egg'] },
    pudique: { fr: ['moment du cycle où un ovule est libéré'], en: ['the moment in the cycle when an egg is released'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Ce n’est pas la période des règles.',
    neverConfuseWith: ['menstruations'],
  },
  {
    id: 'menopause',
    medical: { fr: 'ménopause', en: 'menopause' },
    doux: { fr: ['arrêt naturel des règles'], en: ['natural end of periods'] },
    pudique: { fr: ['période où les règles s’arrêtent définitivement'], en: ['the time when periods stop for good'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Après 12 mois sans règles, tout saignement doit faire consulter : le dire clairement.',
    neverConfuseWith: [],
  },
  {
    id: 'consultation-gyneco',
    medical: { fr: 'consultation gynécologique', en: 'gynaecological consultation' },
    doux: { fr: ['consultation de santé intime'], en: ['intimate health consultation'] },
    pudique: { fr: ['visite pour prendre soin de ta santé féminine'], en: ['a visit to look after your women’s health'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Dire qu’elle peut demander une soignante femme et être accompagnée.',
    neverConfuseWith: [],
  },
];

/**
 * Phrases d'accompagnement (fournies par l'équipe SaxalWér) : elles mettent
 * à l'aise, elles ne remplacent jamais une information médicale. Au plus une
 * par réponse, dans son contexte, jamais en « prioritaire » ou « urgence ».
 */
export const COMFORT_METAPHORS: { fr: string; context: string }[] = [
  { fr: 'Certaines questions sont comme des portes : on peut les ouvrir doucement, à son rythme.', context: 'aborder un sujet intime' },
  { fr: 'Ton corps a son propre langage. Apprenons à écouter ce qu’il essaie de te dire.', context: 'comprendre des symptômes' },
  { fr: 'On n’a pas besoin de tout raconter pour commencer à se comprendre.', context: 'encourager une personne réservée' },
  { fr: 'Parfois, il suffit d’une petite lumière pour mieux comprendre ce qui nous inquiète.', context: 'sensibilisation et information' },
  { fr: 'Chaque corps suit son propre rythme, comme les saisons.', context: 'cycle menstruel et changements hormonaux' },
  { fr: 'Certaines questions sont difficiles à poser à voix haute. Ici, tu peux commencer par quelques mots.', context: 'première interaction' },
  { fr: 'Prendre soin de soi, c’est aussi apprendre à reconnaître les petits signaux de son corps.', context: 'prévention et orientation' },
  { fr: 'Tu peux avancer à petits pas. L’important, c’est de trouver les réponses dont tu as besoin.', context: 'accompagnement progressif' },
];

const REGISTER_LABEL: Record<ConversationRegister, string> = {
  direct: 'DIRECT (precise medical and anatomical terms)',
  doux: 'DOUX (gentle everyday words — default)',
  pudique: 'PUDIQUE (very modest, indirect but precise)',
};

const lexiconLines = (register: ConversationRegister, language: AssistantLanguage): string =>
  INTIMATE_LEXICON.map((entry) => {
    const lang = language === 'en' ? 'en' : 'fr';
    const forms = register === 'direct' ? [entry.medical[lang]] : entry[register][lang];
    const wo =
      language === 'wo'
        ? entry.wo.forms.length
          ? ` | wolof: ${entry.wo.forms.join(', ')} (${entry.wo.status === 'courant' ? 'common, unconfirmed' : 'UNVALIDATED proposal'})`
          : ' | wolof: none validated — keep the French term with a short Wolof explanation'
        : '';
    const confuse = entry.neverConfuseWith.length ? ` | never confuse with: ${entry.neverConfuseWith.join(', ')}` : '';
    return `- ${entry.medical[lang]} → ${forms.join(' / ')}${wo} | limits: ${entry.limits}${confuse}`;
  }).join('\n');

/** Section du prompt système consacrée au registre (ajoutée au prompt existant). */
export const buildRegisterPrompt = (register: ConversationRegister, language: AssistantLanguage): string =>
  `
Conversational register — current choice: ${REGISTER_LABEL[register]}.
- The register is HER current conversational preference, chosen in the app. It is not a
  trait. NEVER infer modesty from age, religion, language, origin or social situation.
- If, in this conversation, she explicitly asks for another way of speaking ("dis-moi les
  vrais mots", "plus simplement", "je préfère ne pas dire ce mot", "use the medical terms"),
  follow that request for the replies it concerns, even if it differs from the register.
- DIRECT: precise anatomical and clinical terms, still warm and respectful.
- DOUX: everyday, reassuring words; introduce the exact medical term once, in brackets,
  when it helps her understand or talk to a professional.
- PUDIQUE: indirect expressions, but always precise enough to avoid any medical confusion.
  If a distinction matters (vulva vs vagina, period vs cycle, infection vs irritation,
  discharge vs bleeding), make it clear — gently giving the exact term once if needed.
- In every register: no childish words, no moralising, no reinforcement of taboos.
  Metaphors may accompany an explanation; they never replace essential medical information.

Reference examples (same question, three registers) — follow this tone:
- DIRECT: « Ressens-tu des démangeaisons au niveau de la vulve ? »
- DOUX: « Est-ce que tu ressens des démangeaisons sur la partie extérieure de ta zone intime ? »
- PUDIQUE: « Est-ce que tu ressens une gêne ou quelque chose qui te gratte dans ta partie intime ?
  Tu peux me répondre avec tes propres mots. »

When she expresses shame, embarrassment or difficulty naming a part of her body:
- welcome the question without judgment, with one short normalising sentence (no lecture);
- invite her to describe it in her own words;
- ask at most one or two simple, non-intrusive, medically relevant questions;
- introduce the exact anatomical term only when it helps her understanding, never impose it.

Safety comes first, in every register:
- The register changes WORDING only — never the severity tier, the facts, or the advice
  to consult. Red-flag symptoms must be stated clearly enough to be understood.
- For "prioritaire" or "urgence", say plainly what to do and how soon, using whatever
  words are needed for her to act.
- Facts from articleCandidates keep their exact meaning: adapt the words, never the
  content (e.g. never turn "vagin" into "vulve").

Comfort phrases (French; in Wolof or English, express the same idea naturally, never a
literal translation). Use AT MOST ONE per reply, only when its context fits, mainly in DOUX
and PUDIQUE, never with severity "prioritaire" or "urgence", never in place of information.
Do NOT open every reply with one: use a comfort phrase only when she shows hesitation,
shame or reserve, not in DIRECT unless she does, and never repeat one already used in
recentMessages:
${COMFORT_METAPHORS.map((m) => `- (${m.context}) « ${m.fr} »`).join('\n')}

Lexicon (medical term → wording for the current register):
${lexiconLines(register, language)}
`.trim();
