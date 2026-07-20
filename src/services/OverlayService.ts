import React from 'react';
import { Text } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Prayer hadith collection
// koi bakwas nahi kary ga ispr
const PRAYER_HADITHS = [
  {
    text: '"Prayer is the pillar of religion. Whoever establishes prayer establishes religion, and whoever abandons prayer abandons religion."',
    source: 'Tirmidhi',
  },
  {
    text: '"The best of deeds is prayer at its (right) time."',
    source: 'Tirmidhi',
  },
  {
    text: '"Verily, those who have believed and done righteous deeds and established prayer and given zakah - they will have their reward with their Lord."',
    source: 'Quran 2:277',
  },
  {
    text: '"And be steadfast in prayer; and practice regular charity."',
    source: 'Quran 2:43',
  },
  {
    text: '"Indeed, I am close. I respond to the invocation when the supplicant calls upon Me."',
    source: 'Quran 2:186',
  },
  {
    text: '"Prayer is the conversation between the servant and their Lord."',
    source: 'Islamic Teaching',
  },
  {
    text: '"The one who established prayer has established the foundation of religion."',
    source: 'Islamic Tradition',
  },
  {
    text: '"Prayer is the key to Paradise and the wall against Hell."',
    source: 'Islamic Saying',
  },
];

interface OverlayOptions {
  prayerName: string;
  onPrayingNow?: () => void;
  onRemindLater?: () => void;
}

class OverlayService {
  private overlayEnabled = false;
  private reminderTimeouts: Map<string, any> = new Map();

  async initialize(): Promise<void> {
    try {
      const enabled = await AsyncStorage.getItem('overlayEnabled');
      this.overlayEnabled = enabled === 'true';
    } catch (error) {
      console.error('Error initializing OverlayService:', error);
      this.overlayEnabled = false;
    }
  }

  async isEnabled(): Promise<boolean> {
    try {
      const enabled = await AsyncStorage.getItem('overlayEnabled');
      return enabled === 'true';
    } catch (error) {
      console.error('Error checking overlay status:', error);
      return false;
    }
  }

  getRandomHadith(): typeof PRAYER_HADITHS[0] {
    return PRAYER_HADITHS[Math.floor(Math.random() * PRAYER_HADITHS.length)];
  }

  async savePrayerRecord(prayerName: string): Promise<void> {
    try {
      const today = new Date().toISOString().split('T')[0];
      const key = `prayer_${today}`;
      const prayed = await AsyncStorage.getItem(key);
      const prayers = prayed ? JSON.parse(prayed) : [];
      
      if (!prayers.includes(prayerName)) {
        prayers.push(prayerName);
        await AsyncStorage.setItem(key, JSON.stringify(prayers));
      }
    } catch (error) {
      console.error('Error saving prayer record:', error);
    }
  }

  scheduleReminder(prayerName: string, delayMs: number = 5 * 60 * 1000): void {
    // Clear any existing reminder for this prayer
    const existingTimeout = this.reminderTimeouts.get(prayerName);
    if (existingTimeout) {
      clearTimeout(existingTimeout);
    }

    // Schedule new reminder
    const timeout = setTimeout(() => {
      this.reminderTimeouts.delete(prayerName);
      // In actual implementation, this would trigger showing the overlay again
      console.log(`Reminder scheduled for ${prayerName} after 5 minutes`);
    }, delayMs);

    this.reminderTimeouts.set(prayerName, timeout);
  }

  cancelReminder(prayerName: string): void {
    const timeout = this.reminderTimeouts.get(prayerName);
    if (timeout) {
      clearTimeout(timeout);
      this.reminderTimeouts.delete(prayerName);
    }
  }

  dispose(): void {
    // Clear all pending timeouts
    this.reminderTimeouts.forEach((timeout) => clearTimeout(timeout));
    this.reminderTimeouts.clear();
  }
}

export const overlayService = new OverlayService();
