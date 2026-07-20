import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { spacing, radius } from '../theme/colors';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { useTaqwaToast } from '../components/TaqwaToast';

const DAILY_PROMPTS = [
  "Set your intention for the week ahead.",
  "What is one habit you want to build this week?",
  "What distracted you most yesterday? How will you handle it today?",
  "Are you closer to Allah today than you were last week?",
  "What's one thing you're grateful for today?",
  "This week, what are you proud of? What do you want to improve?",
  "What does being a better Muslim mean to you right now?",
];

const MOODS = ['😔', '😟', '😐', '🙂', '😊'];

interface JournalEntry {
  date: string;
  prompt: string;
  mood: string;
  thoughts: string;
  tomorrow: string;
}

export default function JournalEntryScreen({ navigation }: any): React.JSX.Element {
  const [mood, setMood] = useState<string>('');
  const [thoughts, setThoughts] = useState<string>('');
  const [tomorrow, setTomorrow] = useState<string>('');
  const [isSaved, setIsSaved] = useState<boolean>(false);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const { showToast } = useTaqwaToast();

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
    promptSection: {
      marginBottom: spacing.xl,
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
      color: '#2d6a4f',
      fontStyle: 'italic',
      lineHeight: 24,
    },
    moodSection: {
      marginBottom: spacing.xl,
    },
    sectionLabel: {
      fontSize: 13,
      fontWeight: '600',
      color: '#f0e6c8',
      marginBottom: spacing.md,
    },
    moodContainer: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    moodButton: {
      padding: spacing.md,
      borderRadius: radius.md,
      borderWidth: 1,
      borderColor: 'transparent',
      alignItems: 'center',
      justifyContent: 'center',
    },
    moodButtonSelected: {
      borderColor: '#2d6a4f',
      backgroundColor: 'rgba(45, 106, 79, 0.1)',
    },
    moodEmoji: {
      fontSize: 28,
    },
    textAreaSection: {
      marginBottom: spacing.lg,
    },
    textArea: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      color: '#f0e6c8',
      padding: spacing.lg,
      fontSize: 14,
      minHeight: 120,
    },
    readOnlyInput: {
      opacity: 0.7,
    },
    loadingText: {
      color: '#f0e6c8',
      textAlign: 'center',
      marginTop: spacing.xl,
    },
    buttonContainer: {
      gap: spacing.md,
    },
    primaryButton: {
      backgroundColor: '#2d6a4f',
      borderRadius: radius.lg,
      paddingVertical: spacing.lg,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonText: {
      color: '#ffffff',
      fontSize: 16,
      fontWeight: '600',
    },
  });

  const todayDate = useMemo(
    () => new Date().toISOString().split('T')[0],
    []
  );

  const todayPrompt = useMemo(() => {
    const dayOfWeek = new Date().getDay();
    return DAILY_PROMPTS[dayOfWeek];
  }, []);

  const storageKey = `journal_${todayDate}`;

  useEffect(() => {
    loadEntry();
  }, []);

  const loadEntry = async (): Promise<void> => {
    try {
      const entry = await AsyncStorage.getItem(storageKey);
      if (entry) {
        const parsed: JournalEntry = JSON.parse(entry);
        setMood(parsed.mood);
        setThoughts(parsed.thoughts);
        setTomorrow(parsed.tomorrow);
        setIsSaved(true);
        setIsEditing(false);
      }
      setIsLoading(false);
    } catch (error) {
      console.error('Error loading entry:', error);
      setIsLoading(false);
    }
  };

  const handleSave = async (): Promise<void> => {
    if (!mood || !thoughts.trim()) {
      showToast('Please select a mood and write your thoughts.', 'error');
      return;
    }

    try {
      const entry: JournalEntry = {
        date: todayDate,
        prompt: todayPrompt,
        mood,
        thoughts,
        tomorrow,
      };
      await AsyncStorage.setItem(storageKey, JSON.stringify(entry));
      setIsSaved(true);
      setIsEditing(false);

      showToast('Entry saved. JazakAllah for being honest with yourself. 🌙', 'success');
    } catch (error) {
      console.error('Error saving entry:', error);
      showToast('Failed to save entry.', 'error');
    }
  };

  const handleEdit = (): void => {
    setIsEditing(true);
  };

  const handleCancel = (): void => {
    if (isSaved) {
      loadEntry();
      setIsEditing(false);
    } else {
      navigation.goBack();
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <Text style={styles.loadingText}>Loading...</Text>
      </SafeAreaView>
    );
  }

  const isReadOnly = isSaved && !isEditing;

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerBackButton} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Ionicons name="chevron-back" size={20} color={'#f0e6c8'} />
            <Text style={styles.headerBackText}>Back</Text>
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.taqwaLabel}>TAQWA</Text>
            <Text style={styles.title}>Journal</Text>
          </View>
          <View style={{ width: 32 }} />
        </View>

        {/* Daily Prompt */}
        <View style={styles.promptSection}>
          <Text style={styles.promptLabel}>Today's reflection</Text>
          <View style={styles.promptCard}>
            <Text style={styles.promptText}>{todayPrompt}</Text>
          </View>
        </View>

        {/* Mood Selector */}
        <View style={styles.moodSection}>
          <Text style={styles.sectionLabel}>How are you feeling?</Text>
          <View style={styles.moodContainer}>
            {MOODS.map((moodEmoji, index) => (
              <TouchableOpacity
                key={index}
                disabled={isReadOnly}
                style={[
                  styles.moodButton,
                  mood === moodEmoji && styles.moodButtonSelected,
                ]}
                onPress={() => setMood(moodEmoji)}
              >
                <Text style={styles.moodEmoji}>{moodEmoji}</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Thoughts Text Area */}
        <View style={styles.textAreaSection}>
          <Text style={styles.sectionLabel}>Your thoughts</Text>
          <TextInput
            style={[styles.textArea, isReadOnly && styles.readOnlyInput]}
            placeholder="Write freely. This is only for you."
            placeholderTextColor={'#8a7d5a'}
            value={thoughts}
            onChangeText={setThoughts}
            editable={!isReadOnly}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Tomorrow Text Area */}
        <View style={styles.textAreaSection}>
          <Text style={styles.sectionLabel}>What will you do differently tomorrow?</Text>
          <TextInput
            style={[styles.textArea, isReadOnly && styles.readOnlyInput]}
            placeholder="Reflect on changes you want to make..."
            placeholderTextColor={'#8a7d5a'}
            value={tomorrow}
            onChangeText={setTomorrow}
            editable={!isReadOnly}
            multiline
            textAlignVertical="top"
          />
        </View>

        {/* Action Buttons */}
        <View style={styles.buttonContainer}>
          {isReadOnly ? (
            <>
              <TouchableOpacity style={styles.primaryButton} onPress={handleEdit} activeOpacity={0.8}>
                <Text style={styles.buttonText}>Edit Entry</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity style={styles.primaryButton} onPress={handleSave} activeOpacity={0.8}>
                <Text style={styles.buttonText}>Save Entry</Text>
              </TouchableOpacity>
            </>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
