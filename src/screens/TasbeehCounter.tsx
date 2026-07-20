import React, { useState, useEffect, memo, useCallback, useRef } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Vibration,
  TextInput,
  Alert,
  Modal,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { spacing, radius } from '../theme/colors';
import { useTaqwaToast } from '../components/TaqwaToast';

interface TasbeehSession {
  text: string;
  target: number;
  totalCount: number;
  date: string;
}

const MAIN_HADITH = {
  arabic: 'أَلَا أُنَبِّئُكُمْ بِخَيْرِ أَعْمَالِكُمْ',
  translation: 'The Prophet said: Shall I not tell you of the best of your deeds? The remembrance of Allah.',
  source: 'Sunan Ibn Majah 3790',
};

const MORE_HADITHS = [
  {
    translation: 'Whoever says SubhanAllah 100 times, his sins are forgiven.',
    source: 'Sahih Bukhari',
  },
  {
    translation: 'The best supplication is Alhamdulillah, and the best remembrance is La ilaha illallah.',
    source: 'Tirmidhi',
  },
  {
    translation: 'Allahu Akbar is heavier in the scale than the heavens and earth.',
    source: 'Muslim',
  },
  {
    translation: 'Astaghfirullah erases sins and brings closeness to Allah.',
    source: 'Hadith Collection',
  },
  {
    translation: 'The remembrance of Allah is the greatest thing in worship.',
    source: 'Quran 29:45',
  },
];

