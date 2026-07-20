import React, { memo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { spacing, radius, colors } from '../theme/colors';
import type { AyatHadith } from '../services/ayatHadithService';
import BackHeader from '../components/BackHeader';

type RootStackParamList = {
  AyatDetail: { ayat: AyatHadith };
};

export default memo(function AyatDetailScreen(): React.JSX.Element {
  const navigation = useNavigation();
  const route = useRoute<RouteProp<RootStackParamList, 'AyatDetail'>>();
  const { ayat } = route.params;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0a0a0a',
  },
  scrollContent: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  categoryBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#1e4a37',
    borderWidth: 1,
    borderColor: '#2d6a4f',
    borderRadius: 20,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    marginBottom: spacing.lg,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#f0e6c8',
  },
  arabicContainer: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
    minHeight: 120,
    justifyContent: 'center',
  },
  arabicText: {
    fontSize: 22,
    fontWeight: '600',
    color: '#f0e6c8',
    textAlign: 'right',
    lineHeight: 36,
  },
  translationCard: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  translationLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8a7d5a',
    marginBottom: spacing.md,
  },
  translationText: {
    fontSize: 16,
    color: '#f0e6c8',
    lineHeight: 26,
  },
  sourceCard: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  sourceLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8a7d5a',
    marginBottom: spacing.sm,
  },
  sourceText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2d6a4f',
  },
  explanationCard: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  explanationLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8a7d5a',
    marginBottom: spacing.md,
  },
  explanationText: {
    fontSize: 15,
    color: '#f0e6c8',
    lineHeight: 24,
  },
  reflectionCard: {
    backgroundColor: '#1e4a37',
    borderWidth: 1,
    borderColor: '#2d6a4f',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.lg,
  },
  reflectionLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f0e6c8',
    marginBottom: spacing.md,
  },
  reflectionText: {
    fontSize: 14,
    color: '#f0e6c8',
    lineHeight: 22,
  },
});

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <BackHeader title="Reflection" onBack={() => navigation.goBack()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Category Badge */}
        <View style={styles.categoryBadge}>
          <Text style={styles.categoryText}>{ayat.category}</Text>
        </View>

        {/* Arabic Text */}
        <View style={styles.arabicContainer}>
          <Text style={styles.arabicText}>{ayat.arabic}</Text>
        </View>

        {/* English Translation */}
        <View style={styles.translationCard}>
          <Text style={styles.translationLabel}>Translation</Text>
          <Text style={styles.translationText}>{ayat.english}</Text>
        </View>

        {/* Source */}
        <View style={styles.sourceCard}>
          <Text style={styles.sourceLabel}>Source</Text>
          <Text style={styles.sourceText}>{ayat.source}</Text>
        </View>

        {/* Explanation */}
        <View style={styles.explanationCard}>
          <Text style={styles.explanationLabel}>Why This Matters to You</Text>
          <Text style={styles.explanationText}>{ayat.explanation}</Text>
        </View>

        {/* Reflection Prompt */}
        <View style={styles.reflectionCard}>
          <Text style={styles.reflectionLabel}>📿 Reflection</Text>
          <Text style={styles.reflectionText}>
            Take a moment to reflect on this message. How does it apply to your journey? What strength do you draw from these words?
          </Text>
        </View>

        <View style={{ height: spacing.lg }} />
      </ScrollView>
    </SafeAreaView>
  );
});


