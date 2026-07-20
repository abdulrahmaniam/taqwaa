// ─── Taqwa Design System ─────────────────────────────────────────────────────
// Single source of truth for all colors, fonts, spacing, and radius values.

export const colors = {
  // Primary colors
  bg: '#0a0a0a',
  bgCard: '#0f0f0f',
  bgCard2: '#141407',
  bgOverlay: '#1a160088',
  bgInput: '#0f0f0f',
  bgModal: '#0f0f0f',
  
  // Text colors
  text: '#f0e6c8',
  textMuted: '#8a7d5a',
  textContrast: '#ffffff',
  textPrimary: '#f0e6c8',
  textSecondary: '#8a7d5a',
  textDim: '#5a5040',
  
  // Accent colors
  accent: '#2d6a4f',
  accentDim: '#1e4a37',
  accentFrozen: '#4a6fa5',
  accentGlow: 'rgba(45,106,79,0.15)',
  accentError: '#ff6b6b',
  gold: '#f0e6c8',
  
  // Border colors
  border: '#1e1c12',
  borderCard: '#2a2710',
  borderStrong: '#2a2710',
  
  // Error/Danger colors
  danger: '#ff6b6b',
  dangerText: '#ff6b6b',

  // Light Mode (optional)
  lightBg: '#faf6e9',
  lightBgCard: '#ffffff',
  lightBgCard2: '#f2edda',
  lightText: '#1a1506',
  lightTextMuted: '#6b5e38',
  lightAccent: '#1b4332',
  lightAccentDim: '#2d6a4f',
  lightBorder: '#d9cfb0',
  lightBorderCard: '#cec49a',
} as const;

export const fonts = {
  serif: 'Syne',
  serifBold: 'Syne',
  sans: 'DM Sans',
  sansBold: 'DM Sans',
  mono: 'Courier New',
  monoBold: 'Courier New',
  display: 'Syne',
  body: 'DM Sans',
} as const;

export const radius = {
  sm:   8,
  md:   12,
  lg:   16,
  pill: 24,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
} as const;

// Export theme as alias to colors for backward compatibility
export const theme = colors;

// Export theme context and hooks
export { ThemeProvider, useTheme, useAppTheme } from './ThemeContext';
export type { ThemeMode, ThemeColors } from './ThemeContext';
