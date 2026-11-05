import { EMERGENCY_CONTACTS } from '../data/emergencyContacts';

describe('numéros d’urgence (data/emergencyContacts)', () => {
  const numbers = EMERGENCY_CONTACTS.map((c) => c.number);

  it.each(['1515', '18', '17', '123', '116'])('contient le %s', (number) => {
    expect(numbers).toContain(number);
  });

  it('mentionne le 800 00 20 20 de la gendarmerie en FR et en WO', () => {
    const gendarmerie = EMERGENCY_CONTACTS.find((c) => c.number === '123');
    expect(gendarmerie).toBeDefined();
    expect(gendarmerie!.descFr).toContain('800 00 20 20');
    expect(gendarmerie!.descWo).toContain('800 00 20 20');
  });

  it('n’a pas de doublon de numéro (clé de liste)', () => {
    expect(new Set(numbers).size).toBe(numbers.length);
  });

  it.each(EMERGENCY_CONTACTS.map((c) => [c.number, c]))('%s : lien tel: bien formé', (_n, contact) => {
    expect(contact.tel).toMatch(/^tel:\d+$/);
    expect(contact.tel).toBe(`tel:${contact.number.replace(/\s/g, '')}`);
  });

  it.each(EMERGENCY_CONTACTS.map((c) => [c.number, c]))('%s : libellés FR et WO non vides', (_n, contact) => {
    for (const value of [contact.name, contact.nameWo, contact.descFr, contact.descWo]) {
      expect(typeof value).toBe('string');
      expect(value.trim().length).toBeGreaterThan(0);
    }
  });
});
