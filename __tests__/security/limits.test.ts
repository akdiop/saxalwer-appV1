import { LIMITS, layeredRules, withinAll } from '../../supabase/functions/_shared/limits';

const counter = () => {
  const used = new Map<string, number>();
  const check = async (key: string, limit: number) => {
    const n = (used.get(key) ?? 0) + 1;
    used.set(key, n);
    return n <= limit;
  };
  return { used, check };
};

describe('quotas superposés', () => {
  it('garde les clés par session existantes et ajoute IP et global', () => {
    expect(layeredRules('chat-assistant', { userId: 'u1', ip: '41.82.0.1' }).map((r) => r.key)).toEqual([
      'chat-assistant:user:u1',
      'chat-assistant:ip:41.82.0.1',
      'chat-assistant:global',
    ]);
    expect(layeredRules('datalab-ingest', { userId: 'u1', ip: 'x' }, { includeUser: false }).map((r) => r.scope)).toEqual(['ip', 'global']);
  });

  it('de nouvelles sessions anonymes ne contournent pas le quota par IP', async () => {
    const { check } = counter();
    const results: boolean[] = [];
    // 150 requêtes depuis la même IP, chacune avec une nouvelle session.
    for (let i = 0; i < 150; i += 1) {
      const r = await withinAll(layeredRules('chat-assistant', { userId: `anon-${i}`, ip: '41.82.0.1' }), check);
      results.push(r.ok);
    }
    expect(results.filter(Boolean)).toHaveLength(LIMITS['chat-assistant'].perIp.limit);
  });

  it('le plafond global borne le coût, toutes IP confondues', async () => {
    const { check } = counter();
    let accepted = 0;
    for (let i = 0; i < 1200; i += 1) {
      const r = await withinAll(layeredRules('transcribe-audio', { userId: `u${i}`, ip: `ip-${i}` }), check);
      if (r.ok) accepted += 1;
      else expect(r.scope).toBe('global');
    }
    expect(accepted).toBe(LIMITS['transcribe-audio'].globalPerDay);
  });

  it('s’arrête au premier quota dépassé sans consommer les suivants', async () => {
    const { used, check } = counter();
    for (let i = 0; i < 25; i += 1) await withinAll(layeredRules('chat-assistant', { userId: 'u1', ip: 'a' }), check);
    expect(used.get('chat-assistant:user:u1')).toBe(25);
    expect(used.get('chat-assistant:ip:a')).toBe(20);
  });
});
