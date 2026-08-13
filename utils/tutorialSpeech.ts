import { speak, stopSpeech } from './speech';

export function speakTutorialStep(enabled: boolean, title: string, description: string) {
  if (!enabled) {
    return;
  }

  stopSpeech();
  speak(`${title}. ${description}`, {
    pitch: 1,
    rate: 0.95,
  });
}

export function stopTutorialSpeech() {
  stopSpeech();
}
