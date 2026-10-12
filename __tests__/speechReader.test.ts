import { createSpeechReader, splitForSpeech } from '../utils/speechReader';

const fakeVoice = () => {
  const spoken: string[] = [];
  let pending: { onDone(): void; onError(): void } | null = null;
  let stops = 0;
  return {
    spoken,
    get stops() {
      return stops;
    },
    finishCurrent: () => {
      const cb = pending;
      pending = null;
      cb?.onDone();
    },
    deps: {
      speak: (text: string, cb: { onDone(): void; onError(): void }) => {
        spoken.push(text);
        pending = cb;
      },
      stop: () => {
        stops += 1;
        // expo-speech signale « stopped », jamais « done », pour une phrase arrêtée.
        pending = null;
      },
    },
  };
};

describe('découpage du texte', () => {
  it('coupe aux fins de phrase et ignore la ponctuation seule', () => {
    expect(splitForSpeech('Titre. Première phrase ! Deuxième ? .  . Troisième')).toEqual([
      'Titre.',
      'Première phrase !',
      'Deuxième ?',
      'Troisième',
    ]);
  });

  it('coupe une phrase trop longue sans dépasser la limite', () => {
    const long = Array.from({ length: 80 }, (_, i) => `mot${i},`).join(' ');
    const chunks = splitForSpeech(long, 100);
    expect(chunks.length).toBeGreaterThan(1);
    chunks.forEach((c) => expect(c.length).toBeLessThanOrEqual(100));
    expect(chunks.join(' ')).toBe(long);
  });
});

describe('pause et reprise', () => {
  const chunks = ['Un.', 'Deux.', 'Trois.'];

  it('reprend à la phrase mise en pause, pas au début', () => {
    const voice = fakeVoice();
    const reader = createSpeechReader(chunks, voice.deps);
    reader.play();
    voice.finishCurrent(); // « Un. » terminé
    expect(voice.spoken).toEqual(['Un.', 'Deux.']);
    reader.pause();
    expect(reader.state).toBe('paused');
    expect(reader.position).toBe(1);
    reader.play();
    expect(voice.spoken).toEqual(['Un.', 'Deux.', 'Deux.']);
    voice.finishCurrent();
    voice.finishCurrent();
    expect(voice.spoken).toEqual(['Un.', 'Deux.', 'Deux.', 'Trois.']);
    expect(reader.state).toBe('idle');
  });

  it('un rappel tardif d’une phrase arrêtée ne fait pas avancer la lecture', () => {
    const voice = fakeVoice();
    let lateDone: (() => void) | null = null;
    const deps = {
      speak: (text: string, cb: { onDone(): void; onError(): void }) => {
        voice.spoken.push(text);
        lateDone = cb.onDone;
      },
      stop: () => {},
    };
    const reader = createSpeechReader(chunks, deps);
    reader.play();
    const stale = lateDone!;
    reader.pause();
    stale();
    expect(reader.position).toBe(0);
    expect(voice.spoken).toEqual(['Un.']);
  });

  it('recommencer repart du début ; la fin signale la lecture terminée', () => {
    const voice = fakeVoice();
    const finished = jest.fn();
    const states: string[] = [];
    const reader = createSpeechReader(chunks, voice.deps, { onFinished: finished, onStateChange: (s) => states.push(s) });
    reader.play();
    voice.finishCurrent();
    reader.pause();
    reader.restart();
    expect(voice.spoken.at(-1)).toBe('Un.');
    voice.finishCurrent();
    voice.finishCurrent();
    voice.finishCurrent();
    expect(finished).toHaveBeenCalledTimes(1);
    expect(states).toEqual(['playing', 'paused', 'playing', 'idle']);
  });

  it('quitter l’écran arrête la voix et oublie la position', () => {
    const voice = fakeVoice();
    const reader = createSpeechReader(chunks, voice.deps);
    reader.play();
    voice.finishCurrent();
    reader.dispose();
    expect(voice.stops).toBe(1);
    expect(reader.position).toBe(0);
    expect(reader.state).toBe('idle');
  });
});
