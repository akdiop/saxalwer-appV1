import { BARRIERS, SMALL_STEPS } from '../data/consultationBarriers';
import {
  BARRIER_IDS,
  EMPTY_JOURNAL,
  addNote,
  addReflection,
  buildConsultationNote,
  buildReflection,
  frequentBarriers,
  isNoteEmpty,
  parseJournal,
  removeEntry,
  todayIso,
  type BarrierId,
} from '../utils/consultationJournal';

const NOW = new Date(2026, 9, 13, 10, 0, 0).getTime();

describe('réflexions', () => {
  it('dédoublonne les barrières et ignore les inconnues', () => {
    const r = buildReflection({ kind: 'did_not_go', barriers: ['cost', 'cost', 'nope' as BarrierId, 'time'] }, NOW);
    expect(r.barriers).toEqual(['cost', 'time']);
    expect(r.kind).toBe('did_not_go');
  });

  it('nettoie la note libre', () => {
    expect(buildReflection({ kind: 'not_ready', barriers: [], note: '   ' }, NOW).note).toBeUndefined();
    expect(buildReflection({ kind: 'not_ready', barriers: [], note: ' peur ' }, NOW).note).toBe('peur');
  });

  it('classe les barrières les plus fréquentes', () => {
    let j = EMPTY_JOURNAL;
    j = addReflection(j, buildReflection({ kind: 'did_not_go', barriers: ['cost', 'time'] }, NOW));
    j = addReflection(j, buildReflection({ kind: 'not_ready', barriers: ['time', 'shame'] }, NOW + 1));
    j = addReflection(j, buildReflection({ kind: 'did_not_go', barriers: ['time'] }, NOW + 2));
    expect(frequentBarriers(j)).toEqual(['time', 'cost', 'shame']);
  });
});

describe('notes de consultation', () => {
  it('garde la date fournie, sinon la date du jour', () => {
    const base = { place: '', whatWasSaid: 'Tout va bien', questionsAsked: [] };
    expect(buildConsultationNote({ ...base, date: '2026-10-01' }, NOW).date).toBe('2026-10-01');
    expect(buildConsultationNote({ ...base, date: 'hier' }, NOW).date).toBe(todayIso(new Date(NOW)));
  });

  it('retire les champs vides et les questions vides', () => {
    const n = buildConsultationNote(
      { date: '2026-10-01', place: ' ', whatWasSaid: ' Repos ', treatment: '', questionsAsked: ['  ', 'Est-ce normal ?'] },
      NOW
    );
    expect(n.place).toBeUndefined();
    expect(n.treatment).toBeUndefined();
    expect(n.whatWasSaid).toBe('Repos');
    expect(n.questionsAsked).toEqual(['Est-ce normal ?']);
  });

  it('détecte une note vide', () => {
    expect(isNoteEmpty({ whatWasSaid: ' ', questionsAsked: [] })).toBe(true);
    expect(isNoteEmpty({ whatWasSaid: '', questionsAsked: [], feeling: 'worried' })).toBe(false);
  });

  it('supprime une entrée par identifiant', () => {
    const note = buildConsultationNote({ date: '2026-10-01', whatWasSaid: 'a', questionsAsked: [] }, NOW);
    const refl = buildReflection({ kind: 'not_ready', barriers: ['cost'] }, NOW);
    const j = addReflection(addNote(EMPTY_JOURNAL, note), refl);
    const after = removeEntry(j, note.id);
    expect(after.notes).toHaveLength(0);
    expect(after.reflections).toHaveLength(1);
  });
});

describe('relecture du stockage', () => {
  it('rejette ce qui est mal formé', () => {
    expect(parseJournal(null)).toEqual(EMPTY_JOURNAL);
    expect(parseJournal('x')).toEqual(EMPTY_JOURNAL);
    const parsed = parseJournal({
      reflections: [
        { id: 'a', createdAt: 1, kind: 'did_not_go', barriers: ['cost', 'bad'] },
        { id: 'b', createdAt: 1, kind: 'other', barriers: [] },
      ],
      notes: [{ id: 'n', createdAt: NOW, date: 'x', whatWasSaid: 'ok', questionsAsked: 'pas un tableau', feeling: 'bad' }],
    });
    expect(parsed.reflections).toEqual([{ id: 'a', createdAt: 1, kind: 'did_not_go', barriers: ['cost'], note: undefined }]);
    expect(parsed.notes[0].questionsAsked).toEqual([]);
    expect(parsed.notes[0].feeling).toBeUndefined();
    expect(parsed.notes[0].date).toBe(todayIso(new Date(NOW)));
  });
});

describe('contenu', () => {
  it('chaque barrière a ses textes en français et en wolof', () => {
    expect(BARRIERS.map((b) => b.id).sort()).toEqual([...BARRIER_IDS].sort());
    BARRIERS.forEach((b) => {
      expect(b.fr && b.wo && b.helpFr && b.helpWo).toBeTruthy();
      if (b.route) expect(b.routeFr && b.routeWo).toBeTruthy();
    });
  });

  it('les petites étapes ne mènent jamais à une prise de rendez-vous', () => {
    SMALL_STEPS.forEach((s) => expect(s.route).not.toMatch(/calendrier|rendez/));
  });
});

describe('notes vocales', () => {
  it('ne garde que des noms de fichiers sûrs', () => {
    const n = buildConsultationNote(
      { date: '2026-10-01', whatWasSaid: '', questionsAsked: [], voiceNotes: ['vn_1_abc.m4a', '../../etc/passwd', 'x.exe'] },
      NOW
    );
    expect(n.voiceNotes).toEqual(['vn_1_abc.m4a']);
  });

  it('une note avec seulement un audio n’est pas vide', () => {
    expect(isNoteEmpty({ whatWasSaid: '', questionsAsked: [], voiceNotes: ['vn_1_abc.m4a'] })).toBe(false);
  });
});
