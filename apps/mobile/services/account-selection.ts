import { Platform } from 'react-native';

/** The account the user picked after discovery; restored on the next launch. */
const KEY = 'cf_selected_account';

export async function getSelectedAccount(): Promise<string | null> {
  if (Platform.OS === 'web') return localStorage.getItem(KEY);
  return require('expo-secure-store').getItemAsync(KEY);
}

export async function saveSelectedAccount(id: string): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.setItem(KEY, id);
    return;
  }
  await require('expo-secure-store').setItemAsync(KEY, id);
}

export async function clearSelectedAccount(): Promise<void> {
  if (Platform.OS === 'web') {
    localStorage.removeItem(KEY);
    return;
  }
  await require('expo-secure-store').deleteItemAsync(KEY);
}
