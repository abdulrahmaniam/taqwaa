import React, { useMemo, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TextInput,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { spacing, radius } from '../theme/colors';

type OnboardingStackParamList = {
  OnboardingWelcome: undefined;
  OnboardingReasons: undefined;
  OnboardingSins: { reasons: string[]; note: string };
  OnboardingPrivacy: undefined;
  OnboardingPersonalize: undefined;
  Main: undefined;
};

type Props = {
  navigation: NativeStackNavigationProp<OnboardingStackParamList, 'OnboardingPersonalize'>;
};

const ALL_FEATURES = [
  'Tasbeeh Counter',
  'Daily Duas',
  'Prayer Times display',
  'Distraction Blocker at prayer time',
  'Weekly Friday Report',
  'Morning intention reminder',
  'Evening report reminder',
] as const;

type Feature = (typeof ALL_FEATURES)[number];

export default function OnboardingPersonalize({ navigation }: Props): React.JSX.Element {
  const [userName, setUserName] = useState('');
  const [enabled, setEnabled] = useState<Feature[]>([...ALL_FEATURES]);

  const canComplete = useMemo(() => enabled.length > 0, [enabled.length]);

  const toggleFeature = (feature: Feature): void => {
    setEnabled((prev) => (prev.includes(feature) ? prev.filter((f) => f !== feature) : [...prev, feature]));
  };

  const handleComplete = async (): Promise<void> => {
    const name = userName.trim();
    if (name) {
      await AsyncStorage.setItem('userName', name);
    }
    await AsyncStorage.setItem('enabledFeatures', JSON.stringify(enabled));

    navigation.reset({
      index: 0,
      routes: [{ name: 'Main' }],
    });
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
      marginBottom: spacing.xl,
    },
    section: {
      marginBottom: spacing.xl,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: '#f0e6c8',
      marginBottom: spacing.md,
    },
    sectionHint: {
      fontSize: 12,
      color: '#8a7d5a',
      marginBottom: spacing.md,
    },
    input: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      color: '#f0e6c8',
      fontSize: 14,
    },
    options: {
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
    footer: {
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
      borderTopWidth: 1,
      borderTopColor: '#1e1c12',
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
    completeButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#0a0a0a',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>Personalize Taqwa</Text>
        <Text style={styles.subtitle}>You can change these anytime in Profile.</Text>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>What should we call you?</Text>
          <TextInput
            style={styles.input}
            value={userName}
            onChangeText={setUserName}
            placeholder="Your name"
            placeholderTextColor={'#8a7d5a'}
          />
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Which features do you want?</Text>
          <Text style={styles.sectionHint}>All are enabled by default.</Text>

          <View style={styles.options}>
            {ALL_FEATURES.map((feature) => {
              const selected = enabled.includes(feature);
              return (
                <TouchableOpacity
                  key={feature}
                  style={[styles.optionCard, selected && styles.optionSelected]}
                  onPress={() => toggleFeature(feature)}
                  activeOpacity={0.8}
                >
                  <View style={[styles.checkbox, selected && styles.checkboxSelected]}>
                    {selected ? <Text style={styles.checkmark}>✓</Text> : null}
                  </View>
                  <Text style={[styles.optionText, selected && styles.optionTextSelected]}>
                    {feature}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        <View style={{ height: spacing.lg }} />
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.completeButton, !canComplete && styles.buttonDisabled]}
          onPress={handleComplete}
          disabled={!canComplete}
          activeOpacity={0.8}
        >
          <Text style={styles.completeButtonText}>Complete Setup</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

