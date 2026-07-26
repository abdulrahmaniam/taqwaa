import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { spacing, radius } from '../theme/colors';
import type { ReasonType } from '../store/taqwaStore';

type OnboardingStackParamList = {
  OnboardingWelcome: undefined;
  OnboardingReasons: undefined;
  OnboardingSins: { reasons: string[]; note: string };
  OnboardingPrivacy: undefined;
  OnboardingPersonalize: undefined;
  Main: undefined;
};

interface Props {
  navigation: NativeStackNavigationProp<OnboardingStackParamList, 'OnboardingReasons'>;
}

const REASON_OPTIONS: ReasonType[] = [
  'I want to stop watching haram content',
  'I want to escape doom scrolling & social media addiction',
  'I want to avoid haram relationships',
  'I want to control bad habits and desires',
  'I want to become a better Muslim overall',
  'I want to build discipline and focus',
];

export default function OnboardingReasons({ navigation }: Props): React.JSX.Element {
  const [selectedReasons, setSelectedReasons] = useState<(ReasonType | string)[]>([]);
  const [otherText, setOtherText] = useState('');
  const [showOther, setShowOther] = useState(false);
  const [personalNote, setPersonalNote] = useState('');

  const toggleReason = (reason: ReasonType): void => {
    setSelectedReasons((prev) =>
      prev.includes(reason) ? prev.filter((r) => r !== reason) : [...prev, reason]
    );
  };

  const toggleOther = (): void => {
    if (showOther) {
      setShowOther(false);
      setOtherText('');
      setSelectedReasons((prev) => prev.filter((r) => r !== 'Other'));
    } else {
      setShowOther(true);
    }
  };

  const handleNext = (): void => {
    if (selectedReasons.length > 0) {
      // Add other reason if filled
      const reasons = [...selectedReasons];
      if (otherText.trim() && showOther) {
        reasons.push(otherText.trim());
      }
      // Pass data to next screen via route params
      navigation.navigate('OnboardingSins', {
        reasons,
        note: personalNote,
      });
    }
  };

  const styles = StyleSheet.create({
    container: {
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
    title: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#f0e6c8',
      marginBottom: spacing.sm,
    },
    subtitle: {
      fontSize: 14,
      color: '#8a7d5a',
      lineHeight: 20,
    },
    optionsSection: {
      marginBottom: spacing.xl,
      gap: spacing.md,
    },
    optionCard: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      gap: spacing.md,
    },
    optionSelected: {
      borderColor: '#2d6a4f',
      backgroundColor: 'rgba(45,106,79,0.15)',
    },
    checkbox: {
      width: 20,
      height: 20,
      borderWidth: 2,
      borderColor: '#8a7d5a',
      borderRadius: radius.sm,
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 2,
    },
    checkboxSelected: {
      borderColor: '#2d6a4f',
      backgroundColor: '#2d6a4f',
    },
    checkmark: {
      fontSize: 12,
      color: '#0a0a0a',
      fontWeight: 'bold',
    },
    optionText: {
      flex: 1,
      fontSize: 14,
      color: '#f0e6c8',
      lineHeight: 20,
    },
    optionTextSelected: {
      fontWeight: '500',
    },
    otherInput: {
      backgroundColor: '#141407',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      color: '#f0e6c8',
      minHeight: 80,
      textAlignVertical: 'top',
    },
    noteSection: {
      marginBottom: spacing.xl,
    },
    noteLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: '#f0e6c8',
      marginBottom: spacing.md,
    },
    noteInput: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      color: '#f0e6c8',
      minHeight: 100,
      textAlignVertical: 'top',
    },
    footer: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
      borderTopWidth: 1,
      borderTopColor: '#1e1c12',
    },
    nextButton: {
      backgroundColor: '#2d6a4f',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      alignItems: 'center',
    },
    buttonDisabled: {
      opacity: 0.5,
    },
    buttonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#0a0a0a',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>What brought you to Taqwa?</Text>
          <Text style={styles.subtitle}>You don't have to be perfect to start. Just honest.</Text>
        </View>

        {/* Reason Options */}
        <View style={styles.optionsSection}>
          {REASON_OPTIONS.map((reason) => (
            <TouchableOpacity
              key={reason}
              style={[styles.optionCard, selectedReasons.includes(reason) && styles.optionSelected]}
              onPress={() => toggleReason(reason)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, selectedReasons.includes(reason) && styles.checkboxSelected]}>
                {selectedReasons.includes(reason) && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text
                style={[
                  styles.optionText,
                  selectedReasons.includes(reason) && styles.optionTextSelected,
                ]}
              >
                {reason}
              </Text>
            </TouchableOpacity>
          ))}

          {/* Other Option */}
          <TouchableOpacity
            style={[styles.optionCard, showOther && styles.optionSelected]}
            onPress={toggleOther}
            activeOpacity={0.8}
          >
            <View style={[styles.checkbox, showOther && styles.checkboxSelected]}>
              {showOther && <Text style={styles.checkmark}>✓</Text>}
            </View>
            <Text style={[styles.optionText, showOther && styles.optionTextSelected]}>Other</Text>
          </TouchableOpacity>

          {showOther && (
            <TextInput
              style={styles.otherInput}
              placeholder="Tell us what brought you here..."
              placeholderTextColor={'#8a7d5a'}
              value={otherText}
              onChangeText={setOtherText}
              multiline
            />
          )}
        </View>

        {/* Personal Note */}
        <View style={styles.noteSection}>
          <Text style={styles.noteLabel}>Anything else you want to tell yourself? (optional)</Text>
          <TextInput
            style={styles.noteInput}
            placeholder="Your information doesn't leave your device. This is just for you."
            placeholderTextColor={'#8a7d5a'}
            value={personalNote}
            onChangeText={setPersonalNote}
            multiline
          />
        </View>

        <View style={{ height: spacing.lg }} />
      </ScrollView>

      {/* Footer Button */}
      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.nextButton, selectedReasons.length === 0 && styles.buttonDisabled]}
          onPress={handleNext}
          disabled={selectedReasons.length === 0}
          activeOpacity={0.8}
        >
          <Text style={styles.buttonText}>Next →</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
