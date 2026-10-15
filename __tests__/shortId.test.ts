import { shortUserId } from '../utils/shortId';

describe('shortUserId', () => {
  it('garde les 8 premiers caractères de l’UUID, au format SW-U-', () => {
    expect(shortUserId('ca4a5fcf-ca6b-4055-b0ad-fd09ff7870c1')).toBe('SW-U-CA4A5FCF');
  });
});
