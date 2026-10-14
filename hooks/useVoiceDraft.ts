import React from 'react';

import { deleteVoiceNote } from '../utils/voiceNotes';

/**
 * Notes vocales d'un brouillon (nouvelle entrée ou modification) : les
 * fichiers retirés ne sont supprimés qu'à l'enregistrement, et ceux d'un
 * brouillon abandonné (annulation ou écran quitté) ne restent pas orphelins.
 */
export function useVoiceDraft() {
  const [names, setNames] = React.useState<string[]>([]);
  const [original, setOriginal] = React.useState<string[]>([]);
  const [removed, setRemoved] = React.useState<string[]>([]);
  const latest = React.useRef({ names, original, removed });
  latest.current = { names, original, removed };

  const onChange = React.useCallback((next: string[]) => {
    setRemoved((prev) => [...prev, ...latest.current.names.filter((n) => !next.includes(n))]);
    setNames(next);
  }, []);

  /** Démarre un brouillon, vide ou à partir d'une entrée existante. */
  const start = React.useCallback((initial: string[] = []) => {
    setNames(initial);
    setOriginal(initial);
    setRemoved([]);
  }, []);

  /** À l'enregistrement : les notes retirées disparaissent pour de bon. */
  const commit = React.useCallback(() => {
    latest.current.removed.forEach(deleteVoiceNote);
    start([]);
  }, [start]);

  /** Abandon : seules les notes déjà enregistrées avant ce brouillon sont gardées. */
  const abandon = React.useCallback(() => {
    const { names: current, original: kept, removed: dropped } = latest.current;
    [...current, ...dropped].filter((n) => !kept.includes(n)).forEach(deleteVoiceNote);
    start([]);
  }, [start]);

  React.useEffect(
    () => () => {
      const { names: current, original: kept, removed: dropped } = latest.current;
      [...current, ...dropped].filter((n) => !kept.includes(n)).forEach(deleteVoiceNote);
    },
    []
  );

  return { names, onChange, start, commit, abandon };
}
