import {
  field,
  isTrustedCaller,
  parseInsertWebhook,
  replyAddress,
} from '../../supabase/functions/notify-new-entry/logic';

const KEY = 'service-role-key-abcdef';

describe('notify-new-entry : appelant de confiance', () => {
  it('accepte la clé service_role des déclencheurs, ou le secret dédié', () => {
    expect(isTrustedCaller({ bearer: KEY, serviceRoleKey: KEY, headerSecret: '', webhookSecret: '' })).toBe(true);
    expect(isTrustedCaller({ bearer: '', serviceRoleKey: KEY, headerSecret: 's3cret', webhookSecret: 's3cret' })).toBe(true);
  });

  it('refuse un appel public (clé anonyme, rien, secret vide)', () => {
    expect(isTrustedCaller({ bearer: 'anon-key', serviceRoleKey: KEY, headerSecret: '', webhookSecret: '' })).toBe(false);
    expect(isTrustedCaller({ bearer: '', serviceRoleKey: KEY, headerSecret: '', webhookSecret: '' })).toBe(false);
    // Secret non configuré côté serveur : une valeur vide ne doit jamais correspondre.
    expect(isTrustedCaller({ bearer: '', serviceRoleKey: '', headerSecret: '', webhookSecret: '' })).toBe(false);
  });
});

describe('notify-new-entry : forme du webhook', () => {
  const ok = { type: 'INSERT', schema: 'public', table: 'contact_messages', record: { email: 'a@b.sn' } };

  it('accepte un webhook d’insertion sur une table connue', () => {
    expect(parseInsertWebhook(ok)).toEqual({ table: 'contact_messages', record: { email: 'a@b.sn' } });
  });

  it.each([
    ['table inconnue', { ...ok, table: 'profiles' }],
    ['mise à jour', { ...ok, type: 'UPDATE' }],
    ['autre schéma', { ...ok, schema: 'auth' }],
    ['sans enregistrement', { ...ok, record: null }],
    ['enregistrement tableau', { ...ok, record: [] }],
    ['corps libre', { record: { email: 'victime@x.com' }, table: 'contact_messages' }],
  ])('refuse : %s', (_label, body) => {
    expect(parseInsertWebhook(body)).toBeNull();
  });
});

describe('notify-new-entry : contenu', () => {
  it('n’accepte qu’une adresse de réponse unique et valide', () => {
    expect(replyAddress(' Awa@Example.SN ')).toBe('awa@example.sn');
    expect(replyAddress('a@b.sn, c@d.sn')).toBeNull();
    expect(replyAddress('a@b.sn\nBcc: x@y.z')).toBeNull();
    expect(replyAddress('771234567')).toBeNull();
    expect(replyAddress(42)).toBeNull();
  });

  it('borne la longueur et retire les caractères de contrôle', () => {
    expect(field('a\u0000b\u0007c')).toBe('abc');
    expect(field('x'.repeat(50), 10)).toBe('x'.repeat(10));
    expect(field(['fr', 'wo'])).toBe('fr, wo');
    expect(field('')).toBe('Non renseigné');
    expect(field(null)).toBe('Non renseigné');
  });
});
