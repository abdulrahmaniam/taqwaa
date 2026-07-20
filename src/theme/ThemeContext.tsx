import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { Appearance, type ColorSchemeName } from 'react-native';

export type ThemeMode = 'dark' | 'light' | 'system';

export type ThemeColors = {
  bg: string;
  bgCard: string;
  bgCard2: string;
  bgOverlay: string;
  bgInput: string;
  bgModal: string;
  text: string;
  textMuted: string;
  textContrast: string;
  textPrimary: string;
  textSecondary: string;
  textDim: string;
  accent: string;
  accentDim: string;
  accentFrozen: string;
  accentGlow: string;
  accentError: string;
  border: string;
  borderCard: string;
  borderStrong: string;
  gold: string;
  danger: string;
  dangerText: string;
  // Light mode colors
  lightBg?: string;
  lightBgCard?: string;
  lightBgCard2?: string;
  lightText?: string;
  lightTextMuted?: string;
  lightAccent?: string;
  lightAccentDim?: string;
  lightBorder?: string;
  lightBorderCard?: string;
};

const darkPalette: ThemeColors = {
  bg: '#0a0a0a',
  bgCard: '#0f0f0f',
  bgCard2: '#141407',
  bgOverlay: '#1a160088',
  bgInput: '#0f0f0f',
  bgModal: '#0f0f0f',
  text: '#f0e6c8',
  textMuted: '#8a7d5a',
  textContrast: '#ffffff',
  textPrimary: '#f0e6c8',
  textSecondary: '#8a7d5a',
  textDim: '#5a5040',
  accent: '#2d6a4f',
  accentDim: '#1e4a37',
  accentFrozen: '#4a6fa5',
  accentGlow: 'rgba(45, 106, 79, 0.15)',
  accentError: '#ff6b6b',
  border: '#1e1c12',
  borderCard: '#2a2710',
  borderStrong: '#2a2710',
  gold: '#f0e6c8',
  danger: '#ff6b6b',
  dangerText: '#ff6b6b',
};

const lightPalette: ThemeColors = {
  bg: '#faf6e9',
  bgCard: '#ffffff',
  bgCard2: '#f2edda',
  bgOverlay: 'rgba(250, 246, 233, 0.5)',
  bgInput: '#f2edda',
  bgModal: '#ffffff',
  text: '#1a1506',
  textMuted: '#6b5e38',
  textContrast: '#1a1506',
  textPrimary: '#1a1506',
  textSecondary: '#6b5e38',
  textDim: '#8a7d5a',
  accent: '#1b4332',
  accentDim: '#2d6a4f',
  accentFrozen: '#4a6fa5',
  accentGlow: 'rgba(27, 67, 50, 0.1)',
  accentError: '#c41e3a',
  border: '#d9cfb0',
  borderCard: '#cec49a',
  borderStrong: '#c4b896',
  gold: '#b8860b',
  danger: '#c41e3a',
  dangerText: '#c41e3a',
};

type ThemeContextValue = {
  mode: ThemeMode;
  colors: ThemeColors;
  setMode: (mode: ThemeMode) => Promise<void>;
};

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

function resolveSystemPalette(systemScheme: ColorSchemeName): ThemeColors {
  return systemScheme === 'light' ? lightPalette : darkPalette;
}

export function ThemeProvider({ children }: { children: React.ReactNode }): React.JSX.Element {
  const [mode, setModeState] = useState<ThemeMode>('dark');
  const [systemScheme, setSystemScheme] = useState<ColorSchemeName>(Appearance.getColorScheme());

  useEffect(() => {
    const load = async () => {
      const stored = await AsyncStorage.getItem('appTheme');
      if (stored === 'dark' || stored === 'light' || stored === 'system') {
        setModeState(stored);
      }
    };
    load();
  }, []);

  useEffect(() => {
    const sub = Appearance.addChangeListener(({ colorScheme }) => {
      setSystemScheme(colorScheme);
    });
    return () => sub.remove();
  }, []);

  const setMode = useCallback(async (next: ThemeMode) => {
    setModeState(next);
    await AsyncStorage.setItem('appTheme', next);
  }, []);

  const colors = useMemo(() => {
    if (mode === 'system') {
      return resolveSystemPalette(systemScheme);
    }
    return mode === 'light' ? lightPalette : darkPalette;
  }, [mode, systemScheme]);

  const value = useMemo(() => ({ mode, colors, setMode }), [mode, colors, setMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useAppTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useAppTheme must be used within ThemeProvider');
  }
  return ctx;
}

export const useTheme = useAppTheme;

