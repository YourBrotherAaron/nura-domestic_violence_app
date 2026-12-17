/**
 * Small values that must survive closing the app: the refresh token and the chosen cover app.
 * On a phone they live in the Keychain (iOS) or the Keystore (Android) through expo-secure-store,
 * so other apps and backups can't read them. In the web preview, which has no secure storage,
 * they fall back to localStorage: that preview is for development only.
 */
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

export const KEYS = {
  refreshToken: 'nura.refreshToken',
  coverApp: 'nura.coverApp',
} as const;

type Key = (typeof KEYS)[keyof typeof KEYS];

const web = Platform.OS === 'web';

export async function readValue(key: Key): Promise<string | null> {
  try {
    return web ? globalThis.localStorage?.getItem(key) ?? null : await SecureStore.getItemAsync(key);
  } catch {
    return null;
  }
}

export async function writeValue(key: Key, value: string | null): Promise<void> {
  try {
    if (web) {
      if (value === null) globalThis.localStorage?.removeItem(key);
      else globalThis.localStorage?.setItem(key, value);
    } else if (value === null) {
      await SecureStore.deleteItemAsync(key);
    } else {
      // Readable once the phone has been unlocked once after a restart, so a hidden recording
      // can still save while the screen is locked.
      await SecureStore.setItemAsync(key, value, { keychainAccessible: SecureStore.AFTER_FIRST_UNLOCK });
    }
  } catch {
    // Not fatal: the worst case is signing in again after a restart.
  }
}
