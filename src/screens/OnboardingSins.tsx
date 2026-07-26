import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { spacing, radius } from '../theme/colors';
import taqwaStore, { type SinType } from '../store/taqwaStore';

type OnboardingStackParamList = {
  OnboardingWelcome: undefined;
  OnboardingReasons: undefined;
  OnboardingSins: { reasons: string[]; note: string };
  OnboardingPrivacy: undefined;
  OnboardingPersonalize: undefined;
  Main: undefined;
};

interface Props {
  navigation: NativeStackNavigationProp<OnboardingStackParamList, 'OnboardingSins'>;
  route?: any;
}

const SIN_OPTIONS: SinType[] = [
  'Doom scrolling',
  'Pornography / explicit content',
  'Haram music',
  'Haram relationships',
  'Wasting time in general',
  'Neglecting Salah',
  'Bad friend circles',
  'Overthinking',
];

export default function OnboardingSins({ navigation, route }: Props): React.JSX.Element {
  const { reasons, note } = route?.params || {};
  const [selectedSins, setSelectedSins] = useState<SinType[]>([]);
  const [otherText, setOtherText] = useState('');
  const [showOther, setShowOther] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const toggleSin = (sin: SinType): void => {
    setSelectedSins((prev) => (prev.includes(sin) ? prev.filter((s) => s !== sin) : [...prev, sin]));
  };

  const toggleOther = (): void => {
    if (showOther) {
      setShowOther(false);
      setOtherText('');
    } else {
      setShowOther(true);
    }
  };

  const handleComplete = async (): Promise<void> => {
    if (selectedSins.length === 0) return;

    setIsSubmitting(true);

    try {
      const sins = [...selectedSins];
      if (otherText.trim() && showOther) {
        sins.push(otherText.trim() as SinType);
      }

      // Complete onboarding with store
      taqwaStore.setState({
        hasOnboarded: true,
        onboardingDate: new Date().toISOString().split('T')[0],
        userReasons: route?.params?.reasons || [],
        userReasonsNote: route?.params?.note || '',
        userSins: sins,
        streakStartDate: new Date().toISOString().split('T')[0],
      });

      // Navigate to privacy screen
      navigation.navigate('OnboardingPrivacy');
    } catch (error) {
      console.error('Error completing onboarding:', error);
    } finally {
      setIsSubmitting(false);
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
    footer: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
      borderTopWidth: 1,
      borderTopColor: '#1e1c12',
      gap: spacing.md,
    },
    confirmationBox: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
    },
    confirmationText: {
      fontSize: 13,
      color: '#f0e6c8',
      lineHeight: 20,
      textAlign: 'center',
    },
    completeButton: {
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
          <Text style={styles.title}>What are you struggling with?</Text>
          <Text style={styles.subtitle}>Be honest with yourself. This stays on your device, always.</Text>
        </View>

        {/* Sin Options */}
        <View style={styles.optionsSection}>
          {SIN_OPTIONS.map((sin) => (
            <TouchableOpacity
              key={sin}
              style={[styles.optionCard, selectedSins.includes(sin) && styles.optionSelected]}
              onPress={() => toggleSin(sin)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, selectedSins.includes(sin) && styles.checkboxSelected]}>
                {selectedSins.includes(sin) && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text
                style={[
                  styles.optionText,
                  selectedSins.includes(sin) && styles.optionTextSelected,
                ]}
              >
                {sin}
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
              placeholder="What are you struggling with?"
              placeholderTextColor={'#8a7d5a'}
              value={otherText}
              onChangeText={setOtherText}
              multiline
            />
          )}
        </View>

        <View style={{ height: spacing.lg }} />
      </ScrollView>

      {/* Confirmation Message & Button */}
      <View style={styles.footer}>
        <View style={styles.confirmationBox}>
          <Text style={styles.confirmationText}>
             Your profile is local. No data leaves your device. Everything you share here is between
            you and Allah.
          </Text>
        </View>
        <TouchableOpacity
          style={[styles.completeButton, selectedSins.length === 0 && styles.buttonDisabled]}
          onPress={handleComplete}
          disabled={selectedSins.length === 0 || isSubmitting}
          activeOpacity={0.8}
        >
          {isSubmitting ? (
            <ActivityIndicator color={'#0a0a0a'} />
          ) : (
            <Text style={styles.buttonText}>Complete Setup</Text>
          )}
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
