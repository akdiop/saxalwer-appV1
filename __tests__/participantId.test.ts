import {
  PARTICIPANT_ID_ALPHABET,
  isLegacyParticipantId,
  isParticipantId,
  newParticipantId,
} from '../supabase/functions/_shared/participantId';

describe('identifiants des participantes', () => {
  it('produit un code SW-P- de 4 caractères sans caractère ambigu', () => {
    const taken = new Set<string>();
    for (let i = 0; i < 2000; i++) {
      const id = newParticipantId(taken);
      expect(id).toMatch(/^SW-P-[23456789ABCDEFGHJKMNPQRSTWXYZ]{4}$/);
      expect(id.slice(5)).toMatch(/[A-Z]/);
      expect(isParticipantId(id)).toBe(true);
    }
    expect(taken.size).toBe(2000); // tous uniques
    for (const c of '01ILOUV') expect(PARTICIPANT_ID_ALPHABET).not.toContain(c);
  });

  it('ne reprend jamais un code déjà pris', () => {
    // Générateur truqué : renvoie d'abord le code déjà pris, puis un autre.
    const seq = [[8, 8, 8, 8], [9, 9, 9, 9]];
    let call = 0;
    const fake = (bytes: Uint8Array) => {
      const v = seq[Math.min(call++, seq.length - 1)];
      bytes.fill(0);
      v.forEach((b, i) => (bytes[i] = b));
      return bytes;
    };
    const first = `SW-P-${PARTICIPANT_ID_ALPHABET[8].repeat(4)}`;
    const taken = new Set([first]);
    const id = newParticipantId(taken, fake);
    expect(id).not.toBe(first);
    expect(taken.has(id)).toBe(true);
  });

  it('refuse un code tout en chiffres, qui ressemblerait à l’ancien format', () => {
    const digits = [0, 1, 2, 3]; // « 2345 »
    let call = 0;
    const fake = (bytes: Uint8Array) => {
      bytes.fill(0);
      (call++ === 0 ? digits : [10, 11, 12, 13]).forEach((b, i) => (bytes[i] = b));
      return bytes;
    };
    expect(newParticipantId(new Set(), fake)).toBe('SW-P-CDEF');
    expect(isParticipantId('SW-P-2345')).toBe(false);
  });

  it('reconnaît les anciens identifiants séquentiels', () => {
    for (const old of ['SW-P-0001', 'SW-P-0002', 'SW-P-0003']) {
      expect(isLegacyParticipantId(old)).toBe(true);
      expect(isParticipantId(old)).toBe(false);
    }
    expect(isParticipantId(' sw-p-7k3q ')).toBe(true);
    expect(isParticipantId('')).toBe(false);
  });
});
