import AsyncStorage from '@react-native-async-storage/async-storage';

const LEGACY_STORAGE_KEY = 'samawer_state';
const CURRENT_STORAGE_KEY = 'saxalwer_state';
const PATCH_FLAG = '__saxalwerStorageMigrationPatched';

type PatchableStorage = typeof AsyncStorage & {
  [PATCH_FLAG]?: boolean;
};

const storage = AsyncStorage as PatchableStorage;

if (!storage[PATCH_FLAG]) {
  const originalGetItem = AsyncStorage.getItem.bind(AsyncStorage);
  const originalSetItem = AsyncStorage.setItem.bind(AsyncStorage);
  const originalRemoveItem = AsyncStorage.removeItem.bind(AsyncStorage);

  storage.getItem = async (key: string) => {
    if (key !== LEGACY_STORAGE_KEY) {
      return originalGetItem(key);
    }

    const currentValue = await originalGetItem(CURRENT_STORAGE_KEY);
    if (currentValue !== null) {
      await originalRemoveItem(LEGACY_STORAGE_KEY);
      return currentValue;
    }

    const legacyValue = await originalGetItem(LEGACY_STORAGE_KEY);
    if (legacyValue !== null) {
      await originalSetItem(CURRENT_STORAGE_KEY, legacyValue);
      await originalRemoveItem(LEGACY_STORAGE_KEY);
    }

    return legacyValue;
  };

  storage.setItem = async (key: string, value: string) => {
    if (key !== LEGACY_STORAGE_KEY) {
      return originalSetItem(key, value);
    }

    await originalSetItem(CURRENT_STORAGE_KEY, value);
    await originalRemoveItem(LEGACY_STORAGE_KEY);
  };

  storage.removeItem = async (key: string) => {
    if (key !== LEGACY_STORAGE_KEY) {
      return originalRemoveItem(key);
    }

    await originalRemoveItem(CURRENT_STORAGE_KEY);
    await originalRemoveItem(LEGACY_STORAGE_KEY);
  };

  storage[PATCH_FLAG] = true;
}

export const storageKeys = {
  current: CURRENT_STORAGE_KEY,
  legacy: LEGACY_STORAGE_KEY,
};
