import { loadAsync } from 'expo-font';
import type { Preferences } from './model';
import { bounded } from './preferences';
const sources = {
  inter: {
    TnyxInterRegular: require('@expo-google-fonts/inter/400Regular/Inter_400Regular.ttf'),
    TnyxInterSemibold: require('@expo-google-fonts/inter/600SemiBold/Inter_600SemiBold.ttf'),
  },
  nunito: {
    TnyxNunitoRegular: require('@expo-google-fonts/nunito/400Regular/Nunito_400Regular.ttf'),
    TnyxNunitoSemibold: require('@expo-google-fonts/nunito/600SemiBold/Nunito_600SemiBold.ttf'),
  },
};
const pending = new Map<string, Promise<void>>();
export function loadSelectedFont(font: Preferences['font']): Promise<void> {
  if (font === 'system') return Promise.resolve();
  let operation = pending.get(font);
  if (!operation) {
    operation = loadAsync(sources[font]).catch(() => {
      if (pending.get(font) === operation) pending.delete(font);
      throw new Error('Font unavailable');
    });
    pending.set(font, operation);
  }
  return bounded(operation, 5000).catch((error: unknown) => {
    if (pending.get(font) === operation) pending.delete(font);
    throw error;
  });
}
export function fontFamily(
  font: Preferences['font'],
  ready: boolean,
  strong: boolean,
  platform: string,
): string | undefined {
  if (!ready || font === 'system')
    return platform === 'ios' ? 'System' : undefined;
  return `Tnyx${font === 'inter' ? 'Inter' : 'Nunito'}${strong ? 'Semibold' : 'Regular'}`;
}
