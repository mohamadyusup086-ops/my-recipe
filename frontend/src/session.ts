// Penyimpanan token JWT sesuai platform:
// - Android / iOS: expo-secure-store (terenkripsi)
// - Web: localStorage
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'my_recipe_jwt_token';

export async function getToken(): Promise<string | null> {
  if (Platform.OS === 'web') {
    try {
      return typeof window !== 'undefined' ? window.localStorage.getItem(TOKEN_KEY) : null;
    } catch {
      return null;
    }
  }
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function setToken(token: string): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof window !== 'undefined') window.localStorage.setItem(TOKEN_KEY, token);
    } catch {
      // Abaikan jika browser memblokir storage
    }
    return;
  }
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export async function clearToken(): Promise<void> {
  if (Platform.OS === 'web') {
    try {
      if (typeof window !== 'undefined') window.localStorage.removeItem(TOKEN_KEY);
    } catch {
      // Abaikan
    }
    return;
  }
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}
