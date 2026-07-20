import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// ─── Types ────────────────────────────────────────────────────────────────────
export type SinType =
  | 'Pornography / explicit content'
  | 'Doom scrolling'
  | 'Haram music'
  | 'Haram relationships'
  | 'Wasting time in general'
  | 'Neglecting Salah'
  | 'Bad friend circles'
  | 'Overthinking'
  | 'Other';

export type ReasonType =
  | 'I want to stop watching haram content'
  | 'I want to escape doom scrolling & social media addiction'
  | 'I want to avoid haram relationships'
  | 'I want to control bad habits and desires'
  | 'I want to become a better Muslim overall'
  | 'I want to build discipline and focus'
  | 'Other';

export interface DailyReport {
  date: string;
  checkedSins: SinType[];
  failedSins: SinType[];
  note: string;
}

export interface Intention {
  goal: string;
  note: string;
  date: string;
}

export interface TaqwaStoreState {
  // ── Onboarding
  hasOnboarded: boolean;
  onboardingDate: string | null;
  userReasons: (ReasonType | string)[];
  userReasonsNote: string;
  userSins: SinType[];

  // ── Permissions
  hasPermissionsGranted: boolean;

  // ── Streaks and Freezes
  streakStartDate: string | null;
  streakFreezes: string[]; // array of ISO date strings

  // ── Notifications
  morningReminderEnabled: boolean;
  eveningReminderEnabled: boolean;

  // ── Daily tracking
  intentions: Record<string, Intention>; // date -> intention
  reports: Record<string, DailyReport>; // date -> report

  // ── Actions
  setOnboarded: (reasons: (ReasonType | string)[], note: string, sins: SinType[]) => void;
  setPermissionsGranted: () => void;
  setIntention: (date: string, goal: string, note: string) => void;
  getIntention: (date: string) => Intention | null;
  submitReport: (date: string, checkedSins: SinType[], failedSins: SinType[], note: string) => void;
  getReport: (date: string) => DailyReport | null;
  useStreakFreeze: (date: string) => void;
  getStreakDays: () => number;
  getTaqwaScore: () => number;
  getSinProgress: (sin: SinType) => number; // returns 0-100 percentage
  toggleMorningReminder: () => void;
  toggleEveningReminder: () => void;
  resetProfile: () => void;
}

// ─── Helper functions ────────────────────────────────────────────────────────
const getTodayString = (): string => new Date().toISOString().split('T')[0];

const calculateStreak = (startDate: string, reports: Record<string, DailyReport>, freezes: string[]): number => {
  let currentDate = new Date(startDate);
  let streak = 0;
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  while (currentDate <= today) {
    const dateStr = currentDate.toISOString().split('T')[0];
    const hasReport = reports[dateStr] !== undefined;
    const isFrozen = freezes.includes(dateStr);

    if (hasReport || isFrozen) {
      streak++;
      currentDate.setDate(currentDate.getDate() + 1);
    } else {
      break;
    }
  }

  return streak;
};

// ─── Store ────────────────────────────────────────────────────────────────────
const STORE_VERSION = '1.2';

const taqwaStore = create<TaqwaStoreState>()(
  persist(
    (set, get) => ({
      hasOnboarded: false,
      onboardingDate: null,
      userReasons: [],
      userReasonsNote: '',
      userSins: [],
      hasPermissionsGranted: false,
      streakStartDate: null,
      streakFreezes: [],
      morningReminderEnabled: true,
      eveningReminderEnabled: true,
      intentions: {},
      reports: {},

      setOnboarded: (reasons, note, sins) =>
        set({
          hasOnboarded: true,
          onboardingDate: getTodayString(),
          userReasons: reasons,
          userReasonsNote: note,
          userSins: sins,
          streakStartDate: getTodayString(),
        }),

      setPermissionsGranted: () =>
        set({
          hasPermissionsGranted: true,
        }),

      setIntention: (date, goal, note) =>
        set((state) => ({
          intentions: {
            ...state.intentions,
            [date]: { goal, note, date },
          },
        })),

      getIntention: (date) => get().intentions[date] || null,

      submitReport: (date, checkedSins, failedSins, note) =>
        set((state) => ({
          reports: {
            ...state.reports,
            [date]: { date, checkedSins, failedSins, note },
          },
        })),

      getReport: (date) => get().reports[date] || null,

      useStreakFreeze: (date) =>
        set((state) => ({
          streakFreezes: [...state.streakFreezes, date],
        })),

      getStreakDays: () => {
        const { streakStartDate, reports, streakFreezes } = get();
        if (!streakStartDate) return 0;
        return calculateStreak(streakStartDate, reports, streakFreezes);
      },

      getTaqwaScore: () => {
        const { userSins, reports } = get();
        if (userSins.length === 0) return 0;

        const scores = userSins.map((sin) => {
          let avoided = 0;
          let total = 0;

          Object.values(reports).forEach((report) => {
            if (report.checkedSins.includes(sin) || report.failedSins.includes(sin)) {
              total++;
              if (report.checkedSins.includes(sin)) avoided++;
            }
          });

          if (total === 0) return 0;
          return (avoided / total) * 100;
        });

        return Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
      },

      getSinProgress: (sin) => {
        const { reports } = get();
        let avoided = 0;
        let total = 0;

        Object.values(reports).forEach((report) => {
          if (report.checkedSins.includes(sin) || report.failedSins.includes(sin)) {
            total++;
            if (report.checkedSins.includes(sin)) avoided++;
          }
        });

        if (total === 0) return 0;
        return Math.round((avoided / total) * 100);
      },

      
      toggleMorningReminder: () =>
        set((state) => ({
          morningReminderEnabled: !state.morningReminderEnabled,
        })),

      toggleEveningReminder: () =>
        set((state) => ({
          eveningReminderEnabled: !state.eveningReminderEnabled,
        })),

      resetProfile: () =>
        set({
          hasOnboarded: false,
          onboardingDate: null,
          userReasons: [],
          userReasonsNote: '',
          userSins: [],
          hasPermissionsGranted: false,
          streakStartDate: null,
          streakFreezes: [],
          morningReminderEnabled: true,
          eveningReminderEnabled: true,
          intentions: {},
          reports: {},
        }),
    }),
    {
      name: 'taqwa-storage',
      storage: createJSONStorage(() => AsyncStorage),
      version: 1,
      migrate: async (persistedState: any, version: number) => {
        // Clear old data on version mismatch
        if (version !== 1) {
          return {
            hasOnboarded: false,
            onboardingDate: null,
            userReasons: [],
            userReasonsNote: '',
            userSins: [],
            hasPermissionsGranted: false,
            streakStartDate: null,
            streakFreezes: [],
            intentions: {},
            reports: {},
          } as unknown as TaqwaStoreState;
        }
        return persistedState;
      },
    }
  )
);

export default taqwaStore;
