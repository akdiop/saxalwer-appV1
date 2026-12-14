/**
 * Salutations et remerciements seuls (« Bonjour », « merci », « nanga def »)
 * : l'Assistant répond avec naturel, sans passer par l'assistante distante ni
 * tomber sur la réponse de secours. Logique pure, testée par Jest.
 */
export type SmallTalk = 'greeting' | 'thanks' | 'bye';

const normalize = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z' ]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const GREETINGS = [
  'bonjour', 'bonsoir', 'salut', 'slt', 'coucou', 'hello', 'hi', 'hey', 'bjr', 'cc',
  'salam', 'salamalekum', 'salamaleikum', 'salam aleykoum', 'salam alaykoum', 'assalamu alaykum',
  'asalaa maalekum', 'salaamaalekum', 'nanga def', 'na nga def', 'naka nga def', 'jamm nga am',
];
const THANKS = ['merci', 'merci beaucoup', 'merci bcp', 'jerejef', 'jerejef', 'jaajef', 'thanks', 'thank you'];
const BYES = ['au revoir', 'a bientot', 'bye', 'ba beneen', 'ba ci kanam', 'bonne nuit', 'bonne soiree'];

// Mots d'accompagnement tolérés autour de la formule (« bonjour madame »).
const FILLERS = new Set(['madame', 'mademoiselle', 'docteur', 'toi', 'a', 'vous', 'tout', 'le', 'monde', 'ca', 'va', 'saxalwer', 'assistant', 'assistante', 'et', 'oui', 'ok', 'daal', 'yow']);

const matches = (text: string, phrases: string[]) =>
  phrases.some((phrase) => {
    if (!text.startsWith(phrase)) return false;
    const rest = text.slice(phrase.length).trim();
    return rest === '' || rest.split(' ').every((word) => FILLERS.has(word));
  });

export const detectSmallTalk = (raw: string): SmallTalk | null => {
  const text = normalize(raw);
  if (!text || text.split(' ').length > 5) return null;
  if (matches(text, THANKS)) return 'thanks';
  if (matches(text, BYES)) return 'bye';
  if (matches(text, GREETINGS)) return 'greeting';
  return null;
};

export const smallTalkReply = (kind: SmallTalk, wo: boolean, firstName?: string): string => {
  const name = firstName ? ` ${firstName}` : '';
  switch (kind) {
    case 'greeting':
      return wo
        ? `Salaam${name} ! Naka nga def ? Wax ma li la indi tey : ab laaj, lu ngay yëg, walla ab mbir mu nga bëgg a xam. Lépp ci sutura lay des.`
        : `Bonjour${name} ! Comment vas-tu ? Dis-moi ce qui t'amène aujourd'hui : une question, quelque chose que tu ressens, ou un sujet que tu veux comprendre. Tout reste confidentiel.`;
    case 'thanks':
      return wo
        ? 'Ak bég ! Bu amee beneen laaj, maa ngi fi.'
        : "Avec plaisir ! Si tu as une autre question, je suis là.";
    case 'bye':
      return wo
        ? 'Ba beneen yoon ! Toppatool sa bopp, te dellusil saa su la neexee.'
        : "À bientôt ! Prends soin de toi, et reviens quand tu veux.";
  }
};
