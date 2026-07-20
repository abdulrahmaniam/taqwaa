import AsyncStorage from '@react-native-async-storage/async-storage';

export interface PrayerTimes {
  Fajr: string;
  Dhuhr: string;
  Asr: string;
  Maghrib: string;
  Isha: string;
}

export interface PrayerTimesData {
  date: string;
  times: PrayerTimes;
}

const getTodayString = (): string => new Date().toISOString().split('T')[0];

export const prayerTimesService = {
  fetchPrayerTimes: async (): Promise<PrayerTimes | null> => {
    try {
      // Get user location from AsyncStorage
      const locationStr = await AsyncStorage.getItem('userLocation');
      if (!locationStr) {
        console.log('No user location available');
        return await prayerTimesService.getLastSavedPrayerTimes();
      }

      const location = JSON.parse(locationStr);
      const { latitude, longitude } = location;
// this this is fucking wrong timing for everysingle prayer ffffffffffffffffffuuuuuuuuuuuuuukkkkkkkkkkkk.
      // Fetch prayer times from API
      const response = await fetch(
        `http://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=2`
      );

      if (!response.ok) {
        console.error('Failed to fetch prayer times:', response.status);
        return await prayerTimesService.getLastSavedPrayerTimes();
      }

      const data = await response.json();
      const timings = data.data.timings;

      const prayerTimes: PrayerTimes = {
        Fajr: timings.Fajr,
        Dhuhr: timings.Dhuhr,
        Asr: timings.Asr,
        Maghrib: timings.Maghrib,
        Isha: timings.Isha,
      };

      // Save to AsyncStorage with today's date
      const prayerData: PrayerTimesData = {
        date: getTodayString(),
        times: prayerTimes,
      };

      await AsyncStorage.setItem('prayerTimes', JSON.stringify(prayerData));
      console.log('Prayer times fetched and saved:', prayerTimes);
      return prayerTimes;
    } catch (error) {
      console.error('Error fetching prayer times:', error);
      return await prayerTimesService.getLastSavedPrayerTimes();
    }
  },

  getLastSavedPrayerTimes: async (): Promise<PrayerTimes | null> => {
    try {
      const prayerDataStr = await AsyncStorage.getItem('prayerTimes');
      if (!prayerDataStr) return null;

      const prayerData: PrayerTimesData = JSON.parse(prayerDataStr);
      return prayerData.times;
    } catch (error) {
      console.error('Error getting last saved prayer times:', error);
      return null;
    }
  },

  convertTo12Hour: (time24: string): string => {
    try {
      const [hours, minutes] = time24.split(':').map(Number);
      const ampm = hours >= 12 ? 'PM' : 'AM';
      const hours12 = hours % 12 || 12;
      return `${hours12}:${minutes.toString().padStart(2, '0')} ${ampm}`;
    } catch (error) {
      return time24;
    }
  },

  getNextPrayer: (prayerTimes: PrayerTimes): { name: string; time: string } | null => {
    try {
      const now = new Date();
      const currentHours = now.getHours();
      const currentMinutes = now.getMinutes();

      const prayers = [
        { name: 'Fajr', time: prayerTimes.Fajr },
        { name: 'Dhuhr', time: prayerTimes.Dhuhr },
        { name: 'Asr', time: prayerTimes.Asr },
        { name: 'Maghrib', time: prayerTimes.Maghrib },
        { name: 'Isha', time: prayerTimes.Isha },
      ];

      for (const prayer of prayers) {
        const [hours, minutes] = prayer.time.split(':').map(Number);
        if (hours > currentHours || (hours === currentHours && minutes > currentMinutes)) {
          return prayer;
        }
      }

      // If no prayer found today, next is Fajr
      return { name: 'Fajr', time: prayerTimes.Fajr };
    } catch (error) {
      console.error('Error getting next prayer:', error);
      return null;
    }
  },
};
