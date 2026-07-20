import type { NativeStackNavigationProp } from '@react-navigation/native-stack';

// ─── Fitnah Types ────────────────────────────────────────────────────────────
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
  lastChecked: string | null; // toDateString() format
}

export type StreaksMap = Record<FitnahName, StreakEntry>;

// ─── Store Types ─────────────────────────────────────────────────────────────
export interface IntentionsMap {
  [date: string]: string;
}

export interface ReflectionEntry {
  q1: string;
  q2: string;
  q3: string;
}

export interface ReflectionsMap {
  [date: string]: ReflectionEntry;
}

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

  // Slips
  slips: Record<string, FitnahName[]>;
  recordSlip: (name: FitnahName) => void;
  getSlipsToday: () => FitnahName[];

  // Reminders
  remindersEnabled: boolean;
  reminderTimes: Record<FitnahName, string>;
  setRemindersEnabled: (enabled: boolean) => void;
  setReminderTime: (fitnah: FitnahName, time: string) => void;

  // Reset
  resetAll: () => void;
}

// ─── Navigation Types ────────────────────────────────────────────────────────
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

export type RootStackNavigationPropType = NativeStackNavigationProp<RootStackParamList>;
