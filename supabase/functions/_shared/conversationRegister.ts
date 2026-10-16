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
    doux: { fr: ['la partie extérieure du sexe (lèvres, clitoris, entrée du vagin)'], en: ['the outer genitals (labia, clitoris, vaginal opening)'] },
    pudique: { fr: ['l’extérieur de la zone intime'], en: ['the outside of the intimate area'] },
    wo: { forms: [], status: 'a-collecter', note: 'Aucune proposition : à recueillir auprès de locutrices et de sages-femmes.' },
    limits: 'Désigne uniquement l’extérieur. Pour des démangeaisons, boutons ou plaies, préciser « à l’extérieur ».',
    neverConfuseWith: ['vagin'],
  },
  {
    id: 'vagin',
    medical: { fr: 'vagin', en: 'vagina' },
    doux: { fr: ['le conduit à l’intérieur, d’où sortent les règles'], en: ['the inner passage where periods flow out'] },
    pudique: { fr: ['l’intérieur de la zone intime'], en: ['the inside of the intimate area'] },
    wo: { forms: [], status: 'a-collecter', note: 'Aucune proposition : à recueillir.' },
    limits: 'Désigne l’intérieur. Pertes, douleurs pendant les relations, saignements : préciser « à l’intérieur ».',
    neverConfuseWith: ['vulve', 'uterus'],
  },
  {
    id: 'menstruations',
    medical: { fr: 'menstruations (règles)', en: 'menstruation (period)' },
    doux: { fr: ['les règles'], en: ['your period'] },
    pudique: { fr: ['tes jours', 'la période du mois'], en: ['your time of the month'] },
    wo: { forms: ['weer'], status: 'a-valider', note: '« weer » (mois) sert déjà dans l’app pour « cycle » : vérifier s’il désigne aussi les règles, sans ambiguïté.' },
    limits: 'Seulement les jours de saignement. Pour la durée, l’abondance ou un retard, rester précise (nombre de jours, protections).',
    neverConfuseWith: ['cycle'],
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
    doux: { fr: ['les pertes blanches, ce qui s’écoule naturellement'], en: ['discharge, the fluid that naturally comes out'] },
    pudique: { fr: ['les pertes'], en: ['discharge'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Toujours pouvoir demander couleur, odeur, quantité. Ne pas confondre avec un saignement.',
    neverConfuseWith: ['menstruations'],
  },
  {
    id: 'uterus',
    medical: { fr: 'utérus', en: 'uterus' },
    doux: { fr: ['l’utérus, l’organe où grandit le bébé'], en: ['the uterus, where a baby grows'] },
    pudique: { fr: ['là où grandit le bébé'], en: ['where a baby grows'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Ne jamais dire seulement « le ventre » : ambigu avec l’estomac et les intestins.',
    neverConfuseWith: ['vagin'],
  },
  {
    id: 'seins',
    medical: { fr: 'seins (glandes mammaires)', en: 'breasts' },
    doux: { fr: ['les seins'], en: ['your breasts'] },
    pudique: { fr: ['la poitrine'], en: ['your chest'] },
    wo: { forms: ['ween'], status: 'courant', note: 'Usage répandu, à confirmer par une locutrice.' },
    limits: 'Boule, écoulement, peau qui change : rester précise sur le côté et l’endroit.',
    neverConfuseWith: [],
  },
  {
    id: 'douleurs-pelviennes',
    medical: { fr: 'douleurs pelviennes', en: 'pelvic pain' },
    doux: { fr: ['des douleurs dans le bas-ventre'], en: ['pain in the lower belly'] },
    pudique: { fr: ['avoir mal en bas du ventre'], en: ['pain low in the belly'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Toujours pouvoir situer (côté, intensité, lien avec les règles ou les relations). Douleur brutale d’un côté : alerte.',
    neverConfuseWith: [],
  },
  {
    id: 'demangeaisons',
    medical: { fr: 'démangeaisons (prurit vulvaire ou vaginal)', en: 'itching' },
    doux: { fr: ['ça gratte'], en: ['it itches'] },
    pudique: { fr: ['une gêne qui gratte'], en: ['an itchy discomfort'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Une démangeaison n’est pas forcément une infection : demander pertes, brûlures, savons utilisés.',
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
    doux: { fr: ['les relations intimes'], en: ['intimate relations'] },
    pudique: { fr: ['les moments à deux', 'être ensemble'], en: ['being together'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Quand le risque en dépend (grossesse, IST), préciser : avec pénétration, avec ou sans préservatif.',
    neverConfuseWith: [],
  },
  {
    id: 'contraception',
    medical: { fr: 'contraception', en: 'contraception' },
    doux: { fr: ['les méthodes pour éviter une grossesse'], en: ['ways to avoid pregnancy'] },
    pudique: { fr: ['l’espacement des naissances', 'la planification familiale'], en: ['family planning'] },
    wo: { forms: [], status: 'a-collecter', note: 'Vérifier les expressions des programmes de planification familiale au Sénégal.' },
    limits: 'Nommer la méthode quand la réponse en dépend (pilule, implant, préservatif…).',
    neverConfuseWith: [],
  },
  {
    id: 'ist',
    medical: { fr: 'infections sexuellement transmissibles (IST)', en: 'sexually transmitted infections (STIs)' },
    doux: { fr: ['des infections qui se transmettent pendant les relations intimes'], en: ['infections passed on during intimate relations'] },
    pudique: { fr: ['des infections intimes'], en: ['intimate infections'] },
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
    doux: { fr: ['le moment du cycle où un ovule est libéré, la période fertile'], en: ['when an egg is released, the fertile window'] },
    pudique: { fr: ['les jours où l’on peut tomber enceinte'], en: ['the days when pregnancy is possible'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Ce n’est pas la période des règles.',
    neverConfuseWith: ['menstruations'],
  },
  {
    id: 'menopause',
    medical: { fr: 'ménopause', en: 'menopause' },
    doux: { fr: ['l’arrêt naturel des règles avec l’âge'], en: ['when periods naturally stop with age'] },
    pudique: { fr: ['le retour d’âge'], en: ['the change of life'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Après 12 mois sans règles, tout saignement doit faire consulter : le dire clairement.',
    neverConfuseWith: [],
  },
  {
    id: 'consultation-gyneco',
    medical: { fr: 'consultation gynécologique', en: 'gynaecological consultation' },
    doux: { fr: ['un rendez-vous avec une sage-femme ou une gynécologue'], en: ['an appointment with a midwife or gynaecologist'] },
    pudique: { fr: ['un contrôle de santé de femme'], en: ['a women’s health check-up'] },
    wo: { forms: [], status: 'a-collecter', note: 'À recueillir.' },
    limits: 'Dire qu’elle peut demander une soignante femme et être accompagnée.',
    neverConfuseWith: [],
  },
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

Lexicon (medical term → wording for the current register):
${lexiconLines(register, language)}
`.trim();
