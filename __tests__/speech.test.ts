const mockSpeak = jest.fn();
const mockStop = jest.fn();
let resolveVoices: (voices: unknown[]) => void = () => {};

jest.mock('expo-speech', () => ({
  speak: (...args: unknown[]) => mockSpeak(...args),
  stop: () => mockStop(),
  getAvailableVoicesAsync: () => new Promise((resolve) => (resolveVoices = resolve)),
  VoiceQuality: { Enhanced: 'Enhanced', Default: 'Default' },
}));

import { speak, stopSpeech } from '../utils/speech';

describe('lecture vocale annulable', () => {
  it('une phrase demandée puis arrêtée pendant la recherche de voix ne démarre pas', async () => {
    const onStopped = jest.fn();
    speak('Bonjour.', { onStopped });
    stopSpeech();
    resolveVoices([{ identifier: 'fr', name: 'Fr', language: 'fr-FR', quality: 'Default' }]);
    await new Promise((r) => setTimeout(r, 0));
    expect(mockSpeak).not.toHaveBeenCalled();
    expect(onStopped).toHaveBeenCalledTimes(1);
  });

  it('une phrase demandée après l’arrêt est bien lue', async () => {
    stopSpeech();
    speak('Reprise.');
    await new Promise((r) => setTimeout(r, 0));
    expect(mockSpeak).toHaveBeenCalledWith('Reprise.', expect.objectContaining({ language: 'fr-FR' }));
  });
});
