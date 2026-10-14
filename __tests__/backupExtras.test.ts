import { buildBackupPayload, consultationNotesOnly, parseBackupExtras, parseBackupPayload } from '../utils/dataBackup';
import { addNote, addReflection, buildConsultationNote, buildReflection, EMPTY_JOURNAL } from '../utils/consultationJournal';
import {
  MAX_EXPORTED_NOTE_BYTES,
  MAX_RESTORED_NOTE_BASE64,
  collectVoiceNoteNames,
  isVoiceNoteName,
  selectNotesForBackup,
} from '../utils/voiceNoteNames';

const NOW = new Date(2026, 9, 14).getTime();

describe('sauvegarde : Ma consultation et notes vocales', () => {
  const note = buildConsultationNote({ date: '2026-10-10', whatWasSaid: 'Repos', questionsAsked: [], voiceNotes: ['vn_2_a.m4a'] }, NOW);
  const journal = addReflection(addNote(EMPTY_JOURNAL, note), buildReflection({ kind: 'did_not_go', barriers: ['partner'] }, NOW));

  it('les barrières aux soins ne sortent jamais dans une sauvegarde', () => {
    const payload = buildBackupPayload({ language: 'fr' }, { consultationJournal: consultationNotesOnly(journal), voiceNotes: {} });
    expect(JSON.stringify(payload)).not.toContain('partner');
    expect(payload.extras?.consultationJournal?.notes).toHaveLength(1);
    // Même un fichier trafiqué ne réinjecte pas de barrières.
    const forged = { ...payload, extras: { consultationJournal: journal } };
    expect(parseBackupExtras(JSON.parse(JSON.stringify(forged))).consultationJournal?.reflections).toEqual([]);
  });

  it('relit l’audio en rejetant les noms de fichiers dangereux', () => {
    const raw = {
      app: 'saxalwer-backup',
      version: 2,
      data: {},
      extras: { voiceNotes: { 'vn_1_a.m4a': 'QUJD', '../../evil.m4a': 'QUJD', 'x.exe': 'QUJD', 'vn_3_b.m4a': 42 } },
    };
    expect(parseBackupExtras(raw).voiceNotes).toEqual({ 'vn_1_a.m4a': 'QUJD' });
  });

  it('une sauvegarde de version 1 (sans extras) reste lisible', () => {
    const v1 = { app: 'saxalwer-backup', version: 1, exportedAt: '2026-01-01', data: { language: 'wo' } };
    expect(parseBackupPayload(v1)).toEqual({ language: 'wo' });
    expect(parseBackupExtras(v1)).toEqual({ consultationJournal: null, voiceNotes: {} });
  });

  it('rassemble les notes vocales du journal et de la consultation sans doublon', () => {
    const names = collectVoiceNoteNames(
      [{ voiceNotes: ['vn_1_a.m4a', 'bad/../x.m4a'] }, {}],
      [{ voiceNotes: ['vn_1_a.m4a', 'vn_2_b.m4a'] }]
    );
    expect(names.sort()).toEqual(['vn_1_a.m4a', 'vn_2_b.m4a']);
    expect(isVoiceNoteName('vn_1_a.m4a')).toBe(true);
  });

  it('n’exporte jamais une note que la restauration rejetterait', () => {
    const big = Math.floor((MAX_RESTORED_NOTE_BASE64 * 3) / 4);
    const { included, skipped } = selectNotesForBackup([
      { name: 'vn_1_a.m4a', size: big },
      { name: 'vn_2_b.m4a', size: 1000 },
    ]);
    expect(included).toEqual(['vn_2_b.m4a']);
    expect(skipped).toEqual(['vn_1_a.m4a']);
    expect(Math.ceil((MAX_EXPORTED_NOTE_BYTES * 4) / 3)).toBeLessThanOrEqual(MAX_RESTORED_NOTE_BASE64);
  });

  it('respecte le plafond en gardant les notes les plus récentes', () => {
    const { included, skipped } = selectNotesForBackup(
      [
        { name: 'vn_100_a.m4a', size: 6 },
        { name: 'vn_300_c.m4a', size: 6 },
        { name: 'vn_200_b.m4a', size: 6 },
        { name: 'vn_400_d.m4a', size: 0 },
      ],
      12
    );
    expect(included).toEqual(['vn_300_c.m4a', 'vn_200_b.m4a']);
    expect(skipped).toEqual(['vn_100_a.m4a']);
  });
});
