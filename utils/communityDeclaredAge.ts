/**
 * Confirmation d'âge à la PREMIÈRE entrée dans la communauté, demandée à
 * chaque appareil même si le profil contient déjà une tranche d'âge.
 * Partagée entre tous les écrans de la communauté (liste des salons, salon
 * ouvert) et conservée sur l'appareil (stockage chiffré) : la question n'est
 * posée qu'une fois. Effacée avec « Effacer mes données ».
 *
 * - '18-24' : « 18 ans ou plus » (la plus jeune tranche adulte) ;
 * - '15-17' : renvoyée vers les salons 15-17 ans ;
 * - 'under15' : moins de 15 ans, aucun salon (âge minimum des CGU).
 *
 * Par prudence, une réponse plus jeune n'est jamais remplacée par une plus
 * âgée sur le même appareil (15-17 -> adulte, moins de 15 -> autre).
 */
export type DeclaredCommunityAge = '15-17' | '18-24' | 'under15';

export const COMMUNITY_AGE_STORAGE_KEY = 'saxalwer_community_age_confirmed_v1';

type Store = {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
  removeItem(key: string): Promise<void>;
};

let declaredAge: DeclaredCommunityAge | null = null;
let loaded = false;
let loadStarted = false;
const listeners = new Set<() => void>();

const emit = () => {
  listeners.forEach((listener) => listener());
};

const isDeclared = (value: unknown): value is DeclaredCommunityAge =>
  value === '15-17' || value === '18-24' || value === 'under15';

// Import paresseux : le stockage chiffré n'est chargé qu'à l'usage.
const store = (): Store | null => {
  try {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    return (require('./secureStorage') as { secureStorage: Store }).secureStorage;
  } catch {
    return null;
  }
};

const RANK: Record<DeclaredCommunityAge, number> = { under15: 0, '15-17': 1, '18-24': 2 };

/** Vrai si la nouvelle réponse est permise après l'ancienne (jamais plus âgée). */
const canReplace = (previous: DeclaredCommunityAge | null, next: DeclaredCommunityAge) =>
  previous === null || RANK[next] <= RANK[previous];

/** Lit la réponse enregistrée (une seule fois). */
export const loadDeclaredCommunityAge = (): void => {
  if (loadStarted) return;
  loadStarted = true;
  const storage = store();
  if (!storage) {
    loaded = true;
    emit();
    return;
  }
  storage
    .getItem(COMMUNITY_AGE_STORAGE_KEY)
    .then((value) => {
      if (isDeclared(value) && canReplace(declaredAge, value) && declaredAge === null) {
        declaredAge = value;
      }
    })
    .catch(() => undefined)
    .finally(() => {
      loaded = true;
      emit();
    });
};

export const getDeclaredCommunityAge = (): DeclaredCommunityAge | null => declaredAge;

/** Faux tant que la réponse enregistrée n'a pas été lue (n'afficher aucune question). */
export const isDeclaredCommunityAgeLoaded = (): boolean => loaded;

export const setDeclaredCommunityAge = (age: DeclaredCommunityAge): void => {
  if (!canReplace(declaredAge, age) || declaredAge === age) return;
  declaredAge = age;
  loaded = true;
  emit();
  store()?.setItem(COMMUNITY_AGE_STORAGE_KEY, age).catch(() => undefined);
};

export const clearDeclaredCommunityAge = (): void => {
  store()?.removeItem(COMMUNITY_AGE_STORAGE_KEY).catch(() => undefined);
  if (declaredAge === null) return;
  declaredAge = null;
  emit();
};

export const subscribeDeclaredCommunityAge = (listener: () => void): (() => void) => {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
};

/** Tests uniquement : remet le module à l'état initial. */
export const resetDeclaredCommunityAgeForTests = (): void => {
  declaredAge = null;
  loaded = false;
  loadStarted = false;
};
