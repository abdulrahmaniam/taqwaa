// ─── Fitnah ───────────────────────────────────────────────────────────────────
export type FitnahName =
  | 'Doomscrolling'
  | 'Music'
  | 'Pornography'
  | 'Haram Relationships'
  | 'Validation Seeking'
  | 'Ragebait'
  | 'Women & Respect';

export interface StreakEntry {
  count: number;
  lastChecked: string | null; // toDateString() format e.g. "Mon Mar 30 2026"
}

// ─── Store slices ─────────────────────────────────────────────────────────────
export interface IntentionsMap {
  [date: string]: string;
}

export interface StreaksMap {
  [fitnahName: string]: StreakEntry;
}

export interface ReflectionEntry {
  q1: string;
  q2: string;
  q3: string;
}

export interface ReflectionsMap {
  [date: string]: ReflectionEntry;
}

// ─── Full store shape ─────────────────────────────────────────────────────────
export interface TaqwaStore {
  // Onboarding
  hasOnboarded: boolean;
  selectedFitnahs: FitnahName[];
  joinedDate: string | null;
  setOnboarded: (fitnahs: FitnahName[]) => void;

  // Intentions
  intentions: IntentionsMap;
  setIntention: (text: string) => void;
  getTodayIntention: () => string | null;

  // Streaks
  streaks: StreaksMap;
  checkFitnah: (name: FitnahName) => void;
  resetFitnah: (name: FitnahName) => void;
  hasCheckedToday: (name: FitnahName) => boolean;
  getStreak: (name: FitnahName) => number;

  // Reflections
  reflections: ReflectionsMap;
  saveReflection: (q1: string, q2: string, q3: string) => void;
  getTodayReflection: () => ReflectionEntry | null;

  // Reset
  resetAll: () => void;
}

// ─── Navigation ───────────────────────────────────────────────────────────────
export type RootStackParamList = {
  Onboarding: undefined;
  Main: undefined;
};

export type MainTabParamList = {
  Home: undefined;
  Tracker: undefined;
  Reflect: undefined;
  Audio: undefined;
  Profile: undefined;
};

// ─── Audio clips ──────────────────────────────────────────────────────────────
export interface AudioClip {
  id: string;
  fitnah: FitnahName;
  duration: string;
  url: string | null; // null = not uploaded yet
}

// ─── Community feed ───────────────────────────────────────────────────────────
export interface FeedItem {
  id: string;
  text: string;
  streak: string | null;
}

// ─── Navigation refs ───────────────────────────────────────────────────────────
export { navigationRef } from './index.js';
