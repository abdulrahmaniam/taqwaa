import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { differenceInCalendarDays } from 'date-fns';
import type {
  TaqwaStore,
  FitnahName,
  StreaksMap,
  IntentionsMap,
  ReflectionsMap,
  ReflectionEntry,
} from '../types';

// ─── All 7 fitnahs ────────────────────────────────────────────────────────────
export const ALL_FITNAHS: FitnahName[] = [
  'Doomscrolling',
  'Music',
  'Pornography',
  'Haram Relationships',
  'Validation Seeking',
  'Ragebait',
  'Women & Respect',
];

// ─── Date helpers ─────────────────────────────────────────────────────────────
// Always use toDateString() — never timestamps.
// This ensures 11:59pm and 12:01am are treated as the same calendar day.
const today = (): string => new Date().toDateString();

// Given the last checked date and current count, return the new streak count.
const calcStreak = (lastChecked: string | null, currentCount: number): number => {
  if (!lastChecked) return 1; // first ever check-in

  const diff = differenceInCalendarDays(new Date(), new Date(lastChecked));

  if (diff === 0) return currentCount;      // already checked today
  if (diff === 1) return currentCount + 1;  // checked yesterday, streak continues
  return 1;                                  // missed a day, restart from 1
};

// ─── Store ────────────────────────────────────────────────────────────────────
const useStore = create<TaqwaStore>()(
  persist(
    (set, get) => ({

      // ── Onboarding ────────────────────────────────────────────────────────
      hasOnboarded: false,
      selectedFitnahs: [],
      joinedDate: null,

      setOnboarded: (fitnahs: FitnahName[]): void => set({
        hasOnboarded: true,
        selectedFitnahs: fitnahs,
        joinedDate: today(),
      }),

      // ── Intentions ────────────────────────────────────────────────────────
      intentions: {} as IntentionsMap,

      setIntention: (text: string): void => set((state) => ({
        intentions: {
          ...state.intentions,
          [today()]: text,
        },
      })),

      getTodayIntention: (): string | null => {
        return get().intentions[today()] ?? null;
      },

      // ── Streaks ───────────────────────────────────────────────────────────
      streaks: {} as StreaksMap,

      checkFitnah: (name: FitnahName): void => set((state) => {
        const existing = state.streaks[name];
        const lastChecked = existing?.lastChecked ?? null;
        const currentCount = existing?.count ?? 0;

        // Already checked today — do nothing
        if (lastChecked === today()) return state;

        return {
          streaks: {
            ...state.streaks,
            [name]: {
              count: calcStreak(lastChecked, currentCount),
              lastChecked: today(),
            },
          },
        };
      }),

      resetFitnah: (name: FitnahName): void => set((state) => ({
        streaks: {
          ...state.streaks,
          [name]: {
            count: 0,
            lastChecked: null,
          },
        },
      })),

      hasCheckedToday: (name: FitnahName): boolean => {
        return get().streaks[name]?.lastChecked === today();
      },

      getStreak: (name: FitnahName): number => {
        return get().streaks[name]?.count ?? 0;
      },

      // ── Reflections ───────────────────────────────────────────────────────
      reflections: {} as ReflectionsMap,

      saveReflection: (q1: string, q2: string, q3: string): void =>
        set((state) => ({
          reflections: {
            ...state.reflections,
            [today()]: { q1, q2, q3 },
          },
        })),

      getTodayReflection: (): ReflectionEntry | null => {
        return get().reflections[today()] ?? null;
      },

      // ── Reset all ─────────────────────────────────────────────────────────
      resetAll: (): void => set({
        hasOnboarded: false,
        selectedFitnahs: [],
        joinedDate: null,
        intentions: {},
        streaks: {},
        reflections: {},
      }),
    }),

    {
      name: 'taqwa-storage',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export default useStore;
