import React from 'react';

import {
  CONSULTATION_JOURNAL_KEY,
  EMPTY_JOURNAL,
  addNote,
  addReflection,
  buildConsultationNote,
  buildReflection,
  parseJournal,
  removeEntry,
  type ConsultationJournal,
  type ConsultationNote,
  type CareReflection,
} from '../utils/consultationJournal';
import { secureStorage } from '../utils/secureStorage';

// Plusieurs écrans peuvent garder le journal ouvert en même temps (la fiche
// à montrer reste montée sur la page article). Chaque écriture prévient les
// autres instances, pour qu'aucune ne réécrive ensuite une copie périmée.
const listeners = new Set<(journal: ConsultationJournal) => void>();

/** Journal « Ma consultation », lu et enregistré dans le stockage chiffré. */
export function useConsultationJournal() {
  const [journal, setJournal] = React.useState<ConsultationJournal>(EMPTY_JOURNAL);
  const [ready, setReady] = React.useState(false);
  const journalRef = React.useRef(journal);

  React.useEffect(() => {
    let active = true;
    secureStorage
      .getJSON<unknown>(CONSULTATION_JOURNAL_KEY)
      .catch(() => null)
      .then((raw) => {
        if (!active) return;
        const loaded = parseJournal(raw);
        journalRef.current = loaded;
        setJournal(loaded);
        setReady(true);
      });
    const listener = (next: ConsultationJournal) => {
      journalRef.current = next;
      setJournal(next);
    };
    listeners.add(listener);
    return () => {
      active = false;
      listeners.delete(listener);
    };
  }, []);

  const commit = React.useCallback((next: ConsultationJournal) => {
    listeners.forEach((listener) => listener(next));
    secureStorage.setJSON(CONSULTATION_JOURNAL_KEY, next).catch((error) => {
      console.error('Failed to save consultation journal', error);
    });
  }, []);

  const saveReflection = React.useCallback(
    (input: Pick<CareReflection, 'kind' | 'barriers' | 'note'>) => {
      const reflection = buildReflection(input);
      commit(addReflection(journalRef.current, reflection));
      return reflection;
    },
    [commit]
  );

  const saveNote = React.useCallback(
    (input: Omit<ConsultationNote, 'id' | 'createdAt'>) => {
      const note = buildConsultationNote(input);
      commit(addNote(journalRef.current, note));
      return note;
    },
    [commit]
  );

  const remove = React.useCallback((id: string) => commit(removeEntry(journalRef.current, id)), [commit]);

  const setNoteVoiceNotes = React.useCallback(
    (id: string, names: string[]) =>
      commit({
        ...journalRef.current,
        notes: journalRef.current.notes.map((n) => (n.id === id ? { ...n, voiceNotes: names.length ? names : undefined } : n)),
      }),
    [commit]
  );

  return { journal, ready, saveReflection, saveNote, remove, setNoteVoiceNotes };
}
