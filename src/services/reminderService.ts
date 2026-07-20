/**
 * Reminder Service
 * Handles scheduling and managing background reminders for fitnah patterns.
 * 
 * Currently configured for time-based reminders.
 * Can be extended with actual notification libraries (notifee, push-notification-ios, etc.)
 */

import { AppState, type AppStateStatus } from 'react-native';
import useStore from '../store/useStore';
import type { FitnahName } from '../types';

// Track the last time we checked reminders (prevent duplicate reminders)
let lastReminderCheckTime: number = 0;

// ─── Format time string like "21:00" into hours and minutes ────────────────
function parseTimeString(timeStr: string): { hours: number; minutes: number } {
  const [hoursStr, minutesStr] = timeStr.split(':');
  return {
    hours: parseInt(hoursStr, 10),
    minutes: parseInt(minutesStr, 10),
  };
}

// ─── Check if current time matches a reminder time (within 5-minute window) ──
function isReminderTimeNow(
  hours: number,
  minutes: number,
  windowMinutes: number = 5
): boolean {
  const now = new Date();
  const currentHours = now.getHours();
  const currentMinutes = now.getMinutes();

  const reminderStart = hours * 60 + minutes;
  const currentTime = currentHours * 60 + currentMinutes;

  return (
    currentTime >= reminderStart &&
    currentTime < reminderStart + windowMinutes
  );
}

// ─── Get upcoming reminders for today ────────────────────────────────────────
export function getUpcomingReminders(): Array<{
  fitnah: FitnahName;
  time: string;
}> {
  const { remindersEnabled, reminderTimes, selectedFitnahs } = useStore.getState();

  if (!remindersEnabled) return [];

  return selectedFitnahs
    .map((fitnah) => ({
      fitnah,
      time: reminderTimes[fitnah] || '12:00',
    }))
    .filter((reminder) => {
      const { hours, minutes } = parseTimeString(reminder.time);
      return isReminderTimeNow(hours, minutes);
    });
}

// ─── Check and trigger reminders ──────────────────────────────────────────────
export function checkReminders(): void {
  const now = Date.now();

  // Debounce: prevent checking more than once per minute
  if (now - lastReminderCheckTime < 60000) {
    return;
  }

  lastReminderCheckTime = now;

  const upcomingReminders = getUpcomingReminders();

  if (upcomingReminders.length > 0) {
    // Send reminders (this is where you'd integrate with a real notification library)
    upcomingReminders.forEach((reminder) => {
      sendReminder(reminder.fitnah);
    });
  }
}

// ─── Send a reminder for a specific fitnah ────────────────────────────────────
function sendReminder(fitnah: FitnahName): void {
  // PLACEHOLDER: This is where you'd integrate with:
  // - notifee
  // - react-native-push-notification-ios
  // - react-native-push-notification
  // - Custom Android foreground services
  
  const reminderMessages: Record<FitnahName, string> = {
    'Doomscrolling': 'Check yourself. What are you scrolling toward?',
    'Music': 'Is this building you up or pulling you down?',
    'Pornography': 'Your future self thanks you for staying strong.',
    'Haram Relationships': 'Protect your intention. You are worth more.',
    'Validation Seeking': 'Your worth is not determined by likes.',
    'Ragebait': 'Pause. Take a breath. What are you really feeling?',
    'Women & Respect': 'Honor. Dignity. Consciousness. Choose it.',
  };

  const message = reminderMessages[fitnah];

  // Log for development/debugging
  console.log(`[REMINDER] ${fitnah}: ${message}`);

  // TODO: Integrate with native notification library
  // Example with notifee:
  // import notifee from '@notifee/react-native';
  // const channelId = await notifee.createChannel({
  //   id: `fitnah-${fitnah}`,
  //   name: `${fitnah} Reminders`,
  // });
  // await notifee.displayNotification({
  //   title: 'Taqwa Check-in',
  //   body: message,
  //   android: {
  //     channelId,
  //     smallIcon: 'ic_launcher', // Reference to drawable
  //   },
  // });
}

// ─── Initialize reminder checking when app is active ───────────────────────────
export function initializeReminders(): void {
  // Start checking reminders when notifications are enabled
  const { remindersEnabled } = useStore.getState();

  if (!remindersEnabled) return;

  // Check on app state changes (foreground, background)
  AppState.addEventListener('change', (state: AppStateStatus) => {
    if (state === 'active') {
      checkReminders();
    }
  });

  // Check immediately
  checkReminders();
}

// ─── Get all reminders for the day (for display in settings) ────────────────────
export function getAllRemindersForDay(): Array<{
  fitnah: FitnahName;
  time: string;
}> {
  const { reminderTimes, selectedFitnahs } = useStore.getState();

  return selectedFitnahs.map((fitnah) => ({
    fitnah,
    time: reminderTimes[fitnah] || '12:00',
  }));
}
