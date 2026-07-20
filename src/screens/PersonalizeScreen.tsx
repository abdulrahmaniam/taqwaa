import React, { useEffect, useState, useCallback } from 'react';
import { View, Text, Switch, StyleSheet, SafeAreaView, ScrollView, TouchableOpacity } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import BackHeader from '../components/BackHeader';
import { spacing, radius } from '../theme/colors';
import { useTaqwaToast } from '../components/TaqwaToast';
const ALL_FEATURES = [
  'Tasbeeh Counter',
  'Daily Duas',
  'Prayer Times display',
  'Weekly Friday Report',
  'Morning intention reminder',
  'Evening report reminder',
] as const;

type Feature = (typeof ALL_FEATURES)[number];

const DEFAULT_ENABLED: Feature[] = [...ALL_FEATURES];

export default function PersonalizeScreen(): React.JSX.Element {
  const navigation = useNavigation<any>();
  const { showToast } = useTaqwaToast();
  const [enabled, setEnabled] = useState<Feature[]>(DEFAULT_ENABLED);
  const [isSaving, setIsSaving] = useState(false);

  const loadEnabledFeatures = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem('enabledFeatures');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          setEnabled(parsed);
          return;
        }
      }
    } catch (error) {
      console.error('Error loading enabled features:', error);
    }
    setEnabled(DEFAULT_ENABLED);
  }, []);

  // Load on mount
  useEffect(() => {
    void loadEnabledFeatures();
  }, [loadEnabledFeatures]);

  // Reload on focus
  useFocusEffect(
    useCallback(() => {
      void loadEnabledFeatures();
    }, [loadEnabledFeatures])
  );

  const save = useCallback(async (next: Feature[]) => {
    try {
      await AsyncStorage.setItem('enabledFeatures', JSON.stringify(next));
      return true;
    } catch (error) {
      console.error('Error saving enabled features:', error);
      return false;
    }
  }, []);

  const toggle = (feature: Feature, value: boolean): void => {
    setIsSaving(true);
    setEnabled((prev) => {
      const next = value
        ? Array.from(new Set([...prev, feature]))
        : prev.filter((f) => f !== feature);
      
      // Save and handle result
      void save(next).then((success) => {
        setIsSaving(false);
        if (success) {
          showToast(`${feature} ${value ? 'enabled' : 'disabled'}`, 'success');
        } else {
          showToast('Failed to save setting', 'error');
          // Revert state on failure
          setEnabled(prev);
        }
      });
      
      return next;
    });
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
    },
    subtitle: {
      fontSize: 14,
      marginBottom: spacing.lg,
      lineHeight: 20,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: '700',
      marginBottom: spacing.md,
    },
    appearanceRow: {
      flexDirection: 'row',
      gap: spacing.sm,
      marginBottom: spacing.lg,
    },
    appearanceCard: {
      flex: 1,
      borderWidth: 1.5,
      borderRadius: radius.md,
      paddingVertical: spacing.md,
      alignItems: 'center',
    },
    appearanceLabel: {
      fontSize: 13,
      fontWeight: '600',
      marginBottom: spacing.xs,
    },
    swatches: {
      flexDirection: 'row',
      gap: 4,
    },
    swatch: {
      width: 12,
      height: 12,
      borderRadius: 6,
    },
    rowCard: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      borderWidth: 1,
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
      gap: spacing.md,
    },
    rowText: {
      flex: 1,
    },
    rowTitle: {
      fontSize: 14,
      fontWeight: '600',
      lineHeight: 20,
    },
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#0a0a0a' }]}>
      <BackHeader title="Personalize App" onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        <Text style={[styles.subtitle, { color: '#8a7d5a' }]}>Turn features on or off.</Text>

        <Text style={[styles.sectionTitle, { color: '#f0e6c8' }]}>Toggle Features</Text>
        {/* <View style={[styles.rowCard, { backgroundColor: '#0f0f0f', borderColor: '#2a2710' }]}>
          <Text style={[styles.rowTitle, { color: '#f0e6c8' }]}>Dark Mode</Text>
          <Text style={[styles.rowTitle, { color: '#8a7d5a', fontSize: 12, fontWeight: '400' }]}>Using hardcoded dark theme</Text>
        </View> */}

        {ALL_FEATURES.map((feature) => {
          const isOn = enabled.includes(feature);
          return (
            <View key={feature} style={[styles.rowCard, { backgroundColor: '#0f0f0f', borderColor: '#2a2710', opacity: isSaving ? 0.6 : 1 }]}>
              <View style={styles.rowText}>
                <Text style={[styles.rowTitle, { color: '#f0e6c8' }]}>{feature}</Text>
              </View>
              <Switch
                value={isOn}
                onValueChange={(v) => toggle(feature, v)}
                trackColor={{ false: '#141407', true: 'rgba(45,106,79,0.15)' }}
                thumbColor={isOn ? '#2d6a4f' : '#8a7d5a'}
                disabled={isSaving}
              />
            </View>
          );
        })}

        <View style={{ height: spacing.lg }} />
      </ScrollView>
    </SafeAreaView>
  );
}

