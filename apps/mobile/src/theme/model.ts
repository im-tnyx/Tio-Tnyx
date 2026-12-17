export const modes = ['system', 'light', 'dark'] as const;
export const accents = [
  'neutral',
  'green',
  'blue',
  'violet',
  'teal',
  'red',
] as const;
export const fonts = ['system', 'inter', 'nunito'] as const;
export const surfaces = ['solid', 'glass'] as const;
export type Preferences = {
  mode: (typeof modes)[number];
  accent: (typeof accents)[number];
  font: (typeof fonts)[number];
  surface: (typeof surfaces)[number];
};
export const defaults: Preferences = {
  mode: 'system',
  accent: 'neutral',
  font: 'system',
  surface: 'solid',
};
export function readStoredPreferences(raw: string | null): {
  ok: boolean;
  preferences: Preferences;
} {
  if (raw === null) return { ok: true, preferences: { ...defaults } };
  try {
    if (raw.length > 4096) return { ok: false, preferences: { ...defaults } };
    const data: unknown = JSON.parse(raw);
    if (
      !data ||
      typeof data !== 'object' ||
      Array.isArray(data) ||
      !('version' in data) ||
      data.version !== 1
    )
      return { ok: false, preferences: { ...defaults } };
    const d = data as Record<string, unknown>;
    return {
      ok: true,
      preferences: {
        mode: modes.find((x) => x === d.mode) ?? defaults.mode,
        accent: accents.find((x) => x === d.accent) ?? defaults.accent,
        font: fonts.find((x) => x === d.font) ?? defaults.font,
        surface: surfaces.find((x) => x === d.surface) ?? defaults.surface,
      },
    };
  } catch {
    return { ok: false, preferences: { ...defaults } };
  }
}
export function parsePreferences(raw: string | null): Preferences {
  return readStoredPreferences(raw).preferences;
}
export const resolveMode = (
  mode: Preferences['mode'],
  os: string | null | undefined,
): 'light' | 'dark' =>
  mode === 'system' ? (os === 'dark' ? 'dark' : 'light') : mode;
export const resolveSurface = (
  selected: Preferences['surface'],
  available: boolean,
  reduceTransparency: boolean,
) =>
  selected === 'glass' && available && !reduceTransparency ? 'glass' : 'solid';
// Primitive values feed the consumed foundation and semantic roles; accent never changes neutrals.
const neutral = {
  white: '#FFFFFF',
  pale: '#F5F5F5',
  grey: '#737373',
  charcoal: '#171717',
  black: '#090909',
} as const;
export const foundation = {
  space: { small: 8, medium: 16, large: 24, section: 32 },
  radius: { control: 10, card: 16 },
  type: {
    body: { fontSize: 16, lineHeight: 25 },
    title: { fontSize: 36, lineHeight: 44 },
    label: { fontSize: 15, lineHeight: 23 },
    caption: { fontSize: 13, lineHeight: 21 },
  },
  controlMin: 48,
  contentMax: 640,
} as const;
const accentPairs = {
  neutral: ['#171717', '#F5F5F5'],
  green: ['#166534', '#22C55E'],
  blue: ['#1D4ED8', '#3979FF'],
  violet: ['#6D28D9', '#A855F7'],
  teal: ['#115E59', '#14B8A6'],
  red: ['#B91C1C', '#FF3838'],
} as const;
export function semantic(
  mode: 'light' | 'dark',
  selected: Preferences['accent'],
) {
  const dark = mode === 'dark';
  return {
    canvas: dark ? neutral.black : neutral.pale,
    surface: dark ? neutral.charcoal : neutral.white,
    surfaceRaised: dark ? '#262626' : '#EDEDED',
    surfaceBorder: dark ? '#A3A3A3' : neutral.grey,
    textPrimary: dark ? '#FAFAFA' : neutral.charcoal,
    textSecondary: dark ? '#D4D4D4' : '#404040',
    textMuted: dark ? '#A3A3A3' : '#525252',
    actionPrimary: dark ? '#F5F5F5' : neutral.charcoal,
    actionForeground: dark ? neutral.black : neutral.white,
    accent: accentPairs[selected][dark ? 1 : 0],
    onAccent: dark ? neutral.black : neutral.white,
    focusRing: accentPairs[selected][dark ? 1 : 0],
  };
}
export function componentTokens(colors: ReturnType<typeof semantic>) {
  return {
    button: {
      background: colors.accent,
      foreground: colors.onAccent,
      radius: foundation.radius.control,
      minHeight: foundation.controlMin,
    },
    card: {
      background: colors.surface,
      border: colors.surfaceBorder,
      radius: foundation.radius.card,
    },
  };
}