export default memo(function TasbeehCounter(): React.JSX.Element {
  const navigation = useNavigation();
  const { showToast } = useTaqwaToast();
  const scrollViewRef = useRef<ScrollView>(null);

  // Session management
  const [sessions, setSessions] = useState<TasbeehSession[]>([]);
  const [currentSessionText, setCurrentSessionText] = useState('');
  const [currentSessionTarget, setCurrentSessionTarget] = useState(0);
  const [currentSessionCount, setCurrentSessionCount] = useState(0);
  const [lifetimeDhikr, setLifetimeDhikr] = useState(0);
  const [showCongrats, setShowCongrats] = useState(false);

  // Dialog state
  const [showNewSessionDialog, setShowNewSessionDialog] = useState(false);
  const [newSessionText, setNewSessionText] = useState('');
  const [newSessionTarget, setNewSessionTarget] = useState('');

  // Load sessions on mount
  useEffect(() => {
    loadSessions();
  }, []);

  // Save current session whenever it changes
  useEffect(() => {
    const saveCurrentSession = async () => {
      if (currentSessionText && currentSessionTarget > 0) {
        try {
          await AsyncStorage.setItem(
            'tasbeeh_current',
            JSON.stringify({
              text: currentSessionText,
              target: currentSessionTarget,
              count: currentSessionCount,
            })
          );
        } catch (error) {
          console.error('Error saving current session:', error);
        }
      }
    };
    saveCurrentSession();
  }, [currentSessionText, currentSessionTarget, currentSessionCount]);

  const loadSessions = async () => {
    try {
      const saved = await AsyncStorage.getItem('tasbeeh_sessions');
      if (saved) {
        setSessions(JSON.parse(saved));
      }
      const lifetimeStr = await AsyncStorage.getItem('tasbeeh_lifetime');
      if (lifetimeStr) {
        setLifetimeDhikr(parseInt(lifetimeStr, 10));
      }
    } catch (error) {
      console.error('Error loading sessions:', error);
    }
  };

  const handleNewSession = async () => {
    if (!newSessionText.trim()) {
      showToast('What are you reading?', 'error');
      return;
    }

    const target = parseInt(newSessionTarget, 10);
    if (isNaN(target) || target <= 0) {
      showToast('Enter valid target count', 'error');
      return;
    }

    setCurrentSessionText(newSessionText);
    setCurrentSessionTarget(target);
    setCurrentSessionCount(0);
    setShowCongrats(false);
    setNewSessionText('');
    setNewSessionTarget('');
    setShowNewSessionDialog(false);
    showToast('New session started', 'info');
  };

  const handleTap = useCallback(() => {
    setCurrentSessionCount((prev) => {
      const newCount = prev + 1;
      if (currentSessionTarget > 0 && newCount === currentSessionTarget) {
        setShowCongrats(true);
        Vibration.vibrate([0, 100, 50, 100]);
      }
      return newCount;
    });
    // Increment lifetime dhikr and save to AsyncStorage
    setLifetimeDhikr((prev) => {
      const newLifetime = prev + 1;
      AsyncStorage.setItem('tasbeeh_lifetime', newLifetime.toString()).catch((error) => {
        console.error('Error saving lifetime dhikr:', error);
      });
      return newLifetime;
    });
    Vibration.vibrate(10);
  }, [currentSessionTarget]);

  const handleCompleteSession = async () => {
    if (!currentSessionText || currentSessionTarget === 0) return;

    const newSession: TasbeehSession = {
      text: currentSessionText,
      target: currentSessionTarget,
      totalCount: currentSessionCount,
      date: new Date().toISOString().split('T')[0],
    };

    // Check for duplicate dhikr name and auto-overwrite
    const existingIndex = sessions.findIndex((s) => s.text.toLowerCase() === newSession.text.toLowerCase());

    let updated: TasbeehSession[];
    if (existingIndex !== -1) {
      // Auto-overwrite: remove old, add new at top
      updated = sessions.filter((_, i) => i !== existingIndex);
      updated.unshift(newSession);
      showToast('Session updated', 'info');
    } else {
      // New session
      updated = [newSession, ...sessions];
      showToast('Session saved', 'info');
    }

    const limited = updated.slice(0, 5); // Keep only 5 records
    setSessions(limited);
    try {
      await AsyncStorage.setItem('tasbeeh_sessions', JSON.stringify(limited));
    } catch (error) {
      console.error('Error saving session:', error);
    }

    setCurrentSessionCount(0);
    setShowCongrats(false);
    setCurrentSessionText('');
    setCurrentSessionTarget(0);
  };

  const handleSelectSession = (session: TasbeehSession) => {
    setCurrentSessionText(session.text);
    setCurrentSessionTarget(session.target);
    setCurrentSessionCount(0);
    setShowCongrats(false);
    // Scroll to counter
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({ y: 0, animated: true });
    }, 100);
  };

  const handleReset = () => {
    setCurrentSessionCount(0);
    setShowCongrats(false);
    showToast('Count reset', 'info');
  };

  const handleResetAll = () => {
    Alert.alert('Reset All Data', 'This will delete all tasbeeh history. This cannot be undone.', [
      { text: 'Cancel', onPress: () => {} },
      {
        text: 'Reset All',
        onPress: async () => {
          setSessions([]);
          setCurrentSessionText('');
          setCurrentSessionTarget(0);
          setCurrentSessionCount(0);
          setLifetimeDhikr(0);
          setShowCongrats(false);
          try {
            await AsyncStorage.removeItem('tasbeeh_sessions');
            await AsyncStorage.removeItem('tasbeeh_current');
            await AsyncStorage.removeItem('tasbeeh_lifetime');
          } catch (error) {
            console.error('Error resetting data:', error);
          }
          showToast('All data reset', 'info');
        },
      },
    ]);
  };

  const totalDhikr = lifetimeDhikr;
  const progressPercent = currentSessionTarget > 0 ? Math.min((currentSessionCount / currentSessionTarget) * 100, 100) : 0;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#0a0a0a',
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.xl,
    },
    header: {
      marginBottom: spacing.xl,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    headerBackButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.sm,
      paddingLeft: 0,
      paddingRight: spacing.md,
    },
    headerTitleContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    taqwaLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: '#2d6a4f',
      marginBottom: spacing.xs,
    },
    headerBackText: {
      color: '#f0e6c8',
      fontSize: 15,
      fontWeight: '600',
      marginLeft: 2,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#f0e6c8',
    },
    messageBox: {
      alignItems: 'center',
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.lg,
      marginBottom: spacing.lg,
    },
    messageText: {
      fontSize: 14,
      color: '#8a7d5a',
      textAlign: 'center',
    },
    tapArea: {
      height: 320,
      borderRadius: radius.lg,
      backgroundColor: 'rgba(45, 106, 79, 0.1)',
      borderWidth: 2,
      borderColor: '#2d6a4f',
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: spacing.xl,
      overflow: 'hidden',
    },
    countNumber: {
      fontSize: 120,
      fontWeight: 'bold',
      color: '#f0e6c8',
      marginBottom: spacing.sm,
    },
    countLabel: {
      fontSize: 14,
      color: '#8a7d5a',
      textAlign: 'center',
      marginBottom: spacing.md,
      fontStyle: 'italic',
    },
    targetText: {
      fontSize: 12,
      color: '#8a7d5a',
      letterSpacing: 0.5,
    },
    progressContainer: {
      height: 6,
      backgroundColor: '#8a7d5a',
      borderRadius: radius.full,
      overflow: 'hidden',
      marginBottom: spacing.lg,
    },
    progressBar: {
      height: '100%',
      borderRadius: radius.full,
      backgroundColor: '#2d6a4f',
    },
    buttonRow: {
      flexDirection: 'row',
      gap: spacing.md,
      marginBottom: spacing.xl,
    },
    resetButton: {
      flex: 1,
      backgroundColor: '#2d6a4f',
      paddingVertical: spacing.md,
      borderRadius: radius.md,
      alignItems: 'center',
    },
    resetButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#f0e6c8',
    },
    completeButton: {
      flex: 1,
      backgroundColor: '#2d6a4f',
      paddingVertical: spacing.md,
      borderRadius: radius.md,
      alignItems: 'center',
    },
    completeButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#f0e6c8',
    },
    congratsCard: {
      backgroundColor: 'rgba(45, 106, 79, 0.2)',
      borderWidth: 1,
      borderColor: '#2d6a4f',
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.xl,
      alignItems: 'center',
    },
    congratsText: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#2d6a4f',
      marginBottom: spacing.sm,
    },
    congratsSubtext: {
      fontSize: 14,
      color: '#8a7d5a',
    },
    statsCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.xl,
      alignItems: 'center',
    },
    statsLabel: {
      fontSize: 12,
      color: '#8a7d5a',
      marginBottom: spacing.sm,
    },
    statsValue: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#2d6a4f',
    },
    hadithCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.lg,
    },
    hadithArabic: {
      fontSize: 18,
      fontWeight: '600',
      color: '#f0e6c8',
      textAlign: 'center',
      marginBottom: spacing.md,
      lineHeight: 28,
    },
    hadithTranslation: {
      fontSize: 13,
      color: '#8a7d5a',
      lineHeight: 20,
      marginBottom: spacing.md,
      fontStyle: 'italic',
    },
    hadithSource: {
      fontSize: 12,
      color: '#2d6a4f',
      textAlign: 'center',
    },
    moreHadithsLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: '#f0e6c8',
      marginBottom: spacing.md,
    },
    hadithScrollContainer: {
      marginBottom: spacing.lg,
    },
    smallHadithCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      marginRight: spacing.md,
      width: 280,
    },
    smallHadithText: {
      fontSize: 12,
      color: '#8a7d5a',
      fontStyle: 'italic',
      marginBottom: spacing.sm,
      lineHeight: 18,
    },
    smallHadithSource: {
      fontSize: 11,
      color: '#2d6a4f',
    },
    historyLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: '#f0e6c8',
      marginBottom: spacing.md,
    },
    historyItem: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    historyItemText: {
      fontSize: 13,
      color: '#f0e6c8',
      marginBottom: spacing.xs,
    },
    historyItemStats: {
      fontSize: 12,
      color: '#8a7d5a',
      marginBottom: spacing.xs,
    },
    historyItemDate: {
      fontSize: 11,
      color: '#2d6a4f',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContent: {
      backgroundColor: '#141407',
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginHorizontal: spacing.md,
      borderWidth: 1,
      borderColor: '#2a2710',
      width: '90%',
    },
    modalTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: '#f0e6c8',
      marginBottom: spacing.lg,
    },
    inputLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: '#f0e6c8',
      marginBottom: spacing.sm,
    },
    input: {
      backgroundColor: '#0a0a0a',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      color: '#f0e6c8',
      fontSize: 14,
      marginBottom: spacing.lg,
      width: '100%',
    },
    modalButtons: {
      flexDirection: 'row',
      gap: spacing.md,
      marginTop: spacing.lg,
    },
    cancelButton: {
      flex: 1,
      paddingVertical: spacing.md,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: '#2a2710',
      alignItems: 'center',
    },
    cancelButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#8a7d5a',
    },
    saveButton: {
      flex: 1,
      paddingVertical: spacing.md,
      borderRadius: radius.md,
      backgroundColor: '#2d6a4f',
      alignItems: 'center',
    },
    saveButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#f0e6c8',
    },
    resetAllButton: {
      width: '100%',
      paddingVertical: spacing.md,
      borderRadius: radius.md,
      backgroundColor: '#2a1a1a',
      borderWidth: 1,
      borderColor: '#3d2626',
      alignItems: 'center',
      marginTop: spacing.xl,
    },
    resetAllButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#c44545',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView ref={scrollViewRef} contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerBackButton} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Ionicons name="chevron-back" size={20} color={'#f0e6c8'} />
            <Text style={styles.headerBackText}>Back</Text>
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.taqwaLabel}>TAQWA</Text>
            <Text style={styles.title}>Tasbeeh</Text>
          </View>
          <TouchableOpacity onPress={() => setShowNewSessionDialog(true)} activeOpacity={0.8}>
            <Ionicons name="add-circle" size={28} color={'#2d6a4f'} />
          </TouchableOpacity>
        </View>
        {/* Message to start session */}
        {!currentSessionText && (
          <View style={styles.messageBox}>
            <Text style={styles.messageText}>Keep history with the + button to start a session</Text>
          </View>
        )}

        {/* Main counter tap area */}
        <TouchableOpacity style={styles.tapArea} onPress={handleTap} activeOpacity={0.95}>
          <Text style={styles.countNumber}>{currentSessionCount}</Text>
          {currentSessionText ? (
            <>
              <Text style={styles.countLabel}>{currentSessionText}</Text>
              <Text style={styles.targetText}>Target: {currentSessionTarget}</Text>
            </>
          ) : (
            <Text style={styles.countLabel}>0 / 0</Text>
          )}
        </TouchableOpacity>

        {/* Progress bar - only show if session active */}
        {currentSessionText && (
          <View style={styles.progressContainer}>
            <View
              style={[
                styles.progressBar,
                {
                  width: `${progressPercent}%`,
                },
              ]}
            />
          </View>
        )}

        {/* Buttons - always visible but disabled when not in session */}
        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.resetButton}
            onPress={handleReset}
            activeOpacity={0.8}
          >
            <Text style={styles.resetButtonText}>Reset</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[
              styles.completeButton,
              !currentSessionText && { opacity: 0.5 },
            ]}
            onPress={currentSessionText ? handleCompleteSession : undefined}
            activeOpacity={currentSessionText ? 0.8 : 0.5}
          >
            <Text style={[styles.completeButtonText, !currentSessionText && { color: '#5a5a5a' }]}>Complete Session</Text>
          </TouchableOpacity>
        </View>

        {/* Congratulations */}
        {showCongrats && (
          <View style={styles.congratsCard}>
            <Text style={styles.congratsText}>Completed!</Text>
            <Text style={styles.congratsSubtext}>Allah accepts your dhikr. Keep going.</Text>
          </View>
        )}

        {/* Lifetime stats */}
        <View style={styles.statsCard}>
          <Text style={styles.statsLabel}>Total Dhikr (Lifetime)</Text>
          <Text style={styles.statsValue}>{totalDhikr}</Text>
        </View>

        {/* Main hadith */}
        <View style={styles.hadithCard}>
          <Text style={styles.hadithArabic}>{MAIN_HADITH.arabic}</Text>
          <Text style={styles.hadithTranslation}>{MAIN_HADITH.translation}</Text>
          <Text style={styles.hadithSource}>- {MAIN_HADITH.source}</Text>
        </View>

        {/* More hadiths */}
        <Text style={styles.moreHadithsLabel}>More Dhikr Hadiths</Text>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.hadithScrollContainer}
        >
          {MORE_HADITHS.map((hadith, index) => (
            <View key={index} style={styles.smallHadithCard}>
              <Text style={styles.smallHadithText}>{hadith.translation}</Text>
              <Text style={styles.smallHadithSource}>- {hadith.source}</Text>
            </View>
          ))}
        </ScrollView>

        {/* Session history */}
        {sessions.length > 0 && (
          <>
            <Text style={styles.historyLabel}>Session History</Text>
            {sessions.map((session, index) => (
              <TouchableOpacity
                key={index}
                style={styles.historyItem}
                onPress={() => handleSelectSession(session)}
                activeOpacity={0.8}
              >
                <Text style={styles.historyItemText}>{session.text}</Text>
                <Text style={styles.historyItemStats}>
                  {session.totalCount} / {session.target}
                </Text>
                <Text style={styles.historyItemDate}>{session.date}</Text>
              </TouchableOpacity>
            ))}
          </>
        )}

        {/* Reset all button */}
        <TouchableOpacity style={styles.resetAllButton} onPress={handleResetAll} activeOpacity={0.8}>
          <Text style={styles.resetAllButtonText}>Reset All Data</Text>
        </TouchableOpacity>

        <View style={{ height: spacing.lg }} />
      </ScrollView>

      {/* New Session Dialog */}
      <Modal visible={showNewSessionDialog} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>New Session</Text>

            <Text style={styles.inputLabel}>What are you reading?</Text>
            <TextInput
              style={styles.input}
              placeholder="SubhanAllah, a dua, surah name..."
              placeholderTextColor="#8a7d5a"
              value={newSessionText}
              onChangeText={setNewSessionText}
              editable={true}
            />

            <Text style={styles.inputLabel}>Set target count</Text>
            <TextInput
              style={styles.input}
              placeholder="Enter target number"
              placeholderTextColor="#8a7d5a"
              keyboardType="number-pad"
              value={newSessionTarget}
              onChangeText={setNewSessionTarget}
              editable={true}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.cancelButton}
                onPress={() => {
                  setNewSessionText('');
                  setNewSessionTarget('');
                  setShowNewSessionDialog(false);
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveButton} onPress={handleNewSession} activeOpacity={0.8}>
                <Text style={styles.saveButtonText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
});
