import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  SafeAreaView,
  ListRenderItemInfo,
  ScrollView,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { colors, fonts, radius, spacing } from '../theme';
import useStore, { ALL_FITNAHS } from '../store/useStore';
import type { RootStackParamList, FitnahName } from '../types';
interface Slide {
  id: string;
  title: string;
  subtitle: string;
  body: string;
  showPicker?: boolean;
}

interface Props {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Onboarding'>;
}

const SLIDES: Slide[] = [
  {
    id: '1',
    title: 'Taqwa',
    subtitle: 'Consciousness over comfort.',
    body: 'This app is not a reward system. It is a mirror.',
  },
  {
    id: '2',
    title: 'Pick your fitnahs.',
    subtitle: 'Be honest.',
    body: 'Select the traps you are actively fighting.',
    showPicker: true,
  },
  {
    id: '3',
    title: "You're in.",
    subtitle: 'Now hold the line.',
    body: '"Verily, with hardship comes ease."',
  },
  {
    id: '4',
    title: 'Privacy & Terms',
    subtitle: 'Your data, your control.',
    body: 'This app respects your privacy. We do not collect, share, or sell your personal data. By using Taqwa, you agree to our Privacy Policy and Terms of Use. For more details, visit our website.',
  },
];

const { width } = Dimensions.get('window');

export default function Onboarding({ navigation }: Props): React.JSX.Element {
  const [currentIndex, setCurrentIndex] = useState<number>(0);
  const [selected, setSelected] = useState<FitnahName[]>([]);
  const flatListRef = useRef<FlatList<Slide>>(null);
  const setOnboarded = useStore((s) => s.setOnboarded);

  const toggleFitnah = (name: FitnahName): void => {
    setSelected((prev) =>
      prev.includes(name) ? prev.filter((f) => f !== name) : [...prev, name]
    );
  };

  const handleNext = (): void => {
    if (currentIndex < SLIDES.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex((i) => i + 1);
    } else {
      const fitnahs = selected.length > 0 ? selected : ALL_FITNAHS;
      setOnboarded(fitnahs);
      navigation.replace('Main');
    }
  };

  const isLastSlide = currentIndex === SLIDES.length - 1;
  const canProceed = currentIndex !== 1 || selected.length > 0;

  const renderSlide = ({ item }: ListRenderItemInfo<Slide>): React.JSX.Element => (
    <View style={[styles.slide, { width }]}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>
      <Text style={styles.body}>{item.body}</Text>

      {item.showPicker && (
        <View style={styles.picker}>
          {ALL_FITNAHS.map((name) => {
            const isSelected = selected.includes(name);
              return (
                
                <TouchableOpacity
                key={name}
                style={[styles.pill, isSelected && styles.pillSelected]}
                onPress={() => toggleFitnah(name)}
                activeOpacity={0.8}
                >
                  <ScrollView>
                <Text style={[styles.pillText, isSelected && styles.pillTextSelected]}>
                  {name}
                </Text>
                </ScrollView>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#0a0a0a',
    },
    slide: {
      flex: 1,
      paddingHorizontal: spacing.lg,
      paddingTop: 80,
    },
    title: {
      fontFamily: fonts.serif,
      fontSize: 36,
      color: '#f0e6c8',
      marginBottom: spacing.sm,
    },
    subtitle: {
      fontFamily: fonts.mono,
      fontSize: 11,
      color: '#5a5040',
      marginBottom: spacing.lg,
    },
    body: {
      fontFamily: fonts.sans,
      fontSize: 15,
      color: '#8a7d5a',
      lineHeight: 24,
      marginBottom: spacing.xl,
    },
    picker: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      gap: spacing.sm,
    },
    pill: {
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.pill,
      paddingVertical: 8,
      paddingHorizontal: 16,
      backgroundColor: '#0f0f0f',
    },
    pillSelected: {
      borderColor: '#f0e6c8',
      backgroundColor: '#1a160088',
    },
    pillText: {
      fontFamily: fonts.sans,
      fontSize: 13,
      color: '#8a7d5a',
    },
    pillTextSelected: {
      color: '#f0e6c8',
    },
    footer: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xl,
      paddingTop: spacing.lg,
      borderTopWidth: 1,
      borderTopColor: '#1e1c12',
    },
    dots: {
      flexDirection: 'row',
      justifyContent: 'center',
      gap: spacing.sm,
      marginBottom: spacing.lg,
    },
    dot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: '#5a5040',
    },
    dotActive: {
      backgroundColor: '#f0e6c8',
      width: 24,
    },
    btn: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      backgroundColor: '#f0e6c8',
      borderRadius: radius.md,
      alignItems: 'center',
    },
    btnDisabled: {
      opacity: 0.5,
    },
    btnText: {
      fontFamily: fonts.sansBold,
      fontSize: 14,
      color: '#0a0a0a',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <FlatList<Slide>
        ref={flatListRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={(item) => item.id}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
      />

      <View style={styles.footer}>
        <View style={styles.dots}>
          {SLIDES.map((_, i) => (
            <View key={i} style={[styles.dot, i === currentIndex && styles.dotActive]} />
          ))}
        </View>

        <TouchableOpacity
          style={[styles.btn, !canProceed && styles.btnDisabled]}
          onPress={handleNext}
          disabled={!canProceed}
          activeOpacity={0.8}
        >
          <Text style={styles.btnText}>{isLastSlide ? 'Begin →' : 'Next →'}</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}
