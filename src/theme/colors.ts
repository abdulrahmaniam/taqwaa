// ─── Taqwa Design System ───────────────────────────────────────────────────────
// Based on Peace Projection brand colors
export const colors = {
  // Dark Mode (default)
  bg: '#0a0a0a',
  bgCard: '#0f0f0f',
  bgCard2: '#141407',
  bgOverlay: '#1a160088',
  text: '#f0e6c8',
  textMuted: '#8a7d5a',
  textContrast: '#ffffff',
  accent: '#2d6a4f',
  accentDim: '#1e4a37',
  accentFrozen: '#4a6fa5',
  accentGlow: 'rgba(45,106,79,0.15)',
  accentError: '#ff6b6b',
  border: '#1e1c12',
  borderCard: '#2a2710',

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

  // Aliases
  gold: '#f0e6c8',
  textPrimary: '#f0e6c8',
  textSecondary: '#8a7d5a',
  textDim: '#5a5040',
  bgInput: '#0f0f0f',
  bgModal: '#0f0f0f',
  borderStrong: '#2a2710',
  danger: '#ff6b6b',
  dangerText: '#ff6b6b',
} as const;

export const fonts = {
  display: 'Syne', // Or fallback to system bold
  body: 'DM Sans', // Or fallback to system
  mono: 'Courier New',
  sans: 'DM Sans',
  sansBold: 'DM Sans',
  serif: 'Syne',
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
} as const;

export const radius = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  full: 9999,
} as const;

// Export theme as alias to colors for backward compatibility
export const theme = colors;
