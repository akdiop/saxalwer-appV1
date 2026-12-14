import { readFileSync } from 'fs';
import { join } from 'path';

import {
  THEMATIC_ROOMS,
  communityAudienceForAge,
  isRoomAllowed,
  roomsForAudience,
} from '../../data/community';

const root = join(__dirname, '..', '..');
const read = (path: string) => readFileSync(join(root, path), 'utf8');

describe('cloisonnement par âge de la communauté', () => {
  it('réserve les salons ados aux 15-17 ans et ne donne aucun salon sans âge déclaré', () => {
    expect(communityAudienceForAge('15-17')).toBe('teen');
    expect(communityAudienceForAge(null)).toBe('none');
    expect(communityAudienceForAge(undefined)).toBe('none');
    expect(communityAudienceForAge('')).toBe('none');
    expect(communityAudienceForAge('12-14')).toBe('none');
    expect(roomsForAudience('none')).toEqual([]);
    expect(roomsForAudience('banned')).toEqual([]);
    expect(isRoomAllowed('ados-soutien', 'none')).toBe(false);
    expect(isRoomAllowed('soutien', 'banned')).toBe(false);
  });

  it('reconnaît les tranches adultes', () => {
    for (const age of ['18-24', '25-34', '35-49', '50+']) {
      expect(communityAudienceForAge(age)).toBe('adult');
    }
  });

  it('sépare strictement les salons ados et adultes', () => {
    const teen = roomsForAudience('teen').map((room) => room.id);
    const adult = roomsForAudience('adult').map((room) => room.id);
    expect(teen.length).toBeGreaterThan(0);
    expect(adult.length).toBeGreaterThan(0);
    expect(teen.filter((id) => adult.includes(id))).toEqual([]);
    expect(teen.length + adult.length).toBe(THEMATIC_ROOMS.length);
    expect(isRoomAllowed('soutien', 'teen')).toBe(false);
    expect(isRoomAllowed('ados-soutien', 'adult')).toBe(false);
    expect(isRoomAllowed('ados-soutien', 'teen')).toBe(true);
    expect(isRoomAllowed('inconnu', 'adult')).toBe(false);
  });

  it('déclare les mêmes salons et audiences que la migration', () => {
    const migration = read('supabase/migrations/20261211090000_secure_community_anonymity_and_age.sql');
    for (const room of THEMATIC_ROOMS) {
      expect(migration).toContain(`('${room.id}', '${room.audience}')`);
    }
  });
});

describe('anonymat des autrices', () => {
  it('la fonction community ne lit ni ne renvoie participant_key', () => {
    const source = read('supabase/functions/community/index.ts')
      .split('\n')
      .filter((line) => !line.trim().startsWith('//'))
      .join('\n');
    expect(source).not.toMatch(/participant_key|participantKey/);
    // Écriture uniquement via les RPC (pas de REST direct sur les tables).
    expect(source).not.toMatch(/\/rest\/v1\/community_/);
  });

  it('le client n’accède pas directement aux tables community_*', () => {
    const client = read('utils/communityApi.ts');
    expect(client).not.toMatch(/\.from\(\s*['"]community_/);
    expect(client).not.toMatch(/participantKey/);
    // Ni identifiant ni pseudonyme envoyés avec un message.
    const start = client.indexOf('const sendRemoteMessage');
    const sendRemote = client.slice(start, client.indexOf('\n};', start));
    expect(start).toBeGreaterThan(-1);
    expect(sendRemote).not.toMatch(/userName|userId/);
  });
});
