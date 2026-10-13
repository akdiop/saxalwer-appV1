import { scrubBreadcrumb, scrubEvent, scrubText, scrubUrl } from '../../lib/sentryScrub';

describe('filtrage Sentry', () => {
  it('masque e-mails, numéros, identifiants et jetons dans les messages', () => {
    const text = scrubText(
      'Échec pour awa.diop@example.sn (+221 77 123 45 67) id 3f2b8c1e-1d2a-4c3b-9e8f-0a1b2c3d4e5f jeton eyJhbGciOi.eyJzdWIiOi.c2lnbmF0dXJl'
    );
    expect(text).not.toMatch(/awa|77 123|3f2b8c1e|eyJ/);
    expect(text).toContain('[email]');
    expect(text).toContain('[numéro]');
  });

  it('retire requête et identifiants des adresses', () => {
    expect(scrubUrl('https://x.supabase.co/rest/v1/journal_entries?user_id=eq.abc&select=*')).toBe(
      'https://x.supabase.co/rest/v1/journal_entries'
    );
    expect(scrubUrl('/article/124#fin')).toBe('/article/[n]');
  });

  it('supprime console et interactions ; garde navigation et réseau nettoyés', () => {
    expect(scrubBreadcrumb({ category: 'console', message: 'symptômes: douleurs' })).toBeNull();
    expect(scrubBreadcrumb({ category: 'ui.click', message: 'Bouton « J’ai été agressée »' })).toBeNull();
    expect(scrubBreadcrumb({ category: 'touch', message: 'Envoyer' })).toBeNull();
    expect(scrubBreadcrumb({ category: 'navigation', data: { from: '/chat?q=grossesse', to: '/article/12' } })).toEqual({
      category: 'navigation',
      message: undefined,
      data: { from: '/chat', to: '/article/[n]' },
    });
    expect(
      scrubBreadcrumb({ category: 'fetch', data: { url: 'https://api/x?email=a@b.co', method: 'POST', status_code: 500, body: '{"message":"secret"}' } })
    ).toEqual({ category: 'fetch', message: undefined, data: { url: 'https://api/x', method: 'POST', status_code: 500 } });
    expect(scrubBreadcrumb({ category: 'custom', message: 'texte libre' })).toBeNull();
  });

  it('ne garde que pile d’appels et contexte technique', () => {
    const event = scrubEvent({
      message: 'Erreur pour 771234567',
      request: { url: 'https://x', data: 'secret' },
      user: { id: 'u1', ip_address: '1.2.3.4' },
      server_name: 'iPhone de Fatou',
      exception: {
        values: [
          {
            type: 'TypeError',
            value: 'Cannot read journal of awa@x.sn',
            stacktrace: { frames: [{ filename: 'app.js', vars: { note: 'intime' }, context_line: 'const note = "intime"' }] },
          },
        ],
      },
      breadcrumbs: [{ category: 'console', message: 'x' }, { category: 'navigation', data: { to: '/profil' } }],
      extra: { componentStack: 'in Journal', note: 'contenu du journal' },
      contexts: { os: { name: 'iOS' }, device: { name: 'iPhone de Fatou', model: 'iPhone15' }, state: { journal: 'x' } },
      tags: { platform: 'ios' },
    });
    expect(event.request).toBeUndefined();
    expect(event.user).toBeUndefined();
    expect(event.server_name).toBeUndefined();
    expect(event.message).toBe('Erreur pour [numéro]');
    expect(event.exception?.values?.[0].value).toBe('Cannot read journal of [email]');
    expect(event.exception?.values?.[0].stacktrace?.frames).toEqual([{ filename: 'app.js' }]);
    expect(event.breadcrumbs).toEqual([{ category: 'navigation', message: undefined, data: { to: '/profil' } }]);
    expect(event.extra).toEqual({ componentStack: 'in Journal' });
    expect(event.contexts).toEqual({ os: { name: 'iOS' }, device: { model: 'iPhone15' } });
    expect(JSON.stringify(event)).not.toMatch(/Fatou|intime|contenu du journal|awa/);
  });
});
