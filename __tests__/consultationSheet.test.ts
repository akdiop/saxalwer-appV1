import { QUESTION_BANK, REPRODUCTIVE_RIGHTS } from '../data/consultationSheet';
import {
  buildSheetHtml,
  buildSheetText,
  buildWatchPoints,
  composeAnswers,
  detectPartnerTopic,
  periodRuns,
  suggestQuestions,
  whatsappUrl,
  type SheetData,
} from '../utils/consultationSheet';

const NOW = new Date(2026, 11, 14, 10); // 14 décembre 2026
const iso = (daysAgo: number) => {
  const d = new Date(NOW);
  d.setDate(d.getDate() - daysAgo);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

describe('suggestQuestions', () => {
  it('propose les questions du thème de la catégorie', () => {
    expect(suggestQuestions('Contraception', [])).toEqual(QUESTION_BANK.contraception);
    expect(suggestQuestions('Catégorie inconnue', [])).toEqual(QUESTION_BANK.general);
  });

  it('retire les questions déjà enregistrées, en français ou en wolof', () => {
    const [first, second] = QUESTION_BANK.cycle;
    const left = suggestQuestions('Cycle & règles', [first.fr.toUpperCase(), second.wo]);
    expect(left).not.toContainEqual(first);
    expect(left).not.toContainEqual(second);
  });

  it('ajoute les questions sur la confidentialité quand le couple est en désaccord', () => {
    expect(suggestQuestions('Contraception', [], { partnerTopic: true })[0].fr).toMatch(/seule/);
  });
});

describe('detectPartnerTopic', () => {
  it('reconnaît la question d’Aïda sur le mari et la contraception', () => {
    expect(detectPartnerTopic(['Comment parler de la contraception lorsque mon mari ne veut pas ?'])).toBe(true);
  });
  it('reconnaît le wolof', () => {
    expect(detectPartnerTopic(['Sama jëkkër dafa bañ contraception'])).toBe(true);
  });
  it('ne se déclenche pas sur un mot qui contient « mari »', () => {
    expect(detectPartnerTopic(['Que faire contre la douleur de mes règles en marinade ?'])).toBe(false);
    expect(detectPartnerTopic(['Mon mari peut-il venir ?'])).toBe(false);
  });
  it('suffit avec le mari dans un article de contraception', () => {
    expect(detectPartnerTopic(['Mon mari peut-il venir ?'], 'Contraception')).toBe(true);
  });
});

describe('periodRuns', () => {
  it('regroupe les jours de règles en épisodes, même avec un jour sans saignement', () => {
    const runs = periodRuns(['2026-11-01', '2026-11-02', '2026-11-04', '2026-11-30', '2026-12-01']);
    expect(runs.map((r) => r.days)).toEqual([4, 2]);
  });
});

describe('buildWatchPoints', () => {
  it('ne signale rien sans données', () => {
    expect(buildWatchPoints({ now: NOW })).toEqual([]);
  });

  it('signale des règles en retard, sauf pendant une grossesse', () => {
    const cycle = { lastPeriodDate: iso(45), cycleLength: 28 };
    const points = buildWatchPoints({ cycle, now: NOW });
    expect(points[0].id).toBe('late');
    expect(points[0].fr).toMatch(/45 jours/);
    expect(buildWatchPoints({ cycle, pregnant: true, now: NOW })).toEqual([]);
  });

  it('signale des cycles hors repères et des règles longues', () => {
    const periodDates = [
      ...[0, 1, 2, 3, 4, 5, 6, 7, 8].map((d) => iso(110 - d)),
      ...[0, 1, 2].map((d) => iso(60 - d)),
      ...[0, 1].map((d) => iso(15 - d)),
    ];
    const ids = buildWatchPoints({ cycle: { lastPeriodDate: null, cycleLength: 28, periodDates }, now: NOW }).map(
      (p) => p.id
    );
    expect(ids).toContain('irregular');
    expect(ids).toContain('long-period');
  });

  it('tire du journal les règles abondantes, la douleur et la contraception d’urgence', () => {
    const dailyLogs = {
      [iso(10)]: { flow: 3, symptoms: [{ symptomId: 'cramps', intensity: 3 }] },
      [iso(11)]: { flow: 3, symptoms: [{ symptomId: 'cramps', intensity: 3 }] },
      [iso(12)]: { tags: ['flow:clots'] },
      [iso(2)]: { tags: ['intimacy:unprotected'] },
    };
    const points = buildWatchPoints({ cycle: { lastPeriodDate: iso(12), cycleLength: 28, dailyLogs }, now: NOW });
    expect(points[0].id).toBe('emergency-contraception');
    expect(points.map((p) => p.id)).toEqual(expect.arrayContaining(['heavy', 'pain']));
  });

  it('ajoute les symptômes décrits à l’assistante et les orientations en cours', () => {
    const points = buildWatchPoints({
      declaredSymptoms: [
        { label: 'Douleurs pelviennes', timestamp: NOW.getTime() - 86400000 },
        { label: 'douleurs pelviennes', timestamp: NOW.getTime() - 2 * 86400000 },
      ],
      orientations: [
        { recommendation: 'Consulter sous 48 h', completed: false },
        { recommendation: 'Déjà fait', completed: true },
      ],
      now: NOW,
    });
    expect(points.map((p) => p.fr)).toEqual([expect.stringMatching(/^Douleurs pelviennes/), 'Consulter sous 48 h']);
  });
});

describe('fiche', () => {
  const sheet: SheetData = {
    topic: 'Contraception',
    date: NOW,
    questions: ['Comment parler de la contraception lorsque mon mari ne veut pas ?'],
    watchPoints: [{ id: 'late', weight: 90, source: 'cycle', fr: 'Règles en retard', wo: 'Weer bu yéex' }],
    articlesRead: ['La pilule'],
    includeRights: true,
  };

  it('produit un texte à cocher en français', () => {
    const text = buildSheetText(sheet, 'fr');
    expect(text).toContain('☐ Comment parler');
    expect(text).toContain('• Règles en retard');
    expect(text).toContain('Art. 9');
    expect(text).not.toContain('Weer bu yéex');
  });

  it('met le wolof et le français côte à côte', () => {
    const text = buildSheetText(sheet, 'wo-fr');
    expect(text).toContain('Weer bu yéex');
    expect(text).toContain('Règles en retard');
    const html = buildSheetHtml(sheet, 'wo-fr');
    expect(html).toContain('<td>Weer bu yéex</td><td class="fr">Règles en retard</td>');
  });

  it('échappe le texte libre dans le HTML', () => {
    const html = buildSheetHtml({ ...sheet, questions: ['<script>x</script>'] }, 'fr');
    expect(html).not.toContain('<script>x');
    expect(html).toContain('&lt;script&gt;');
  });

  it('cite les articles de la loi 2005-18', () => {
    expect(REPRODUCTIVE_RIGHTS.map((r) => r.article)).toEqual(['Art. 9', 'Art. 1', 'Art. 10', 'Art. 11', 'Art. 13']);
  });

  it('compose les réponses notées pendant le rendez-vous', () => {
    expect(composeAnswers(['Q1', 'Q2'], { Q1: ' Oui ', Q2: '' })).toBe('• Q1\n  → Oui');
  });

  it('encode le lien WhatsApp', () => {
    expect(whatsappUrl('a b', false)).toBe('https://wa.me/?text=a%20b');
    expect(whatsappUrl('a b', true)).toBe('whatsapp://send?text=a%20b');
  });
});

describe('début des dernières règles', () => {
  it('prend le premier jour de l’épisode, même si lastPeriodDate est le dernier jour coché', () => {
    const periodDates = [39, 38, 37, 36, 35].map(iso);
    const points = buildWatchPoints({ cycle: { lastPeriodDate: iso(35), cycleLength: 28, periodDates }, now: NOW });
    expect(points[0].id).toBe('late');
    expect(points[0].fr).toMatch(/39 jours/);
  });
  it('garde lastPeriodDate quand elle est plus récente que les jours cochés', () => {
    const points = buildWatchPoints({
      cycle: { lastPeriodDate: iso(10), cycleLength: 28, periodDates: [iso(60), iso(59)] },
      now: NOW,
    });
    expect(points.find((p) => p.id === 'late')).toBeUndefined();
  });
});
