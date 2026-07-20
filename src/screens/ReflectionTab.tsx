import React, { useState, useMemo, memo, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  Modal,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { spacing, radius } from '../theme/colors';
import taqwaStore from '../store/taqwaStore';
import { authenticateWithBiometrics } from '../services/BiometricService';
import { useTaqwaToast } from '../components/TaqwaToast';

interface Goal {
  id: string;
  text: string;
  priority: 'High' | 'Medium' | 'Low';
  difficulty: 'Easy' | 'Medium' | 'Hard';
  completedToday: boolean;
}

const DAILY_PROMPTS = [
  "Set your intention for the week ahead.",
  "What is one habit you want to build this week?",
  "What distracted you most yesterday? How will you handle it today?",
  "Are you closer to Allah today than you were last week?",
  "What's one thing you're grateful for today?",
  "This week, what are you proud of? What do you want to improve?",
  "What does being a better Muslim mean to you right now?",
];

const REFLECTIONS = [
  {
    type: 'Ayat',
    text: '"Verily, with hardship comes ease."',
    source: 'Quran 94:5',
  },
  {
    type: 'Ayat',
    text: '"Allah does not burden a soul beyond that it can bear."',
    source: 'Quran 2:286',
  },
  {
    type: 'Hadith',
    text: '"When you commit a sin, do not despair about Allah\'s mercy. Instead, repent. Allah loves those who repent."',
    source: 'Islamic Tradition',
  },
  {
    type: 'Reflection',
    text: '"You cannot escape anything without replacing it with something better. What will you replace it with?"',
    source: 'Original',
  },
  {
    type: 'Reflection',
    text: '"The fact that you feel guilt is a sign that your heart is still alive."',
    source: 'Original',
  },
  {
    type: 'Reflection',
    text: '"Every great person you admire once stood where you stand now."',
    source: 'Original',
  },
  {
    type: 'Hadith',
    text: '"Repentance is returning to Allah with a sincere heart, not merely with your words."',
    source: 'Islamic Tradition',
  },
  {
    type: 'Ayat',
    text: '"Say: O my servants who have transgressed against themselves, despair not of the Mercy of Allah. For Allah forgives all sins, for He is Oft-Forgiving, Most Merciful."',
    source: 'Quran 39:53',
  },
];

export default memo(function ReflectionTab({ navigation }: any): React.JSX.Element {
  const [currentReflectionIndex, setCurrentReflectionIndex] = useState(0);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [authState, setAuthState] = useState<'idle' | 'loading' | 'failed' | 'success'>('idle');
  const [showAddGoalModal, setShowAddGoalModal] = useState(false);
  const [newGoalText, setNewGoalText] = useState('');
  const [newGoalPriority, setNewGoalPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [newGoalDifficulty, setNewGoalDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const { showToast } = useTaqwaToast();
  const getTaqwaScore = taqwaStore((s) => s.getTaqwaScore());
  const userSins = taqwaStore((s) => s.userSins);

  const taqwaScore = useMemo(() => getTaqwaScore, [getTaqwaScore]);
  const currentReflection = useMemo(() => REFLECTIONS[currentReflectionIndex], [currentReflectionIndex]);

  const todayPrompt = useMemo(() => {
    const dayOfWeek = new Date().getDay();
    return DAILY_PROMPTS[dayOfWeek];
  }, []);

  // Memoize encouragement message calculation
  const encouragementMessage = useMemo(() => {
    if (taqwaScore < 30) {
      return 'You\'re just getting started. The hardest step is the first one. You already took it.';
    } else if (taqwaScore < 60) {
      return "You're building momentum. Don't break the chain.";
    } else if (taqwaScore < 80) {
      return "You're becoming who you want to be. Keep going.";
    } else {
      return 'MashaAllah. You are an example for yourself. Stay humble and keep striving.';
    }
  }, [taqwaScore]);

  useEffect(() => {
    const init = async () => {
      try {
        const lock = await AsyncStorage.getItem('journalLock');
        if (lock === 'biometric') {
          setAuthState('loading');
          const ok = await authenticateWithBiometrics('Unlock your journal');
          setAuthState(ok ? 'success' : 'failed');
          return;
        }
        setAuthState('success');
      } catch (error) {
        console.error('Error reading journal lock:', error);
        setAuthState('success');
      }
    };

    init();
    loadGoals();
    resetGoalsAtMidnight();
  }, []);

  const resetGoalsAtMidnight = (): void => {
    const now = new Date();
    const tomorrow = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0);
    const timeUntilMidnight = tomorrow.getTime() - now.getTime();
    
    setTimeout(() => {
      const updatedGoals = goals.map((goal) => ({ ...goal, completedToday: false }));
      setGoals(updatedGoals);
      saveGoals(updatedGoals);
      resetGoalsAtMidnight(); // Reschedule for next midnight
    }, timeUntilMidnight);
  };

  const handleRetryAuth = async (): Promise<void> => {
    setAuthState('loading');
    const ok = await authenticateWithBiometrics('Unlock your journal');
    setAuthState(ok ? 'success' : 'failed');
  };

  const loadGoals = async (): Promise<void> => {
    try {
      const goalsData = await AsyncStorage.getItem('userGoals');
      if (goalsData) {
        setGoals(JSON.parse(goalsData));
      }
    } catch (error) {
      console.error('Error loading goals:', error);
      showToast('Failed to load goals', 'error');
    }
  };

  const saveGoals = async (updatedGoals: Goal[]): Promise<void> => {
    try {
      await AsyncStorage.setItem('userGoals', JSON.stringify(updatedGoals));
    } catch (error) {
      console.error('Error saving goals:', error);
      showToast('Failed to save goals', 'error');
    }
  };

  const handleAddGoal = (): void => {
    setShowAddGoalModal(true);
  };

  const handleConfirmAddGoal = (): void => {
    const trimmed = newGoalText.trim();
    if (!trimmed) {
      showToast('Please enter a goal', 'error');
      return;
    }
    if (trimmed.length > 200) {
      showToast('Goal must be 200 characters or less', 'error');
      return;
    }
    const newGoal: Goal = {
      id: Date.now().toString(),
      text: trimmed,
      priority: newGoalPriority,
      difficulty: newGoalDifficulty,
      completedToday: false,
    };
    const updatedGoals = [...goals, newGoal];
    setGoals(updatedGoals);
    saveGoals(updatedGoals);
    setNewGoalText('');
    setNewGoalPriority('Medium');
    setNewGoalDifficulty('Medium');
    setShowAddGoalModal(false);
    showToast('Goal added', 'success');
  };

  const toggleGoalCompletion = (id: string): void => {
    try {
      const updatedGoals = goals.map((goal) =>
        goal.id === id ? { ...goal, completedToday: !goal.completedToday } : goal
      );
      setGoals(updatedGoals);
      saveGoals(updatedGoals);
    } catch (error) {
      console.error('Error toggling goal completion:', error);
      showToast('Failed to update goal', 'error');
    }
  };

  const deleteGoal = (id: string): void => {
    try {
      const updatedGoals = goals.filter((goal) => goal.id !== id);
      setGoals(updatedGoals);
      saveGoals(updatedGoals);
      showToast('Goal removed', 'info');
    } catch (error) {
      console.error('Error deleting goal:', error);
      showToast('Failed to delete goal', 'error');
    }
  };

  const handleNextReflection = (): void => {
    setCurrentReflectionIndex((prev) => (prev + 1) % REFLECTIONS.length);
  };

  const handlePrevReflection = (): void => {
    setCurrentReflectionIndex((prev) => (prev - 1 + REFLECTIONS.length) % REFLECTIONS.length);
  };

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
    promptSection: {
      marginBottom: spacing.xl,
    },
    lockContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
    },
    lockTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: '#f0e6c8',
      marginTop: spacing.lg,
      marginBottom: spacing.sm,
      textAlign: 'center',
    },
    lockSubtitle: {
      fontSize: 14,
      color: '#8a7d5a',
      textAlign: 'center',
      marginBottom: spacing.lg,
    },
    lockButton: {
      backgroundColor: '#2d6a4f',
      borderRadius: radius.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.xl,
    },
    lockButtonText: {
      color: '#f0e6c8',
      fontSize: 14,
      fontWeight: '600',
    },
    promptLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: '#2d6a4f',
      marginBottom: spacing.md,
    },
    promptCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
    },
    promptText: {
      fontSize: 15,
      color: '#f0e6c8',
      fontStyle: 'italic',
      lineHeight: 24,
    },
    journalButtonsRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: spacing.md,
      marginBottom: spacing.xl,
    },
    writeEntryButton: {
      flex: 1,
      flexShrink: 1,
      minHeight: 48,
      backgroundColor: '#2d6a4f',
      borderRadius: 8,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.sm,
      marginRight: spacing.md / 2,
      minWidth: 0,
    },
    writeEntryButtonText: {
      color: '#f0e6c8',
      fontSize: 13,
      fontWeight: '600',
      flexShrink: 1,
      textAlign: 'center',
    },
    pastEntriesButton: {
      flex: 1,
      flexShrink: 1,
      minHeight: 48,
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: '#2d6a4f',
      borderRadius: 8,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.sm,
      marginLeft: spacing.md / 2,
      minWidth: 0,
    },
    pastEntriesButtonText: {
      color: '#2d6a4f',
      fontSize: 13,
      fontWeight: '600',
      flexShrink: 1,
      textAlign: 'center',
    },
    notepadButtonRow: {
      marginBottom: spacing.xl,
    },
    notepadButton: {
      minHeight: 48,
      backgroundColor: 'transparent',
      borderWidth: 1.5,
      borderColor: '#2d6a4f',
      borderRadius: 8,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
    },
    notepadButtonText: {
      color: '#2d6a4f',
      fontSize: 13,
      fontWeight: '600',
    },
    goalsSection: {
      marginBottom: spacing.xl,
    },
    goalsSectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.lg,
    },
    sectionLabel: {
      fontSize: 16,
      fontWeight: '700',
      color: '#f0e6c8',
    },
    addGoalButton: {
      backgroundColor: '#2d6a4f',
      borderRadius: radius.md,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
    },
    addGoalButtonText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#f0e6c8',
    },
    goalsList: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      overflow: 'hidden',
    },
    goalItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: '#2a2710',
    },
    goalItemLast: {
      borderBottomWidth: 0,
    },
    priorityDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      marginRight: spacing.sm,
    },
    priorityHigh: {
      backgroundColor: '#d32f2f',
    },
    priorityMedium: {
      backgroundColor: '#f9a825',
    },
    priorityLow: {
      backgroundColor: '#4caf50',
    },
    difficultBadge: {
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: 4,
      marginRight: spacing.md,
      marginLeft: spacing.md,
    },
    difficultBadgeText: {
      fontSize: 10,
      fontWeight: '600',
      color: '#f0e6c8',
    },
    goalCheckbox: {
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
    goalText: {
      flex: 1,
      fontSize: 14,
      color: '#f0e6c8',
      marginLeft: spacing.md,
    },
    goalTextCompleted: {
      color: '#8a7d5a',
      textDecorationLine: 'line-through',
    },
    deleteButtonText: {
      fontSize: 24,
      color: '#8a7d5a',
      marginLeft: spacing.md,
    },
    completedSection: {
      marginTop: spacing.lg,
    },
    completedLabel: {
      fontSize: 14,
      fontWeight: '700',
      color: '#8a7d5a',
      marginBottom: spacing.md,
    },
    completedGoalsList: {
      backgroundColor: '#1e4a37',
      borderWidth: 1,
      borderColor: '#2a5a47',
      borderRadius: radius.lg,
      overflow: 'hidden',
    },
    completedGoalItem: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: '#2a5a47',
    },
    emptyGoalsContainer: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
      alignItems: 'center',
    },
    emptyGoalsText: {
      fontSize: 14,
      color: '#8a7d5a',
      fontStyle: 'italic',
    },
    modalOverlay: {
      flex: 1,
      backgroundColor: 'rgba(0,0,0,0.6)',
      justifyContent: 'center',
      paddingHorizontal: spacing.lg,
    },
    modalCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
    },
    modalTitle: {
      color: '#f0e6c8',
      fontSize: 18,
      fontWeight: '700',
      marginBottom: spacing.sm,
    },
    modalHint: {
      color: '#8a7d5a',
      fontSize: 13,
      marginBottom: spacing.md,
    },
    modalInput: {
      backgroundColor: '#0a0a0a',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      color: '#f0e6c8',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      marginBottom: spacing.lg,
    },
    modalActions: {
      flexDirection: 'row',
      justifyContent: 'flex-end',
      gap: spacing.sm,
    },
    modalCancelButton: {
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
    },
    modalCancelText: {
      color: '#8a7d5a',
      fontSize: 14,
      fontWeight: '600',
    },
    modalAddButton: {
      backgroundColor: '#2d6a4f',
      borderRadius: radius.md,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
    modalAddText: {
      color: '#f0e6c8',
      fontSize: 14,
      fontWeight: '600',
    },
    selectorContainer: {
      marginBottom: spacing.lg,
    },
    selectorLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: '#2d6a4f',
      marginBottom: spacing.md,
    },
    prioritySelectorRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
    },
    priorityOption: {
      alignItems: 'center',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: '#2a2710',
      minWidth: 70,
    },
    priorityOptionSelected: {
      backgroundColor: '#1a3a2e',
      borderColor: '#2d6a4f',
    },
    priorityDotLarge: {
      width: 12,
      height: 12,
      borderRadius: 6,
      marginBottom: spacing.sm,
    },
    priorityOptionLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: '#8a7d5a',
    },
    priorityOptionLabelSelected: {
      color: '#f0e6c8',
    },
    difficultySelectorRow: {
      flexDirection: 'row',
      justifyContent: 'space-around',
      alignItems: 'center',
      paddingHorizontal: spacing.md,
    },
    difficultyOption: {
      alignItems: 'center',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: '#2a2710',
      minWidth: 70,
    },
    difficultyOptionSelected: {
      backgroundColor: '#1a3a2e',
      borderColor: '#2d6a4f',
    },
    difficultyOptionLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: '#8a7d5a',
    },
    difficultyOptionLabelSelected: {
      color: '#f0e6c8',
    },
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#0a0a0a' }]}>
      {authState !== 'success' ? (
        <View style={styles.lockContainer}>
          {authState === 'loading' ? (
            <>
              <ActivityIndicator size="large" color={'#2d6a4f'} />
              <Text style={[styles.lockTitle, { color: '#f0e6c8' }]}>Unlocking...</Text>
            </>
          ) : (
            <>
              <Text style={[styles.lockTitle, { color: '#f0e6c8' }]}>Journal locked</Text>
              <Text style={[styles.lockSubtitle, { color: '#8a7d5a' }]}>Use biometrics to continue.</Text>
              <TouchableOpacity style={styles.lockButton} onPress={handleRetryAuth} activeOpacity={0.8}>
                <Text style={styles.lockButtonText}>Retry</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      ) : (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Daily Prompt Card */}
        <TouchableOpacity style={styles.promptSection} onPress={() => navigation.navigate('JournalEntry')} activeOpacity={0.8}>
          <Text style={styles.promptLabel}>Today's reflection</Text>
          <View style={styles.promptCard}>
            <Text style={styles.promptText}>{todayPrompt}</Text>
          </View>
        </TouchableOpacity>

        {/* Journal Buttons */}
        <View style={styles.journalButtonsRow}>
          <TouchableOpacity
            style={styles.writeEntryButton}
            onPress={() => navigation.navigate('JournalEntry')}
            activeOpacity={0.8}
          >
            <Text style={styles.writeEntryButtonText}>Write Today's Entry</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.pastEntriesButton}
            onPress={() => navigation.navigate('PastEntries')}
            activeOpacity={0.8}
          >
            <Text style={styles.pastEntriesButtonText}>📖 My Past Entries</Text>
          </TouchableOpacity>
        </View>

        {/* Open Notepad Button */}
        <View style={styles.notepadButtonRow}>
          <TouchableOpacity
            style={styles.notepadButton}
            onPress={() => navigation.navigate('Notepad')}
            activeOpacity={0.8}
          >
            <Text style={styles.notepadButtonText}>📝 Open Notepad</Text>
          </TouchableOpacity>
        </View>

        {/* My Goals Section */}
        <View style={styles.goalsSection}>
          <View style={styles.goalsSectionHeader}>
            <Text style={styles.sectionLabel}>My goals</Text>
            <TouchableOpacity onPress={handleAddGoal} style={styles.addGoalButton} activeOpacity={0.8}>
              <Text style={styles.addGoalButtonText}>+ Add Goal</Text>
            </TouchableOpacity>
          </View>

          {goals.length === 0 ? (
            <View style={styles.emptyGoalsContainer}>
              <Text style={styles.emptyGoalsText}>No goals yet. Add one to start.</Text>
            </View>
          ) : (
            <>
              {/* Active Goals */}
              <View style={styles.goalsList}>
                {goals.filter((g) => !g.completedToday).map((goal, index) => (
                  <View key={goal.id} style={[styles.goalItem, index === goals.filter((g) => !g.completedToday).length - 1 && goals.some((g) => g.completedToday) === false && styles.goalItemLast]}>
                    <View style={[
                      styles.priorityDot,
                      goal.priority === 'High' ? styles.priorityHigh : goal.priority === 'Medium' ? styles.priorityMedium : styles.priorityLow
                    ]} />
                    <View style={[
                      styles.difficultBadge,
                      { backgroundColor: goal.difficulty === 'Hard' ? '#8a4a4a' : goal.difficulty === 'Medium' ? '#8a6a4a' : '#4a8a6a' }
                    ]}>
                      <Text style={styles.difficultBadgeText}>{goal.difficulty}</Text>
                    </View>
                    <Text
                      style={[
                        styles.goalText,
                        goal.completedToday && styles.goalTextCompleted,
                      ]}
                    >
                      {goal.text}
                    </Text>
                    <TouchableOpacity
                      style={styles.goalCheckbox}
                      onPress={() => toggleGoalCompletion(goal.id)}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.checkboxText}>
                        {goal.completedToday ? '✓' : '○'}
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => deleteGoal(goal.id)} activeOpacity={0.8}>
                      <Text style={styles.deleteButtonText}>×</Text>
                    </TouchableOpacity>
                  </View>
                ))}
              </View>

              {/* Completed Today Section */}
              {goals.some((g) => g.completedToday) && (
                <View style={styles.completedSection}>
                  <Text style={styles.completedLabel}>Completed Today</Text>
                  <View style={styles.completedGoalsList}>
                    {goals.filter((g) => g.completedToday).map((goal, index) => (
                      <View key={goal.id} style={[styles.completedGoalItem, index === goals.filter((g) => g.completedToday).length - 1 && styles.goalItemLast]}>
                        <View style={[
                          styles.priorityDot,
                          goal.priority === 'High' ? styles.priorityHigh : goal.priority === 'Medium' ? styles.priorityMedium : styles.priorityLow
                        ]} />
                        <View style={[
                          styles.difficultBadge,
                          { backgroundColor: goal.difficulty === 'Hard' ? '#8a4a4a' : goal.difficulty === 'Medium' ? '#8a6a4a' : '#4a8a6a' }
                        ]}>
                          <Text style={styles.difficultBadgeText}>{goal.difficulty}</Text>
                        </View>
                        <Text
                          style={[
                            styles.goalText,
                            styles.goalTextCompleted,
                          ]}
                        >
                          {goal.text}
                        </Text>
                        <TouchableOpacity
                          style={styles.goalCheckbox}
                          onPress={() => toggleGoalCompletion(goal.id)}
                          activeOpacity={0.8}
                        >
                          <Text style={styles.checkboxText}>✓</Text>
                        </TouchableOpacity>
                        <TouchableOpacity onPress={() => deleteGoal(goal.id)} activeOpacity={0.8}>
                          <Text style={styles.deleteButtonText}>×</Text>
                        </TouchableOpacity>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </>
          )}
        </View>
      </ScrollView>
      )}

      <Modal
        visible={showAddGoalModal}
        animationType="slide"
        transparent
        onRequestClose={() => setShowAddGoalModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add a new goal</Text>
            <Text style={styles.modalHint}>What's your goal?</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Give your goal a title..."
              placeholderTextColor={'#8a7d5a'}
              value={newGoalText}
              onChangeText={setNewGoalText}
              autoFocus
            />

            {/* Priority Selector */}
            <View style={styles.selectorContainer}>
              <Text style={styles.selectorLabel}>Priority</Text>
              <View style={styles.prioritySelectorRow}>
                {(['High', 'Medium', 'Low'] as const).map((priority) => (
                  <TouchableOpacity
                    key={priority}
                    style={[
                      styles.priorityOption,
                      newGoalPriority === priority && styles.priorityOptionSelected,
                    ]}
                    onPress={() => setNewGoalPriority(priority)}
                    activeOpacity={0.8}
                  >
                    <View style={[
                      styles.priorityDotLarge,
                      priority === 'High' ? styles.priorityHigh : priority === 'Medium' ? styles.priorityMedium : styles.priorityLow
                    ]} />
                    <Text style={[
                      styles.priorityOptionLabel,
                      newGoalPriority === priority && styles.priorityOptionLabelSelected,
                    ]}>
                      {priority}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {/* Difficulty Selector */}
            <View style={styles.selectorContainer}>
              <Text style={styles.selectorLabel}>Difficulty</Text>
              <View style={styles.difficultySelectorRow}>
                {(['Easy', 'Medium', 'Hard'] as const).map((difficulty) => (
                  <TouchableOpacity
                    key={difficulty}
                    style={[
                      styles.difficultyOption,
                      newGoalDifficulty === difficulty && styles.difficultyOptionSelected,
                    ]}
                    onPress={() => setNewGoalDifficulty(difficulty)}
                    activeOpacity={0.8}
                  >
                    <Text style={[
                      styles.difficultyOptionLabel,
                      newGoalDifficulty === difficulty && styles.difficultyOptionLabelSelected,
                    ]}>
                      {difficulty}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => {
                  setShowAddGoalModal(false);
                  setNewGoalText('');
                  setNewGoalPriority('Medium');
                  setNewGoalDifficulty('Medium');
                }}
                activeOpacity={0.8}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.modalAddButton}
                onPress={handleConfirmAddGoal}
                activeOpacity={0.8}
              >
                <Text style={styles.modalAddText}>Add Goal</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
});
