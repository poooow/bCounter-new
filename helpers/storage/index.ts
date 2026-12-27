import AsyncStorage from '@react-native-async-storage/async-storage';
import { AppState, deserializeAppState } from '@/helpers/state';

const STORAGE_KEY = 'bCounterStorage';

export async function updateData(state: AppState): Promise<void> {
  const jsonString = JSON.stringify({ version: 1, ...state });
  await AsyncStorage.setItem(STORAGE_KEY, jsonString);
}

export async function retrieveData(fallback: AppState): Promise<AppState | null> {
  const jsonString = await AsyncStorage.getItem(STORAGE_KEY);
  if (!jsonString) return null;
  return deserializeAppState(JSON.parse(jsonString) as unknown, fallback);
}

