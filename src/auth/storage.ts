import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const KEY = 'aps.session';

/** Session token is kept in the iOS Keychain / Android Keystore via SecureStore. */
export async function saveSession(value: string) {
  if (Platform.OS === 'web') {
    try { globalThis.localStorage?.setItem(KEY, value); } catch {}
    return;
  }
  await SecureStore.setItemAsync(KEY, value);
}

export async function loadSession(): Promise<string | null> {
  if (Platform.OS === 'web') {
    try { return globalThis.localStorage?.getItem(KEY) ?? null; } catch { return null; }
  }
  return SecureStore.getItemAsync(KEY);
}

export async function clearSession() {
  if (Platform.OS === 'web') {
    try { globalThis.localStorage?.removeItem(KEY); } catch {}
    return;
  }
  await SecureStore.deleteItemAsync(KEY);
}
