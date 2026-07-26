import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  AppState,
  AppStateStatus,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { format } from 'date-fns';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { spacing, radius } from '../theme/colors';
import taqwaStore from '../store/taqwaStore';
import { prayerTimesService, PrayerTimes } from '../services/prayerTimesService';
import { getAyatForSin, getRotatedSin, getAyatForSinByType } from '../services/ayatHadithService';
import type { AyatHadith } from '../services/ayatHadithService';
import { useTaqwaToast } from '../components/TaqwaToast';
import { TaqwaModal } from '../components/TaqwaModal';

export default memo(function HomeTab(): React.JSX.Element {
  const navigation = useNavigation<NativeStackNavigationProp<any>>();
  const [todayIntention, setTodayIntention] = useState('');
  const [intentionNote, setIntentionNote] = useState('');
  const [isIntentionLocked, setIsIntentionLocked] = useState(false);
  const [savedIntention, setSavedIntention] = useState<any>(null);
  const [dailyAyat, setDailyAyat] = useState<AyatHadith | null>(null);
  const [prayerTimes, setPrayerTimes] = useState<PrayerTimes | null>(null);
  const [morningTime, setMorningTime] = useState<[number, number] | null>(null);
  const [eveningTime, setEveningTime] = useState<[number, number] | null>(null);
  const [enabledFeatures, setEnabledFeatures] = useState<string[]>([]);
  const [currentHour, setCurrentHour] = useState(() => new Date().getHours());
  const [currentMinutes, setCurrentMinutes] = useState(() => new Date().getMinutes());
  const [eveningReportSins, setEveningReportSins] = useState<Record<string, boolean>>({});
  const [eveningNote, setEveningNote] = useState('');
  const [showConfirmReportModal, setShowConfirmReportModal] = useState(false);
  const [showSuccessReportModal, setShowSuccessReportModal] = useState(false);
  const [isSubmittingReport, setIsSubmittingReport] = useState(false);
  const [isReportLocked, setIsReportLocked] = useState(false);
  const [existingReport, setExistingReport] = useState<any>(null);
  const [prayerModalVisible, setPrayerModalVisible] = useState(false);
  const [prayerModalName, setPrayerModalName] = useState<string | null>(null);
  const [showEveningReport, setShowEveningReport] = useState(false);
  const [reportSubmitted, setReportSubmitted] = useState(false);
  
  const { showToast } = useTaqwaToast();

  const onboardingDate = taqwaStore((s) => s.onboardingDate);
  const setIntention = taqwaStore((s) => s.setIntention);
  const submitReport = taqwaStore((s) => s.submitReport);
  const userSins = taqwaStore((s) => s.userSins);
  
  // Calculate days since installation
  const daysCount = useMemo(() => {
    if (!onboardingDate) return 0;
    const onboard = new Date(onboardingDate);
    const now = new Date();
    const diffTime = now.getTime() - onboard.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24)) + 1;
  }, [onboardingDate]);

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);
  const todayFormatted = useMemo(() => format(new Date(), 'yyyy-MM-dd'), []);
  
  const isMorningTime = useMemo(() => {
    if (!morningTime) return false;
    return currentHour > morningTime[0] || (currentHour === morningTime[0] && currentMinutes >= morningTime[1]);
  }, [currentHour, currentMinutes, morningTime]);
  
  const isEveningTime = useMemo(() => {
    if (!eveningTime) return false;
    return currentHour > eveningTime[0] || (currentHour === eveningTime[0] && currentMinutes >= eveningTime[1]);
  }, [currentHour, currentMinutes, eveningTime]);

  // Visibility checks: when forms should be shown
  const isIntentionVisible = useMemo(() => {
    // Morning intention visible from 00:00 (midnight)
    return currentHour >= 0;
  }, [currentHour]);

  const isReportVisible = useMemo(() => {
    // Evening report visible from 19:00 (7pm)
    return currentHour >= 19;
  }, [currentHour]);

  const dayName = useMemo(() => format(new Date(), 'EEEE'), []);
  const dateStr = useMemo(() => format(new Date(), 'MMM d, yyyy'), []);

  // Load intention with date validation
  useFocusEffect(
    useCallback(() => {
      const loadIntention = async () => {
        try {
          const intentionKey = `intention_${todayFormatted}`;
          const saved = await AsyncStorage.getItem(intentionKey);
          if (saved) {
            const parsed = JSON.parse(saved);
            setSavedIntention(parsed);
            setTodayIntention(parsed.goal || '');
            setIntentionNote(parsed.note || '');
            setIsIntentionLocked(true);
          } else {
            // No intention for today - show fresh form
            setSavedIntention(null);
            setTodayIntention('');
            setIntentionNote('');
            setIsIntentionLocked(false);
          }
        } catch (error) {
          console.error('Error loading intention:', error);
          setSavedIntention(null);
          setTodayIntention('');
          setIntentionNote('');
          setIsIntentionLocked(false);
        }
      };
      loadIntention();
    }, [todayFormatted])
  );

  const loadEnabledFeatures = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem('enabledFeatures');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setEnabledFeatures(parsed);
          return;
        }
      }
    } catch (error) {
      console.error('Error loading enabled features:', error);
    }
    setEnabledFeatures([
      'Tasbeeh Counter',
      'Daily Duas',
      'Prayer Times display',
      'Distraction Blocker at prayer time',
      'Weekly Friday Report',
      'Morning intention reminder',
      'Evening report reminder',
    ]);
  }, []);

  const checkTimes = useCallback(async () => {
    try {
      const now = new Date();
      const currentHourVal = now.getHours();
      const currentMinVal = now.getMinutes();
      
      // Check if it's time to show evening report
      const eveningTimeStr = await AsyncStorage.getItem('notif_evening_time');
      if (eveningTimeStr) {
        const [evHour, evMin] = JSON.parse(eveningTimeStr);
        const isPastEveningTime = currentHourVal > evHour || (currentHourVal === evHour && currentMinVal >= evMin);
        setShowEveningReport(isPastEveningTime);
      }
      
      // Check if report already submitted today
      const today = new Date().toISOString().split('T')[0];
      const reportKey = `report_${today}`;
      const existingReportStr = await AsyncStorage.getItem(reportKey);
      setReportSubmitted(!!existingReportStr);
    } catch (error) {
      console.error('Error checking times:', error);
    }
  }, []);

  useFocusEffect(
    React.useCallback(() => {
      void loadEnabledFeatures();
      const now = new Date();
      setCurrentHour(now.getHours());
      setCurrentMinutes(now.getMinutes());
      // Initialize evening report sins from userSins
      if (userSins && userSins.length > 0) {
        const sinsMap: Record<string, boolean> = {};
        userSins.forEach((sin) => {
          sinsMap[sin] = false;
        });
        setEveningReportSins(sinsMap);
      }
      
      // Check for prayer alert from notification
      const checkPrayerAlert = async () => {
        try {
          const show = await AsyncStorage.getItem('showPrayerAlert');
          const prayerName = await AsyncStorage.getItem('prayerAlertName');
          if (show === 'true' && prayerName) {
            await AsyncStorage.removeItem('showPrayerAlert');
            await AsyncStorage.removeItem('prayerAlertName');
            setPrayerModalName(prayerName);
            setPrayerModalVisible(true);
          }
        } catch (error) {
          console.error('Error checking prayer alert:', error);
        }
      };
      
      void checkPrayerAlert();
    }, [loadEnabledFeatures, userSins])
  );

  // Check evening report timing whenever app comes to foreground
  useFocusEffect(
    React.useCallback(() => {
      void checkTimes();
      
      const subscription = AppState.addEventListener('change', (state: AppStateStatus) => {
        if (state === 'active') {
          void checkTimes();
        }
      });
      
      return () => {
        subscription.remove();
      };
    }, [checkTimes])
  );

  useEffect(() => {
    const dayOfMonth = new Date().getDate();
    const rotatedSin = getRotatedSin(userSins, dayOfMonth);
    
    // Odd days (1, 3, 5...) show Ayat, even days (2, 4, 6...) show Hadith
    const type = dayOfMonth % 2 === 1 ? 'ayat' : 'hadith';
    const reminder = getAyatForSinByType(rotatedSin, dayOfMonth, type);
    setDailyAyat(reminder);
    
    // Load notification times from AsyncStorage
    const loadTimes = async () => {
      try {
        const morningTimeStr = await AsyncStorage.getItem('notif_morning_time');
        const eveningTimeStr = await AsyncStorage.getItem('notif_evening_time');
        
        if (morningTimeStr) {
          setMorningTime(JSON.parse(morningTimeStr));
        }
        if (eveningTimeStr) {
          setEveningTime(JSON.parse(eveningTimeStr));
        }
      } catch (error) {
        console.error('Error loading notification times:', error);
      }
    };
    
    loadTimes();
    
    // Fetch prayer times
    const fetchPrayers = async () => {
      const prayers = await prayerTimesService.fetchPrayerTimes();
      if (prayers) {
        setPrayerTimes(prayers);
      }
    };
    fetchPrayers();
  }, [userSins]);

  // Check if report already submitted today
  useEffect(() => {
    const checkExistingReport = async () => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const reportKey = `report_${today}`;
        const savedReport = await AsyncStorage.getItem(reportKey);
        if (savedReport) {
          const parsed = JSON.parse(savedReport);
          setExistingReport(parsed);
          setIsReportLocked(true);
        }
      } catch (error) {
        console.error('Error checking existing report:', error);
      }
    };
    checkExistingReport();
  }, []);

  // Check prayer alert when app comes to foreground
  useEffect(() => {
    const checkPrayerAlertFromStorage = async () => {
      try {
        const show = await AsyncStorage.getItem('showPrayerAlert');
        const prayerName = await AsyncStorage.getItem('prayerAlertName');
        if (show === 'true' && prayerName) {
          await AsyncStorage.removeItem('showPrayerAlert');
          await AsyncStorage.removeItem('prayerAlertName');
          setPrayerModalName(prayerName);
          setPrayerModalVisible(true);
        }
      } catch (error) {
        console.error('Error checking prayer alert:', error);
      }
    };

    const subscription = AppState.addEventListener('change', (state: AppStateStatus) => {
      if (state === 'active') {
        void checkPrayerAlertFromStorage();
      }
    });

    return () => {
      subscription.remove();
    };
  }, []);

  // Timer to update current time every 10 seconds for real-time visibility of evening report
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentHour(now.getHours());
      setCurrentMinutes(now.getMinutes());
    };

    // Update immediately
    updateTime();

    // Update every 10 seconds to ensure UI reflects the current time quickly
    const intervalId = setInterval(updateTime, 10000);

    return () => {
      clearInterval(intervalId);
    };
  }, []);

  const isFeatureEnabled = useCallback(
    (name: string) => enabledFeatures.length === 0 || enabledFeatures.includes(name),
    [enabledFeatures]
  );

  const toggleSinSelection = useCallback((sin: string) => {
    setEveningReportSins((prev) => ({
      ...prev,
      [sin]: !prev[sin],
    }));
  }, []);

  const handleSubmitEveningReport = useCallback(async () => {
    // Show confirmation modal instead of immediately submitting
    setShowConfirmReportModal(true);
  }, []);

  const handleConfirmReportSubmit = useCallback(async () => {
    setShowConfirmReportModal(false);
    setIsSubmittingReport(true);
    try {
      const selectedSins = Object.keys(eveningReportSins).filter((sin) => eveningReportSins[sin]);
      const today = new Date().toISOString().split('T')[0];
      
      // Save to Zustand store (which also saves to AsyncStorage via persist middleware)
      submitReport(today, selectedSins as any, [], eveningNote);
      
      // Immediately save to AsyncStorage with date key for instant display elsewhere
      const reportData = {
        date: today,
        checkedSins: selectedSins,
        failedSins: [],
        note: eveningNote,
      };
      await AsyncStorage.setItem(`report_${today}`, JSON.stringify(reportData));
      
      // Lock the report immediately
      setExistingReport(reportData);
      setIsReportLocked(true);
      setReportSubmitted(true);
      
      // Show success modal
      setShowSuccessReportModal(true);
      setTimeout(() => {
        setShowSuccessReportModal(false);
        setEveningNote('');
        const sinsMap: Record<string, boolean> = {};
        if (userSins && userSins.length > 0) {
          userSins.forEach((sin) => {
            sinsMap[sin] = false;
          });
          setEveningReportSins(sinsMap);
        }
      }, 2000);
    } catch (error) {
      console.error('Error saving evening report:', error);
      showToast('Failed to save evening report', 'error');
    } finally {
      setIsSubmittingReport(false);
    }
  }, [eveningReportSins, eveningNote, userSins, showToast, submitReport]);

 const styles = StyleSheet.create({
  container: {
     paddingTop: 35,
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  header: {
    marginBottom: spacing.xl,
  },
  greeting: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f0e6c8',
    marginBottom: spacing.xs,
  },
  dateText: {
    fontSize: 14,
    color: '#8a7d5a',
  },
  streakBadge: {
    backgroundColor: 'rgba(45,106,79,0.15)',
    borderWidth: 1,
    borderColor: '#2d6a4f',
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.xl,
    alignItems: 'center',
  },
  streakText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#2d6a4f',
  },
  hadithCard: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  hadithHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  hadithLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#8a7d5a',
  },
  categoryBadge: {
    backgroundColor: '#2d6a4f',
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: spacing.md,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#f0e6c8',
  },
  arabicContainer: {
    marginVertical: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: '#0a0a0a',
    borderRadius: radius.md,
    minHeight: 80,
    justifyContent: 'center',
  },
  arabicText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#f0e6c8',
    textAlign: 'right',
    lineHeight: 28,
  },
  hadithText: {
    fontSize: 15,
    color: '#f0e6c8',
    lineHeight: 24,
    fontStyle: 'italic',
    marginBottom: spacing.md,
  },
  hadithSource: {
    fontSize: 12,
    color: '#8a7d5a',
    marginBottom: spacing.lg,
  },
  readMoreButton: {
    backgroundColor: '#2d6a4f',
    borderRadius: radius.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    marginTop: spacing.md,
  },
  readMoreText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f0e6c8',
  },
  intentionPrompt: {
    backgroundColor: '#141407',
    borderWidth: 1,
    borderColor: '#2d6a4f',
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  intentionPromptLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2d6a4f',
  },
  intentionPromptText: {
    fontSize: 13,
    color: '#8a7d5a',
    marginTop: spacing.sm,
  },
  intentionForm: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  formLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f0e6c8',
    marginBottom: spacing.md,
  },
  input: {
    backgroundColor: '#141407',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.md,
    padding: spacing.md,
    color: '#f0e6c8',
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: spacing.lg,
  },
  lockInButton: {
    backgroundColor: '#2d6a4f',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f0e6c8',
  },
  savedIntentionCard: {
    backgroundColor: 'rgba(45,106,79,0.15)',
    borderWidth: 1,
    borderColor: '#2d6a4f',
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  savedLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#2d6a4f',
    marginBottom: spacing.sm,
  },
  savedIntention: {
    fontSize: 16,
    fontWeight: '500',
    color: '#f0e6c8',
    marginBottom: spacing.md,
    lineHeight: 24,
  },
  savedNote: {
    fontSize: 13,
    color: '#8a7d5a',
    fontStyle: 'italic',
  },
  eveningPrompt: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  eveningPromptLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2d6a4f',
    marginBottom: spacing.md,
  },
  evenuingReportForm: {
    marginBottom: spacing.md,
  },
  sinCheckboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    borderBottomWidth: 1,
    borderBottomColor: '#2a2710',
  },
  sinName: {
    fontSize: 14,
    color: '#f0e6c8',
    flex: 1,
  },
  sinCheckbox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxText: {
    fontSize: 16,
    color: '#2d6a4f',
    fontWeight: '600',
  },
  noteInputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f0e6c8',
    marginBottom: spacing.md,
    marginTop: spacing.md,
  },
  noteInput: {
    backgroundColor: '#141407',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.md,
    padding: spacing.md,
    color: '#f0e6c8',
    minHeight: 80,
    textAlignVertical: 'top',
    marginBottom: spacing.lg,
  },
  submitEveningButton: {
    backgroundColor: '#2d6a4f',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
  },
  submitEveningButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f0e6c8',
  },
  prayerCard: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  prayerCardTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#f0e6c8',
    marginBottom: spacing.lg,
  },
  prayerListContainer: {
    width: '100%',
  },
  prayerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: '#0a0a0a',
  },
  prayerRowNext: {
    backgroundColor: '#141407',
    borderLeftWidth: 3,
    borderLeftColor: '#2d6a4f',
  },
  prayerNameRow: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8a7d5a',
  },
  prayerNameRowNext: {
    color: '#2d6a4f',
  },
  prayerTimeRow: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#f0e6c8',
  },
  prayerTimeRowNext: {
    color: '#f0e6c8',
  },
  prayerDivider: {
    height: 1,
    backgroundColor: '#2a2710',
  },
  tasbeehCard: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  tasbeehCardLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f0e6c8',
    marginBottom: spacing.sm,
  },
  tasbeehCardDescription: {
    fontSize: 13,
    color: '#8a7d5a',
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  tasbeehCardArrow: {
    fontSize: 12,
    color: '#2d6a4f',
    fontWeight: '500',
  },
  duasCard: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.md,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  duasCardLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f0e6c8',
    marginBottom: spacing.sm,
  },
  duasCardDescription: {
    fontSize: 13,
    color: '#8a7d5a',
    marginBottom: spacing.md,
    lineHeight: 20,
  },
  duasCardArrow: {
    fontSize: 12,
    color: '#2d6a4f',
    fontWeight: '500',
  },
  confirmReportModalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.85)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  confirmReportModal: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2d6a4f',
    borderRadius: radius.lg,
    padding: spacing.xl,
    width: '85%',
    maxWidth: 380,
  },
  confirmReportModalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#f0e6c8',
    marginBottom: spacing.md,
    textAlign: 'center',
  },
  confirmReportModalMessage: {
    fontSize: 14,
    color: '#8a7d5a',
    lineHeight: 20,
    marginBottom: spacing.xl,
    textAlign: 'center',
  },
  confirmReportModalButtons: {
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'space-between',
  },
  confirmReportModalButton: {
    flex: 1,
    paddingVertical: spacing.md,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelReportButton: {
    backgroundColor: '#141407',
    borderWidth: 1,
    borderColor: '#2a2710',
  },
  cancelReportButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#8a7d5a',
  },
  submitReportButtonModal: {
    backgroundColor: '#2d6a4f',
  },
  submitReportButtonModalText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0a0a0a',
  },
});
  const handleSetIntention = useCallback(async () => {
    if (!todayIntention.trim()) {
      showToast('Please enter your intention', 'error');
      return;
    }
    try {
      // Save to store for general purposes
      setIntention(today, todayIntention, intentionNote);
      
      // Also save directly to AsyncStorage with date-keyed format for easy retrieval
      const intentionKey = `intention_${todayFormatted}`;
      await AsyncStorage.setItem(
        intentionKey,
        JSON.stringify({ goal: todayIntention, note: intentionNote, date: todayFormatted })
      );
      
      setTodayIntention('');
      setIntentionNote('');
      setIsIntentionLocked(true);
      setSavedIntention({ goal: todayIntention, note: intentionNote, date: todayFormatted });
      showToast('Intention locked for today', 'success');
    } catch (error) {
      console.error('Error saving intention:', error);
      showToast('Failed to save intention', 'error');
    }
  }, [todayIntention, intentionNote, today, todayFormatted, setIntention, showToast]);

  const nextPrayer = useMemo(() => {
    if (!prayerTimes) return null;
    return prayerTimesService.getNextPrayer(prayerTimes);
  }, [prayerTimes]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#0a0a0a' }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Greeting & Date */}
        <View style={styles.header}>
          <Text style={[styles.greeting, { color: '#f0e6c8' }]}>Assalamu Alaikum</Text>
          <Text style={[styles.dateText, { color: '#8a7d5a' }]}>
            {dayName}, {dateStr}
          </Text>
        </View>

        {/* Days Count */}
        <View style={styles.streakBadge}>
          <Text style={[styles.streakText, { color: '#2d6a4f' }]}>Day {daysCount}</Text>
        </View>

        {/* Daily Hadith */}
        {dailyAyat && (
          <View style={styles.hadithCard}>
            <View style={styles.hadithHeader}>
            <Text style={[styles.hadithLabel, { color: '#8a7d5a' }]}>Daily Reflection</Text>
              <View style={styles.categoryBadge}>
                <Text style={[styles.categoryBadgeText, { color: '#f0e6c8' }]}>{dailyAyat.category}</Text>
              </View>
            </View>

            {/* Arabic */}
            <View style={styles.arabicContainer}>
              <Text style={styles.arabicText}>{dailyAyat.arabic}</Text>
            </View>

            {/* English Translation */}
            <Text style={[styles.hadithText, { color: '#f0e6c8' }]}>"{dailyAyat.english}"</Text>
            <Text style={[styles.hadithSource, { color: '#8a7d5a' }]}>- {dailyAyat.source}</Text>

            {/* Read More Button */}
            <TouchableOpacity
              style={styles.readMoreButton}
              onPress={() =>
                navigation.navigate('AyatDetail', { ayat: dailyAyat })
              }
              activeOpacity={0.8}
            >
              <Text style={[styles.readMoreText, { color: '#f0e6c8' }]}>Read Full Context →</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Prayer Times */}
        {isFeatureEnabled('Prayer Times display') && prayerTimes && (
          <View style={styles.prayerCard}>
            <Text style={styles.prayerCardTitle}>Today's Prayer Times</Text>
            
            <View style={styles.prayerListContainer}>
              {Object.entries(prayerTimes).map(([prayerName, time], index) => {
                const isNextPrayer = nextPrayer && nextPrayer.name === prayerName;
                return (
                  <View key={prayerName}>
                    <View
                      style={[
                        styles.prayerRow,
                        isNextPrayer && styles.prayerRowNext,
                      ]}
                    >
                      <Text style={[styles.prayerNameRow, isNextPrayer && styles.prayerNameRowNext]}>
                        {prayerName}
                      </Text>
                      <Text style={[styles.prayerTimeRow, isNextPrayer && styles.prayerTimeRowNext]}>
                        {prayerTimesService.convertTo12Hour(time)}
                      </Text>
                    </View>
                    {index < Object.entries(prayerTimes).length - 1 && (
                      <View style={styles.prayerDivider} />
                    )}
                  </View>
                );
              })}
            </View>
          </View>
        )}

        {/* Morning Intention Section - Visible from 00:00 (midnight), notification at user-set time */}
        {isFeatureEnabled('Morning intention reminder') && isIntentionVisible && (
          <View>
            {!savedIntention && (
              <View style={styles.eveningPrompt}>
                <Text style={styles.eveningPromptLabel}>☀️ Set your intention for today</Text>
                <View style={styles.evenuingReportForm}>
                  <Text style={styles.formLabel}>What do you want to achieve today?</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="My intention for today..."
                    placeholderTextColor={'#8a7d5a'}
                    value={todayIntention}
                    onChangeText={setTodayIntention}
                    multiline
                  />

                  <Text style={styles.formLabel}>A note to yourself for today</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Optional note..."
                    placeholderTextColor={'#8a7d5a'}
                    value={intentionNote}
                    onChangeText={setIntentionNote}
                    multiline
                  />
                </View>

                <TouchableOpacity style={styles.submitEveningButton} onPress={handleSetIntention} activeOpacity={0.8}>
                  <Text style={styles.submitEveningButtonText}>Lock In My Intention</Text>
                </TouchableOpacity>
              </View>
            )}

            {savedIntention && (
              <View style={styles.savedIntentionCard}>
                <Text style={styles.savedLabel}>✓ Your Intention for Today</Text>
                <Text style={styles.savedIntention}>{savedIntention.goal}</Text>
                {savedIntention.note && <Text style={styles.savedNote}>{savedIntention.note}</Text>}
              </View>
            )}
          </View>
        )}

        {/* Evening Report Section - Visible after evening time, notification at user-set time */}
        {showEveningReport && !reportSubmitted && (
          <View style={styles.eveningPrompt}>
            <Text style={styles.eveningPromptLabel}>🌙 How was your day?</Text>
            <View style={styles.evenuingReportForm}>
              {userSins && userSins.length > 0 ? (
                <>
                  {userSins.map((sin) => (
                    <TouchableOpacity
                      key={sin}
                      style={styles.sinCheckboxRow}
                      onPress={() => !isReportLocked && toggleSinSelection(sin)}
                      activeOpacity={isReportLocked ? 1 : 0.8}
                      disabled={isReportLocked}
                    >
                      <Text style={[styles.sinName, isReportLocked && { color: '#8a7d5a' }]}>{sin}</Text>
                      <TouchableOpacity
                        style={styles.sinCheckbox}
                        onPress={() => !isReportLocked && toggleSinSelection(sin)}
                        activeOpacity={isReportLocked ? 1 : 0.8}
                        disabled={isReportLocked}
                      >
                        <Text style={[styles.checkboxText, isReportLocked && { color: '#8a7d5a' }]}>
                          {existingReport?.checkedSins?.includes(sin) || eveningReportSins[sin] ? '✓' : '○'}
                        </Text>
                      </TouchableOpacity>
                    </TouchableOpacity>
                  ))}
                </>
              ) : null}
              <Text style={styles.noteInputLabel}>Personal Note</Text>
              <TextInput
                style={[styles.noteInput, isReportLocked && { color: '#8a7d5a', backgroundColor: '#0a0a0a' }]}
                placeholder="Add a personal note about your day..."
                placeholderTextColor="#8a7d5a"
                value={existingReport?.note || eveningNote}
                onChangeText={setEveningNote}
                multiline
                editable={!isReportLocked}
              />
              {isReportLocked ? (
                <View style={[styles.submitEveningButton, { backgroundColor: '#2a2710' }]}>
                  <Text style={[styles.submitEveningButtonText, { color: '#8a7d5a' }]}>✓ Report Locked for Today</Text>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.submitEveningButton}
                  onPress={handleSubmitEveningReport}
                  activeOpacity={0.8}
                >
                  <Text style={styles.submitEveningButtonText}>Submit Report</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {showEveningReport && reportSubmitted && (
          <View style={styles.eveningPrompt}>
            <Text style={[styles.eveningPromptLabel, { textAlign: 'center', color: '#2d6a4f' }]}>
              Report submitted for today. JazakAllah. 🌙
            </Text>
          </View>
        )}

        {/* Tasbeeh Counter Button */}
        {isFeatureEnabled('Tasbeeh Counter') && (
          <TouchableOpacity
            style={styles.tasbeehCard}
            onPress={() => navigation.navigate('TasbeehCounter')}
            activeOpacity={0.8}
          >
            <Text style={styles.tasbeehCardLabel}>Tasbeeh Counter 📿</Text>
            <Text style={styles.tasbeehCardDescription}>
              Remember Allah with dhikr and tasbeeh. Track your count with ease.
            </Text>
            <Text style={styles.tasbeehCardArrow}>Tap to continue →</Text>
          </TouchableOpacity>
        )}

        {/* Daily Duas */}
        {isFeatureEnabled('Daily Duas') && (
          <TouchableOpacity
            style={styles.duasCard}
            onPress={() => navigation.navigate('Duas')}
            activeOpacity={0.8}
          >
            <Text style={styles.duasCardLabel}>Daily Duas 🤲</Text>
            <Text style={styles.duasCardDescription}>
              Authentic Islamic supplications for every situation. Bookmark your favorites.
            </Text>
            <Text style={styles.duasCardArrow}>Tap to continue →</Text>
          </TouchableOpacity>
        )}

        <View style={{ height: spacing.lg }} />
      </ScrollView>

      {/* Confirmation Modal with two buttons */}
      {showConfirmReportModal && (
        <View style={styles.confirmReportModalOverlay}>
          <View style={styles.confirmReportModal}>
            <Text style={styles.confirmReportModalTitle}>Submit Today's Report?</Text>
            <Text style={styles.confirmReportModalMessage}>Once submitted, today's report is locked. Are you sure you want to submit?</Text>
            <View style={styles.confirmReportModalButtons}>
              <TouchableOpacity
                style={[styles.confirmReportModalButton, styles.cancelReportButton]}
                onPress={() => setShowConfirmReportModal(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelReportButtonText}>Not yet</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmReportModalButton, styles.submitReportButtonModal]}
                onPress={handleConfirmReportSubmit}
                activeOpacity={0.8}
              >
                <Text style={styles.submitReportButtonModalText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Prayer Alert Modal */}
      <TaqwaModal
        visible={prayerModalVisible}
        title="Time to Pray"
        message={prayerModalName ? `It's time for ${prayerModalName}. Step away from what you are doing. Make wudu. Pray. Allah is waiting for you.` : ''}
        buttonText="Got it"
        onClose={() => {
          setPrayerModalVisible(false);
          setPrayerModalName(null);
        }}
      />

      {/* Success Modal */}
      <TaqwaModal
        visible={showSuccessReportModal}
        title="Report submitted"
        message="JazakAllah for your honesty. 🌙"
        buttonText="Got it"
        onClose={() => setShowSuccessReportModal(false)}
      />
    </SafeAreaView>
  );
});



