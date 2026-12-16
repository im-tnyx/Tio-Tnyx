import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from 'react';
import { AccessibilityInfo, Platform, useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  isGlassEffectAPIAvailable,
  isLiquidGlassAvailable,
} from 'expo-glass-effect';
import {
  componentTokens,
  resolveMode,
  resolveSurface,
  semantic,
} from './model';
import { PreferenceStore } from './preferences';
import { loadSelectedFont } from './fonts';
function useThemeState() {
  const [store] = useState(() => new PreferenceStore(AsyncStorage));
  const state = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    store.getSnapshot,
  );
  const os = useColorScheme();
  const mode = resolveMode(state.preferences.mode, os);
  const [reduceTransparency, setReduceTransparency] = useState(true);
  const [fontResult, setFontResult] = useState<{
    font: string;
    attempt: number;
    status: 'ready' | 'error';
  }>({ font: 'system', attempt: 0, status: 'ready' });
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    void store.hydrate();
  }, [store]);
  useEffect(() => {
    let live = true;
    let observedChange = false;
    if (Platform.OS !== 'ios') return;
    void AccessibilityInfo.isReduceTransparencyEnabled().then(
      (value) => {
        if (live && !observedChange) setReduceTransparency(value);
      },
      () => {},
    );
    const sub = AccessibilityInfo.addEventListener(
      'reduceTransparencyChanged',
      (value) => {
        observedChange = true;
        setReduceTransparency(value);
      },
    );
    return () => {
      live = false;
      sub.remove();
    };
  }, []);
  useEffect(() => {
    let live = true;
    void loadSelectedFont(state.preferences.font).then(
      () => {
        if (live) {
          setFontResult({
            font: state.preferences.font,
            attempt,
            status: 'ready',
          });
        }
      },
      () => {
        if (live)
          setFontResult({
            font: state.preferences.font,
            attempt,
            status: 'error',
          });
      },
    );
    return () => {
      live = false;
    };
  }, [state.preferences.font, attempt]);
  const fontStatus =
    fontResult.font === state.preferences.font && fontResult.attempt === attempt
      ? fontResult.status
      : 'loading';
  let glassAvailable = false;
  try {
    glassAvailable =
      Platform.OS === 'ios' &&
      isGlassEffectAPIAvailable() &&
      isLiquidGlassAvailable();
  } catch {
    /* Native capability absent: Solid remains usable. */
  }
  const material = resolveSurface(
    state.preferences.surface,
    glassAvailable,
    reduceTransparency,
  );
  const colors = useMemo(
    () => semantic(mode, state.preferences.accent),
    [mode, state.preferences.accent],
  );
  const components = useMemo(() => componentTokens(colors), [colors]);
  return {
    ...state,
    mode,
    colors,
    components,
    material,
    fontStatus,
    fontReady: fontStatus === 'ready',
    update: store.update,
    reset: store.reset,
    retryRead: store.retryRead,
    retrySave: store.retrySave,
    retryFont: () => setAttempt((x) => x + 1),
  };
}
type Theme = ReturnType<typeof useThemeState>;
const ThemeContext = createContext<Theme | null>(null);
export function ThemeProvider({ children }: { children: ReactNode }) {
  const value = useThemeState();
  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}
export function useTheme() {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme requires ThemeProvider');
  return theme;
}
