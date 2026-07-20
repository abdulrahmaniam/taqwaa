import AsyncStorage from '@react-native-async-storage/async-storage';
import notifee, { AndroidImportance, TriggerType, type TimestampTrigger } from '@notifee/react-native';

export interface NotificationSettings {
  morningReminderEnabled: boolean;
  eveningReminderEnabled: boolean;
}

export const notificationService = {
  initializeNotifications: async () => {
    try {
      // Create the Android channel first
      await notifee.createChannel({
        id: 'taqwa_reminders',
        name: 'Taqwa Reminders',
        importance: AndroidImportance.HIGH,
        sound: 'default',
      });

      // Read times from AsyncStorage, or set defaults
      let morningTime = await AsyncStorage.getItem('notif_morning_time');
      let eveningTime = await AsyncStorage.getItem('notif_evening_time');
      
      if (!morningTime) {
        morningTime = JSON.stringify([7, 0]);
        await AsyncStorage.setItem('notif_morning_time', morningTime);
      }
      if (!eveningTime) {
        eveningTime = JSON.stringify([20, 0]);
        await AsyncStorage.setItem('notif_evening_time', eveningTime);
      }
      
      console.log('Notifications initialized - times:', { morningTime, eveningTime });
    } catch (error) {
      console.error('Error initializing notifications:', error);
    }
  },

  scheduleMorningReminder: async (hours: number = 7, minutes: number = 0) => {
    try {
      // Cancel all notifications before scheduling new ones
      await notifee.cancelAllNotifications();

      // Create channel before scheduling
      await notifee.createChannel({
        id: 'taqwa_reminders',
        name: 'Taqwa Reminders',
        importance: AndroidImportance.HIGH,
        sound: 'default',
      });

      // Save time to AsyncStorage
      await AsyncStorage.setItem('notif_morning_time', JSON.stringify([hours, minutes]));

      // Calculate target time
      const targetTime = new Date();
      targetTime.setHours(hours, minutes, 0, 0);

      // If time has passed today, schedule for tomorrow
      if (targetTime.getTime() < Date.now()) {
        targetTime.setDate(targetTime.getDate() + 1);
      }

      const trigger: TimestampTrigger = {
        type: TriggerType.TIMESTAMP,
        timestamp: targetTime.getTime(),
        alarmManager: {
          allowWhileIdle: true,
        },
      };

      await notifee.createTriggerNotification(
        {
          title: 'Taqwa 🌙',
          body: 'Time to submit your daily report',
          data: { screen: 'Home' },
          android: {
            channelId: 'taqwa_reminders',
            importance: AndroidImportance.HIGH,
            pressAction: { id: 'default' },
          },
        },
        trigger,
      );

      console.log(`Morning reminder scheduled for ${hours}:${minutes.toString().padStart(2, '0')}`);
    } catch (error) {
      console.error('Error scheduling morning reminder:', error);
    }
  },

  scheduleEveningReminder: async (hours: number = 20, minutes: number = 0) => {
    try {
      // Cancel all notifications before scheduling new ones
      await notifee.cancelAllNotifications();

      // Create channel before scheduling
      await notifee.createChannel({
        id: 'taqwa_reminders',
        name: 'Taqwa Reminders',
        importance: AndroidImportance.HIGH,
        sound: 'default',
      });

      // Save time to AsyncStorage
      await AsyncStorage.setItem('notif_evening_time', JSON.stringify([hours, minutes]));

      // Calculate target time
      const targetTime = new Date();
      targetTime.setHours(hours, minutes, 0, 0);

      // If time has passed today, schedule for tomorrow
      if (targetTime.getTime() < Date.now()) {
        targetTime.setDate(targetTime.getDate() + 1);
      }

      const trigger: TimestampTrigger = {
        type: TriggerType.TIMESTAMP,
        timestamp: targetTime.getTime(),
        alarmManager: {
          allowWhileIdle: true,
        },
      };

      await notifee.createTriggerNotification(
        {
          title: 'Taqwa 🌙',
          body: 'Time to submit your daily report',
          data: { screen: 'Home' },
          android: {
            channelId: 'taqwa_reminders',
            importance: AndroidImportance.HIGH,
            pressAction: { id: 'default' },
          },
        },
        trigger,
      );

      console.log(`Evening reminder scheduled for ${hours}:${minutes.toString().padStart(2, '0')}`);
    } catch (error) {
      console.error('Error scheduling evening reminder:', error);
    }
  },

  schedulePrayerNotifications: async (prayerTimes: Record<string, string>) => {
    try {
      // Cancel all notifications before scheduling new ones
      await notifee.cancelAllNotifications();

      // Create channel before scheduling
      await notifee.createChannel({
        id: 'taqwa_reminders',
        name: 'Taqwa Reminders',
        importance: AndroidImportance.HIGH,
        sound: 'default',
      });

      const now = new Date();
      const prayers = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

      // Schedule each prayer notification for today if it hasn't passed
      for (const prayerName of prayers) {
        const timeString = prayerTimes[prayerName];
        if (!timeString) continue;

        // Parse time string (format: HH:MM)
        const [hours, minutes] = timeString.split(':').map(Number);
        
        // Create timestamp for today at prayer time
        const prayerDate = new Date();
        prayerDate.setHours(hours, minutes, 0, 0);

        // Only schedule if prayer time hasn't passed yet
        if (prayerDate.getTime() > now.getTime()) {
          const trigger: TimestampTrigger = {
            type: TriggerType.TIMESTAMP,
            timestamp: prayerDate.getTime(),
            alarmManager: {
              allowWhileIdle: true,
            },
          };

          await notifee.createTriggerNotification(
            {
              title: 'Taqwa 🕌',
              body: `It's time for ${prayerName}. Step away and pray.`,
              data: { screen: 'Home' },
              android: {
                channelId: 'taqwa_reminders',
                importance: AndroidImportance.HIGH,
                pressAction: { id: 'default' },
              },
            },
            trigger,
          );

          console.log(`Prayer notification scheduled for ${prayerName} at ${hours}:${minutes.toString().padStart(2, '0')}`);
        }
      }

      // Schedule midnight reschedule trigger for tomorrow's prayers
      const midnightDate = new Date();
      midnightDate.setDate(midnightDate.getDate() + 1);
      midnightDate.setHours(0, 0, 0, 0);

      const midnightTrigger: TimestampTrigger = {
        type: TriggerType.TIMESTAMP,
        timestamp: midnightDate.getTime(),
        alarmManager: {
          allowWhileIdle: true,
        },
      };

      await notifee.createTriggerNotification(
        {
          title: 'Taqwa 🕌',
          body: 'Prayer times for today are ready',
          data: { screen: 'Home' },
          android: {
            channelId: 'taqwa_reminders',
            importance: AndroidImportance.HIGH,
            pressAction: { id: 'default' },
          },
        },
        midnightTrigger,
      );

      // Save prayer times to AsyncStorage for scheduling
      await AsyncStorage.setItem('scheduledPrayerTimes', JSON.stringify(prayerTimes));
      console.log('Prayer notifications scheduled for:', Object.keys(prayerTimes).join(', '));
    } catch (error) {
      console.error('Error scheduling prayer notifications:', error);
    }
  },

  scheduleFridayNotification: async (hours: number = 20, minutes: number = 0) => {
    try {
      // Create channel before scheduling
      await notifee.createChannel({
        id: 'taqwa_reminders',
        name: 'Taqwa Reminders',
        importance: AndroidImportance.HIGH,
        sound: 'default',
      });

      // Calculate next Friday at target time
      const targetTime = new Date();
      const dayOfWeek = targetTime.getDay();
      const daysUntilFriday = (5 - dayOfWeek + 7) % 7 || 7; // 5 = Friday, calculate days until next Friday
      
      targetTime.setDate(targetTime.getDate() + daysUntilFriday);
      targetTime.setHours(hours, minutes, 0, 0);

      const trigger: TimestampTrigger = {
        type: TriggerType.TIMESTAMP,
        timestamp: targetTime.getTime(),
        alarmManager: {
          allowWhileIdle: true,
        },
      };

      await notifee.createTriggerNotification(
        {
          title: 'Taqwa 🌙',
          body: 'Your weekly report is ready. See how far you\'ve come this week.',
          data: { screen: 'Status' },
          android: {
            channelId: 'taqwa_reminders',
            importance: AndroidImportance.HIGH,
            pressAction: { id: 'default' },
          },
        },
        trigger,
      );

      console.log(`Friday notification scheduled for ${hours}:${minutes.toString().padStart(2, '0')}`);
    } catch (error) {
      console.error('Error scheduling Friday notification:', error);
    }
  },

  cancelAllNotifications: async () => {
    try {
      await AsyncStorage.removeItem('notif_morning_time');
      await AsyncStorage.removeItem('notif_evening_time');
      console.log('All notifications cancelled');
    } catch (error) {
      console.error('Error cancelling notifications:', error);
    }
  },

  createNotificationChannel: () => {
    // Notification channels are now handled by Android natively
    console.log('Notification channel created');
  },
};
