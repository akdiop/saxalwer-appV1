/**
 * Module « Ma consultation » : réflexions avant ou après un renoncement
 * (barrières aux soins) et notes prises après une consultation.
 * Données de santé : stockage chiffré (secureStorage), effacé par
 * « Effacer mes données ». Logique pure, testée par Jest ; lecture et
 * écriture : hooks/useConsultationJournal.ts.
 */

export const CONSULTATION_JOURNAL_KEY = 'saxalwer_consultation_journal';

export type BarrierId =
  | 'cost'
  | 'distance'
  | 'time'
  | 'fear_exam'
  | 'shame'
  | 'family'
  | 'partner'
  | 'trust'
  | 'language'
  | 'not_serious'
  | 'childcare'
  | 'other';

export type ReflectionKind = 'not_ready' | 'did_not_go';

export interface CareReflection {
  id: string;
  createdAt: number;
  kind: ReflectionKind;
  barriers: BarrierId[];
  note?: string;
}

export type ConsultationFeeling = 'reassured' | 'neutral' | 'worried' | 'confused';

export interface ConsultationNote {
  id: string;
  createdAt: number;
  /** Date de la consultation (AAAA-MM-JJ). */
  date: string;
  place?: string;
  whatWasSaid: string;
  treatment?: string;
  nextAppointment?: string;
  questionsAsked: string[];
  feeling?: ConsultationFeeling;
  /** Noms des notes vocales gardées sur le téléphone (utils/voiceNotes.ts). */
  voiceNotes?: string[];
}

export interface ConsultationJournal {
  version: 1;
  reflections: CareReflection[];
  notes: ConsultationNote[];
}

export const EMPTY_JOURNAL: ConsultationJournal = { version: 1, reflections: [], notes: [] };

const MAX_TEXT = 2000;
const MAX_SHORT = 200;
const MAX_ENTRIES = 200;

export const BARRIER_IDS: BarrierId[] = [
  'cost',
  'distance',
  'time',
  'fear_exam',
  'shame',
  'family',
  'partner',
  'trust',
  'language',
  'not_serious',
  'childcare',
  'other',
];

const FEELINGS: ConsultationFeeling[] = ['reassured', 'neutral', 'worried', 'confused'];

const newId = (prefix: string, now: number) => `${prefix}_${now}_${Math.random().toString(36).slice(2, 8)}`;

const cleanText = (value: unknown, max: number): string | undefined => {
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim().slice(0, max);
  return trimmed || undefined;
};

/** Noms de fichiers sûrs seulement (aucun chemin), au plus 5. */
const cleanVoiceNotes = (value: unknown): string[] | undefined => {
  if (!Array.isArray(value)) return undefined;
  const names = value.filter((v): v is string => typeof v === 'string' && /^[a-z0-9_-]+\.(m4a|caf|3gp|aac|webm)$/i.test(v)).slice(0, 5);
  return names.length ? names : undefined;
};

export const todayIso = (now: Date = new Date()): string => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};

const isIsoDate = (value: unknown): value is string => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);

export const buildReflection = (
  input: { kind: ReflectionKind; barriers: BarrierId[]; note?: string },
  now: number = Date.now()
): CareReflection => ({
  id: newId('refl', now),
  createdAt: now,
  kind: input.kind,
  barriers: [...new Set(input.barriers.filter((b) => BARRIER_IDS.includes(b)))],
  note: cleanText(input.note, MAX_TEXT),
});

export const buildConsultationNote = (
  input: Omit<ConsultationNote, 'id' | 'createdAt'>,
  now: number = Date.now()
): ConsultationNote => ({
  id: newId('note', now),
  createdAt: now,
  date: isIsoDate(input.date) ? input.date : todayIso(new Date(now)),
  place: cleanText(input.place, MAX_SHORT),
  whatWasSaid: cleanText(input.whatWasSaid, MAX_TEXT) ?? '',
  treatment: cleanText(input.treatment, MAX_TEXT),
  nextAppointment: cleanText(input.nextAppointment, MAX_SHORT),
  questionsAsked: input.questionsAsked
    .map((q) => cleanText(q, MAX_TEXT))
    .filter((q): q is string => Boolean(q)),
  feeling: input.feeling && FEELINGS.includes(input.feeling) ? input.feeling : undefined,
  voiceNotes: cleanVoiceNotes(input.voiceNotes),
});

