import {
  DEFAULT_REPLY,
  extractCompleteAnswer,
  fallbackReply,
  parseModelJson,
  replyFromModelContent,
} from '../supabase/functions/chat-assistant/reply';

const ids = new Set([1, 2]);
const valid = JSON.stringify({
  answer: 'Ci Cees, mën nga dem Hôpital Régional bi.',
  topic: 'orientation',
  severity: 'consultation',
  articleIds: [1, 99],
  locationTags: ['Gynecologie'],
  referToProfessional: true,
  followUpOptions: [{ fr: 'Voir les centres', wo: 'Xool bérébu faju yi' }],
});

describe('replyFromModelContent', () => {
  it('lit un JSON valide', () => {
    const { reply, outcome } = replyFromModelContent(valid, ids, 'wo');
    expect(outcome).toBe('parsed');
    expect(reply.answer).toBe('Ci Cees, mën nga dem Hôpital Régional bi.');
    expect(reply.articleIds).toEqual([1]);
  });

  it('lit un JSON entouré de texte ou de clôtures markdown', () => {
    expect(replyFromModelContent('```json\n' + valid + '\n```', ids, 'wo').outcome).toBe('parsed');
    expect(replyFromModelContent('Voici : ' + valid, ids, 'wo').outcome).toBe('parsed');
  });

  it("garde le texte de la réponse quand le JSON est tronqué après \"answer\"", () => {
    const truncated = '{"answer":"Ci Cees am na ay bérébu faju.","topic":"orient';
    const { reply, outcome } = replyFromModelContent(truncated, ids, 'wo');
    expect(outcome).toBe('salvaged');
    expect(reply.answer).toBe('Ci Cees am na ay bérébu faju.');
    expect(reply.followUpOptions.length).toBeGreaterThan(0);
  });

  it('répond en wolof quand rien n’est exploitable et que la conversation est en wolof', () => {
    const { reply, outcome } = replyFromModelContent('{"answer":"Ci Cees am', ids, 'wo');
    expect(outcome).toBe('fallback');
    expect(reply.answer).toBe(fallbackReply('wo').answer);
    expect(reply.answer).not.toBe(DEFAULT_REPLY.answer);
  });

  it('garde le repli français pour une conversation en français', () => {
    expect(replyFromModelContent('', ids, 'fr').reply).toBe(DEFAULT_REPLY);
    expect(replyFromModelContent(undefined, ids, 'fr').outcome).toBe('fallback');
  });

  it('repli wolof aussi quand le JSON est valide mais sans réponse', () => {
    const { reply } = replyFromModelContent('{"answer":""}', ids, 'wo');
    expect(reply.answer).toBe(fallbackReply('wo').answer);
  });
});

describe('helpers', () => {
  it('parseModelJson renvoie null sur du texte libre', () => {
    expect(parseModelJson('pas de json')).toBeNull();
  });

  it('extractCompleteAnswer gère les guillemets échappés et refuse une réponse coupée', () => {
    expect(extractCompleteAnswer('{"answer":"Il dit \\"waaw\\" rekk."')).toBe('Il dit "waaw" rekk.');
    expect(extractCompleteAnswer('{"answer":"Ci Cees am')).toBe('');
  });
});
