// ─── Taqwa Design System ─────────────────────────────────────────────────────
// Single source of truth for all colors, fonts, spacing, and radius values.
// Edit here to retheme the whole app.

export const colors = {
  bg: '#0a0a0a',
  bgCard:       '#111111',
  bgInput:      '#0d0d0d',
  bgModal:      '#111111',

  border:       '#1e1e1e',
  borderStrong: '#2a2a2a',

  gold:         '#c9a84c',
  goldDim:      '#c9a84c33',

  textPrimary:  '#dddddd',
  textSecondary:'#888888',
  textDim:      '#444444',
  textGold:     '#c9a84c',

  danger:       '#1a0000',
  dangerText:   '#664444',
  dangerBorder: '#3a1a1a',
} as const;

export const fonts = {
  serif:     'PlayfairDisplay_400Regular',
  serifBold: 'PlayfairDisplay_600SemiBold',
  mono:      'IBMPlexMono_400Regular',
  monoBold:  'IBMPlexMono_500Medium',
  sans:      'Karla_400Regular',
  sansBold:  'Karla_500Medium',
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

// Derive types from the const objects so they stay in sync
export type Colors  = typeof colors;
export type Fonts   = typeof fonts;
export type Radius  = typeof radius;
export type Spacing = typeof spacing;