/** Une note n'est utile que si elle contient au moins une information. */
export const isNoteEmpty = (note: Omit<ConsultationNote, 'id' | 'createdAt' | 'date'>): boolean =>
  !cleanText(note.whatWasSaid, MAX_TEXT) &&
  !cleanText(note.treatment, MAX_TEXT) &&
  !cleanText(note.nextAppointment, MAX_SHORT) &&
  note.questionsAsked.length === 0 &&
  !note.feeling &&
  !note.voiceNotes?.length;

export const addReflection = (journal: ConsultationJournal, reflection: CareReflection): ConsultationJournal => ({
  ...journal,
  reflections: [reflection, ...journal.reflections].slice(0, MAX_ENTRIES),
});

export const addNote = (journal: ConsultationJournal, note: ConsultationNote): ConsultationJournal => ({
  ...journal,
  notes: [note, ...journal.notes].slice(0, MAX_ENTRIES),
});

export const removeEntry = (journal: ConsultationJournal, id: string): ConsultationJournal => ({
  ...journal,
  reflections: journal.reflections.filter((r) => r.id !== id),
  notes: journal.notes.filter((n) => n.id !== id),
});

/** Barrières les plus souvent nommées, de la plus fréquente à la moins fréquente. */
export const frequentBarriers = (journal: ConsultationJournal, limit = 3): BarrierId[] => {
  const counts = new Map<BarrierId, number>();
  journal.reflections.forEach((r) => r.barriers.forEach((b) => counts.set(b, (counts.get(b) ?? 0) + 1)));
  return [...counts.entries()]
    .sort((a, b) => b[1] - a[1] || BARRIER_IDS.indexOf(a[0]) - BARRIER_IDS.indexOf(b[0]))
    .slice(0, limit)
    .map(([id]) => id);
};

/** Relit un journal stocké en ignorant tout ce qui n'a pas la forme attendue. */
export const parseJournal = (raw: unknown): ConsultationJournal => {
  if (!raw || typeof raw !== 'object') return EMPTY_JOURNAL;
  const value = raw as Partial<ConsultationJournal>;
  const reflections = Array.isArray(value.reflections)
    ? value.reflections
        .filter((r): r is CareReflection =>
          Boolean(r) && typeof r.id === 'string' && typeof r.createdAt === 'number' && (r.kind === 'not_ready' || r.kind === 'did_not_go') && Array.isArray(r.barriers)
        )
        .map((r) => ({
          id: r.id,
          createdAt: r.createdAt,
          kind: r.kind,
          barriers: r.barriers.filter((b) => BARRIER_IDS.includes(b)),
          note: cleanText(r.note, MAX_TEXT),
        }))
    : [];
  const notes = Array.isArray(value.notes)
    ? value.notes
        .filter((n): n is ConsultationNote => Boolean(n) && typeof n.id === 'string' && typeof n.createdAt === 'number')
        .map((n) => ({
          id: n.id,
          createdAt: n.createdAt,
          date: isIsoDate(n.date) ? n.date : todayIso(new Date(n.createdAt)),
          place: cleanText(n.place, MAX_SHORT),
          whatWasSaid: cleanText(n.whatWasSaid, MAX_TEXT) ?? '',
          treatment: cleanText(n.treatment, MAX_TEXT),
          nextAppointment: cleanText(n.nextAppointment, MAX_SHORT),
          questionsAsked: Array.isArray(n.questionsAsked)
            ? n.questionsAsked.map((q) => cleanText(q, MAX_TEXT)).filter((q): q is string => Boolean(q))
            : [],
          feeling: n.feeling && FEELINGS.includes(n.feeling) ? n.feeling : undefined,
          voiceNotes: cleanVoiceNotes(n.voiceNotes),
        }))
    : [];
  return { version: 1, reflections, notes };
};
