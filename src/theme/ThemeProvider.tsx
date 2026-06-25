import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { buildTheme, ColorScheme, Theme, ThemeMode } from './tokens';

const THEME_MODE_KEY = 'anatolic_theme_mode';

interface ThemeContextValue extends Theme {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => Promise<void>;
}

const ThemeContext = createContext<ThemeContextValue>({
  ...buildTheme('light'),
  mode: 'system',
  setMode: async () => {},
});

function resolveScheme(mode: ThemeMode, systemScheme: ColorScheme | null | undefined): ColorScheme {
  if (mode === 'system') {
    return systemScheme === 'dark' ? 'dark' : 'light';
  }
  return mode;
}

export function AnatolicThemeProvider({ children }: { children: React.ReactNode }) {
  const systemScheme = useColorScheme();
  const [mode, setModeState] = useState<ThemeMode>('system');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem(THEME_MODE_KEY).then((stored) => {
      if (stored === 'light' || stored === 'dark' || stored === 'system') {
        setModeState(stored);
      }
      setReady(true);
    });
  }, []);

  const setMode = useCallback(async (next: ThemeMode) => {
    setModeState(next);
    await AsyncStorage.setItem(THEME_MODE_KEY, next);
  }, []);

  const scheme = resolveScheme(mode, systemScheme as ColorScheme | null);
  const value = useMemo<ThemeContextValue>(
    () => ({
      ...buildTheme(scheme),
      mode,
      setMode,
    }),
    [scheme, mode, setMode]
  );

  if (!ready) {
    return (
      <ThemeContext.Provider value={{ ...buildTheme('light'), mode: 'system', setMode }}>
        {children}
      </ThemeContext.Provider>
    );
  }

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  return useContext(ThemeContext);
}
