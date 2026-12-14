/**
 * Réseau de confiance : jusqu'à trois proches choisis, joignables en un geste.
 * Stockage chiffré sur l'appareil (hooks/useSecureCollection.ts), jamais
 * transmis. Logique pure, testée par Jest.
 */

export const TRUSTED_CONTACTS_KEY = 'saxalwer_trusted_contacts';
export const MAX_TRUSTED_CONTACTS = 3;

export interface TrustedContact {
  id: string;
  name: string;
  phone: string;
  relation?: string;
}

/** Garde chiffres, espaces et un « + » initial ; renvoie null si trop court. */
export const normalizePhone = (raw: string): string | null => {
  const trimmed = raw.trim();
  const plus = trimmed.startsWith('+') ? '+' : '';
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 7 || digits.length > 15) return null;
  return plus + digits;
};

export const buildContact = (
  input: { name: string; phone: string; relation?: string },
  now: number = Date.now()
): TrustedContact | null => {
  const name = input.name.trim().slice(0, 60);
  const phone = normalizePhone(input.phone);
  if (!name || !phone) return null;
  const relation = input.relation?.trim().slice(0, 40) || undefined;
  return { id: `contact_${now}_${Math.random().toString(36).slice(2, 8)}`, name, phone, relation };
};

export const addContact = (list: TrustedContact[], contact: TrustedContact): TrustedContact[] =>
  list.length >= MAX_TRUSTED_CONTACTS ? list : [...list, contact];

export const telUrl = (contact: TrustedContact) => `tel:${contact.phone}`;

/** Message neutre : ne dit rien de la raison de l'appel. */
export const smsUrl = (contact: TrustedContact, wo: boolean, ios: boolean) => {
  const body = encodeURIComponent(
    wo ? 'Salaam, ndax mën nga ma woo bu nga amee jot ?' : 'Coucou, tu peux me rappeler quand tu as un moment ?'
  );
  return `sms:${contact.phone}${ios ? '&' : '?'}body=${body}`;
};

export const parseContacts = (raw: unknown): TrustedContact[] =>
  Array.isArray(raw)
    ? raw
        .filter(
          (c): c is TrustedContact =>
            Boolean(c) && typeof c.id === 'string' && typeof c.name === 'string' && typeof c.phone === 'string'
        )
        .filter((c) => normalizePhone(c.phone) !== null)
        .slice(0, MAX_TRUSTED_CONTACTS)
        .map((c) => ({ id: c.id, name: c.name.slice(0, 60), phone: normalizePhone(c.phone) as string, relation: typeof c.relation === 'string' ? c.relation.slice(0, 40) : undefined }))
    : [];
