import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  Linking,
  ScrollView,
} from 'react-native';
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

interface Props {
  navigation: NativeStackNavigationProp<OnboardingStackParamList, 'OnboardingWelcome'>;
}

export default function OnboardingWelcome({ navigation }: Props): React.JSX.Element {
  const handleBegin = (): void => {
    navigation.navigate('OnboardingReasons');
  };

  const handleOpenLink = (url: string): void => {
    Linking.openURL(url).catch(() => {});
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#0a0a0a',
    },
    content: {
      flex: 1,
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      justifyContent: 'space-between',
    },
    header: {
      alignItems: 'center',
      marginBottom: spacing.xl,
    },
    appName: {
      fontSize: 48,
      fontWeight: 'bold',
      color: '#2d6a4f',
      marginBottom: spacing.sm,
    },
    tagline: {
      fontSize: 16,
      color: '#8a7d5a',
      textAlign: 'center',
      lineHeight: 24,
    },
    descriptionSection: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.xl,
    },
    description: {
      fontSize: 14,
      color: '#f0e6c8',
      lineHeight: 22,
      textAlign: 'center',
    },
    communitySection: {
      marginBottom: spacing.xl,
    },
    sectionLabel: {
      fontSize: 12,
      fontWeight: '600',
      color: '#8a7d5a',
      marginBottom: spacing.md,
    },
    link: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.md,
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      marginBottom: spacing.sm,
    },
    linkText: {
      fontSize: 13,
      color: '#2d6a4f',
    },
    footer: {
      marginBottom: spacing.lg,
    },
    primaryButton: {
      backgroundColor: '#2d6a4f',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      alignItems: 'center',
    },
    buttonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#0a0a0a',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView>

      <View style={styles.content}>
        {/* Logo/Title */}
        <View style={styles.header}>
          <Text style={styles.appName}>Taqwa</Text>
          <Text style={styles.tagline}>Escape the traps of the modern world. Return to what matters.</Text>
        </View>

        {/* Description */}
        <View style={styles.descriptionSection}>
          <Text style={styles.description}>
            Taqwa is a project by Peace Projection to help you identify, track, and overcome the
            sins and distractions that are normalized in today's world - and replace them with
            clarity, discipline, and closeness to Allah.
          </Text>
        </View>

        {/* Contact & Community */}
        <View style={styles.communitySection}>
          <Text style={styles.sectionLabel}>Contact & Community</Text>

          <TouchableOpacity
            style={styles.link}
            onPress={() => handleOpenLink('https://peaceprojection.netlify.app')}
            activeOpacity={0.8}
            >
            <Text style={styles.linkText}>Visit Website</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.link}
            onPress={() => handleOpenLink('https://instagram.com/peace_projection')}
            activeOpacity={0.8}
            >
            <Text style={styles.linkText}>Follow Us on Social Media</Text>
          </TouchableOpacity>
        </View>

        {/* Button */}
        <View style={styles.footer}>
          <TouchableOpacity style={styles.primaryButton} onPress={handleBegin} activeOpacity={0.8}>
            <Text style={styles.buttonText}>Let's Begin →</Text>
          </TouchableOpacity>
        </View>
      </View>
            </ScrollView>
    </SafeAreaView>
  );
}
