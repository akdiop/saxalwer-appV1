/**
 * Mes réussites santé : jalons calculés à partir de ce que l'utilisatrice a
 * déjà fait dans l'application (aucune donnée supplémentaire enregistrée).
 * Logique pure, testée par Jest.
 */

export interface AchievementInputs {
  articlesRead: number;
  quizAnswers: number;
  glossaryTerms: number;
  questionsSaved: number;
  consultationNotes: number;
  barriersNamed: number;
  goalWeeksReached: number;
  trustedContacts: number;
  journalEntries: number;
}

export interface Achievement {
  id: string;
  icon: string;
  fr: string;
  wo: string;
  current: number;
  goal: number;
  unlocked: boolean;
}

type Definition = Omit<Achievement, 'current' | 'unlocked'> & { metric: keyof AchievementInputs };

const DEFINITIONS: Definition[] = [
  { id: 'first_read', icon: 'book-open-page-variant', fr: 'Premier article lu', wo: 'Bind bu jëkk bi nga jàng', metric: 'articlesRead', goal: 1 },
  { id: 'reader', icon: 'bookshelf', fr: '10 articles lus', wo: '10 bind yu nga jàng', metric: 'articlesRead', goal: 10 },
  { id: 'curious', icon: 'head-question-outline', fr: '10 réponses aux quiz', wo: '10 tontu ci laaj yi (quiz)', metric: 'quizAnswers', goal: 10 },
  { id: 'words', icon: 'alphabetical-variant', fr: '10 mots du glossaire découverts', wo: '10 baat yu nga gis ci firi baat yi', metric: 'glossaryTerms', goal: 10 },
  { id: 'questions', icon: 'comment-question-outline', fr: 'Mes questions préparées', wo: 'Waajal naa sama laaj', metric: 'questionsSaved', goal: 1 },
  { id: 'named', icon: 'lightbulb-on-outline', fr: 'J’ai nommé ce qui me freine', wo: 'Tudd naa li may téye', metric: 'barriersNamed', goal: 1 },
  { id: 'consulted', icon: 'stethoscope', fr: 'Consultation notée', wo: 'Bind naa sama seetu doktoor', metric: 'consultationNotes', goal: 1 },
  { id: 'goal_week', icon: 'flag-checkered', fr: 'Un objectif tenu toute une semaine', wo: 'Ab jubluwaay bu ma topp ab ayubés bépp', metric: 'goalWeeksReached', goal: 1 },
  { id: 'goal_month', icon: 'trophy-outline', fr: 'Objectifs tenus 4 semaines', wo: 'Jubluwaay yu ma topp 4 ayubés', metric: 'goalWeeksReached', goal: 4 },
  { id: 'circle', icon: 'account-heart-outline', fr: 'Mon réseau de confiance', wo: 'Ñi ma wóolu', metric: 'trustedContacts', goal: 1 },
  { id: 'journal', icon: 'notebook-outline', fr: '5 pages de journal', wo: '5 xët ci téere-bés bi', metric: 'journalEntries', goal: 5 },
];

export const computeAchievements = (inputs: AchievementInputs): Achievement[] =>
  DEFINITIONS.map(({ metric, ...def }) => {
    const current = Math.max(0, inputs[metric] ?? 0);
    return { ...def, current: Math.min(current, def.goal), unlocked: current >= def.goal };
  });

/** Compte les clés récompensées d'une action dans le registre des graines (« action:clé »). */
export const countRewarded = (rewarded: string[], action: string): number =>
  rewarded.filter((key) => key.startsWith(`${action}:`)).length;
