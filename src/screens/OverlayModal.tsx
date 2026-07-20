import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { spacing, radius } from '../theme/colors';
import { overlayService } from '../services/OverlayService';

type Props = NativeStackScreenProps<any, 'Overlay'>;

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

export default function OverlayModal({ navigation }: Props): React.JSX.Element {
  const route = useRoute();
  const prayerName = (route.params as any)?.prayerName || 'Prayer';

  const hadith = useMemo(() => {
    return PRAYER_HADITHS[Math.floor(Math.random() * PRAYER_HADITHS.length)];
  }, []);

  const handlePrayingNow = async () => {
    try {
      await overlayService.savePrayerRecord(prayerName);
      navigation.goBack();
    } catch (error) {
      console.error('Error saving prayer record:', error);
      navigation.goBack();
    }
  };

  const handleRemindLater = async () => {
    try {
      overlayService.scheduleReminder(prayerName, 5 * 60 * 1000); // 5 minutes
      navigation.goBack();
    } catch (error) {
      console.error('Error scheduling reminder:', error);
      navigation.goBack();
    }
  };

  const styles = StyleSheet.create({
    overlayContainer: {
      flex: 1,
      backgroundColor: '#0a0a0a',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: spacing.lg,
    },
    overlayContent: {
      alignItems: 'center',
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.xl,
      width: '100%',
    },
    prayerIcon: {
      fontSize: 60,
      marginBottom: spacing.lg,
    },
    prayerNameText: {
      fontSize: 24,
      fontWeight: '700',
      color: '#f0e6c8',
      marginBottom: spacing.lg,
      textAlign: 'center',
    },
    hadithContainer: {
      backgroundColor: '#0a0a0a',
      borderRadius: radius.md,
      padding: spacing.lg,
      marginBottom: spacing.lg,
      maxHeight: 200,
    },
    hadithText: {
      fontSize: 14,
      color: '#f0e6c8',
      lineHeight: 22,
      marginBottom: spacing.md,
      fontStyle: 'italic',
    },
    hadithSource: {
      fontSize: 12,
      color: '#8a7d5a',
      textAlign: 'right',
    },
    buttonsContainer: {
      gap: spacing.md,
      width: '100%',
    },
    prayingButton: {
      backgroundColor: '#2d6a4f',
      borderRadius: radius.md,
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.lg,
      alignItems: 'center',
    },
    prayingButtonText: {
      color: '#f0e6c8',
      fontSize: 16,
      fontWeight: '600',
    },
    remindButton: {
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: '#2d6a4f',
      borderRadius: radius.md,
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.lg,
      alignItems: 'center',
    },
    remindButtonText: {
      color: '#2d6a4f',
      fontSize: 16,
      fontWeight: '600',
    },
  });

  return (
    <SafeAreaView style={styles.overlayContainer}>
      <View style={styles.overlayContent}>
        <Text style={styles.prayerIcon}>🕌</Text>
        <Text style={styles.prayerNameText}>It's time for {prayerName}</Text>

        <View style={styles.hadithContainer}>
          <Text style={styles.hadithText}>{hadith.text}</Text>
          <Text style={styles.hadithSource}>— {hadith.source}</Text>
        </View>

        <View style={styles.buttonsContainer}>
          <TouchableOpacity
            style={styles.prayingButton}
            onPress={handlePrayingNow}
            activeOpacity={0.8}
          >
            <Text style={styles.prayingButtonText}>I'm praying now 🤲</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.remindButton}
            onPress={handleRemindLater}
            activeOpacity={0.8}
          >
            <Text style={styles.remindButtonText}>Remind me in 5 mins</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
