/**
 * Lecture vocale avec pause et reprise.
 *
 * expo-speech ne sait mettre en pause que sur iOS : sur Android, arrêter la
 * voix revient à tout perdre, et la lecture repartait du début. On découpe
 * donc le texte en phrases et on lit phrase par phrase. Mettre en pause arrête
 * la phrase en cours et retient sa position : la reprise repart au début de
 * cette phrase, sur toutes les plateformes. Le découpage évite aussi la
 * limite de longueur de la synthèse vocale Android (environ 4 000 caractères).
 *
 * Logique pure (la voix est injectée), testée dans __tests__/speechReader.test.ts.
 */

const MAX_CHUNK = 280;

/** Découpe un texte en morceaux lisibles (phrases, puis virgules si trop long). */
export function splitForSpeech(text: string, max = MAX_CHUNK): string[] {
  const sentences = text
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?;:])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0 && /[\p{L}\p{N}]/u.test(s));

  const chunks: string[] = [];
  for (const sentence of sentences) {
    if (sentence.length <= max) {
      chunks.push(sentence);
      continue;
    }
    // Phrase trop longue : on coupe aux virgules, puis aux espaces.
    let current = '';
    for (const part of sentence.split(/(?<=,)\s+|\s+/)) {
      if (current && (current + ' ' + part).length > max) {
        chunks.push(current);
        current = part;
      } else {
        current = current ? `${current} ${part}` : part;
      }
    }
    if (current) chunks.push(current);
  }
  return chunks;
}

export type ReaderState = 'idle' | 'playing' | 'paused';

export interface SpeechReaderDeps {
  speak(text: string, callbacks: { onDone(): void; onError(): void }): void;
  stop(): void;
}

export interface SpeechReader {
  /** Lance la lecture, ou la reprend là où elle a été mise en pause. */
  play(): void;
  /** Met en pause en retenant la phrase en cours. */
  pause(): void;
  /** Reprend depuis le début. */
  restart(): void;
  /** Arrête et oublie la position (sortie de l'écran). */
  dispose(): void;
  readonly state: ReaderState;
  readonly position: number;
}

export function createSpeechReader(
  chunks: string[],
  deps: SpeechReaderDeps,
  events: { onStateChange?(state: ReaderState): void; onFinished?(): void } = {}
): SpeechReader {
  let index = 0;
  let state: ReaderState = 'idle';
  // Chaque lecture lancée reçoit un jeton : les rappels d'une phrase arrêtée
  // (pause, recommencer) sont ignorés, sinon ils feraient avancer la lecture.
  let token = 0;

  const setState = (next: ReaderState) => {
    if (state !== next) {
      state = next;
      events.onStateChange?.(next);
    }
  };

  const speakCurrent = () => {
    if (index >= chunks.length) {
      index = 0;
      setState('idle');
      events.onFinished?.();
      return;
    }
    const mine = ++token;
    deps.speak(chunks[index], {
      onDone: () => {
        if (mine !== token || state !== 'playing') return;
        index += 1;
        speakCurrent();
      },
      onError: () => {
        if (mine !== token) return;
        setState('paused');
      },
    });
  };

  return {
    play() {
      if (state === 'playing' || chunks.length === 0) return;
      setState('playing');
      speakCurrent();
    },
    pause() {
      if (state !== 'playing') return;
      token += 1;
      deps.stop();
      setState('paused');
    },
    restart() {
      token += 1;
      deps.stop();
      index = 0;
      setState('playing');
      speakCurrent();
    },
    dispose() {
      token += 1;
      deps.stop();
      index = 0;
      setState('idle');
    },
    get state() {
      return state;
    },
    get position() {
      return index;
    },
  };
}
