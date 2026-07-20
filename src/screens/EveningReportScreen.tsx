import React, { useState, useEffect } from 'react';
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
import { colors, spacing, radius } from '../theme/colors';
import taqwaStore, { type SinType } from '../store/taqwaStore';
import { useNavigation } from '@react-navigation/native';
import BackHeader from '../components/BackHeader';
import { useTaqwaToast } from '../components/TaqwaToast';
import { TaqwaModal } from '../components/TaqwaModal';

export default function EveningReportScreen(): React.JSX.Element {
  const navigation = useNavigation<any>();
  const { showToast } = useTaqwaToast();
  const [selectedAvoidedSins, setSelectedAvoidedSins] = useState<SinType[]>([]);
  const [selectedFailedSins, setSelectedFailedSins] = useState<SinType[]>([]);
  const [note, setNote] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [isReportLocked, setIsReportLocked] = useState(false);
  const [existingReport, setExistingReport] = useState<any>(null);

  const userSins = taqwaStore((s) => s.userSins);
  const submitReport = taqwaStore((s) => s.submitReport);

  const today = new Date().toISOString().split('T')[0];

  // Check if report already submitted today
  useEffect(() => {
    const checkExistingReport = async () => {
      try {
        const reportKey = `report_${today}`;
        const savedReport = await AsyncStorage.getItem(reportKey);
        if (savedReport) {
          const parsed = JSON.parse(savedReport);
          setExistingReport(parsed);
          setIsReportLocked(true);
          // Load the report data for display
          setSelectedAvoidedSins(parsed.checkedSins || []);
          setSelectedFailedSins(parsed.failedSins || []);
          setNote(parsed.note || '');
        }
      } catch (error) {
        console.error('Error checking existing report:', error);
      }
    };
    checkExistingReport();
  }, [today]);

  const toggleAvoidedSin = (sin: SinType): void => {
    if (isReportLocked) return;
    setSelectedAvoidedSins((prev) =>
      prev.includes(sin) ? prev.filter((s) => s !== sin) : [...prev, sin]
    );
    // Remove from failed if it was there
    setSelectedFailedSins((prev) => prev.filter((s) => s !== sin));
  };

  const toggleFailedSin = (sin: SinType): void => {
    if (isReportLocked) return;
    setSelectedFailedSins((prev) =>
      prev.includes(sin) ? prev.filter((s) => s !== sin) : [...prev, sin]
    );
    // Remove from avoided if it was there
    setSelectedAvoidedSins((prev) => prev.filter((s) => s !== sin));
  };

  const handleSubmit = async (): Promise<void> => {
    if (selectedAvoidedSins.length === 0 && selectedFailedSins.length === 0) {
      showToast('Please select at least one sin', 'error');
      return;
    }
    // Show confirmation modal instead of immediately submitting
    setShowConfirmModal(true);
  };

  const handleConfirmSubmit = async (): Promise<void> => {
    setShowConfirmModal(false);
    setIsSubmitting(true);
    try {
      // Save report to AsyncStorage
      const reportData = {
        date: today,
        checkedSins: selectedAvoidedSins,
        failedSins: selectedFailedSins,
        note: note,
        submittedAt: new Date().toISOString(),
      };
      await AsyncStorage.setItem(`report_${today}`, JSON.stringify(reportData));

      // Also update store for immediate streak calculation
      submitReport(today, selectedAvoidedSins, selectedFailedSins, note);

      // Show success modal
      setShowSuccessModal(true);
      setTimeout(() => {
        setShowSuccessModal(false);
        setSelectedAvoidedSins([]);
        setSelectedFailedSins([]);
        setNote('');
        navigation.goBack();
      }, 2000);
    } catch (error) {
      console.error('Error submitting report:', error);
      showToast('Failed to submit report', 'error');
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
    sinRow: {
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
      gap: spacing.md,
    },
    checkbox: {
      width: 24,
      height: 24,
      borderWidth: 2,
      borderColor: '#8a7d5a',
      borderRadius: radius.sm,
      justifyContent: 'center',
      alignItems: 'center',
    },
    checkboxAvoided: {
      borderColor: '#2d6a4f',
      backgroundColor: '#2d6a4f',
    },
    checkboxFailed: {
      borderColor: '#ff6b6b',
      backgroundColor: '#ff6b6b',
    },
    checkmark: {
      fontSize: 14,
      color: '#fff',
      fontWeight: 'bold',
    },
    sinLabelContainer: {
      flex: 1,
    },
    sinLabel: {
      fontSize: 13,
      color: '#f0e6c8',
      lineHeight: 20,
    },
    sinLabelAvoided: {
      fontWeight: '500',
    },
    toggleFailedButton: {
      backgroundColor: '#141407',
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.xs,
      borderRadius: radius.sm,
    },
    toggleFailedText: {
      fontSize: 11,
      color: '#8a7d5a',
    },
    noteSection: {
      marginBottom: spacing.xl,
      marginTop: spacing.lg,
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
    submitButton: {
      backgroundColor: '#2d6a4f',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      alignItems: 'center',
    },
    buttonDisabled: {
      opacity: 0.5,
    },
    submitButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#0a0a0a',
    },
    confirmModalOverlay: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      justifyContent: 'center',
      alignItems: 'center',
      zIndex: 1000,
    },
    confirmModal: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2d6a4f',
      borderRadius: radius.lg,
      padding: spacing.xl,
      width: '85%',
      maxWidth: 380,
    },
    confirmModalTitle: {
      fontSize: 18,
      fontWeight: '700',
      color: '#f0e6c8',
      marginBottom: spacing.md,
      textAlign: 'center',
    },
    confirmModalMessage: {
      fontSize: 14,
      color: '#8a7d5a',
      lineHeight: 20,
      marginBottom: spacing.xl,
      textAlign: 'center',
    },
    confirmModalButtons: {
      flexDirection: 'row',
      gap: spacing.md,
      justifyContent: 'space-between',
    },
    confirmModalButton: {
      flex: 1,
      paddingVertical: spacing.md,
      borderRadius: radius.sm,
      alignItems: 'center',
      justifyContent: 'center',
    },
    cancelButton: {
      backgroundColor: '#141407',
      borderWidth: 1,
      borderColor: '#2a2710',
    },
    cancelButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#8a7d5a',
    },
    submitButtonModal: {
      backgroundColor: '#2d6a4f',
    },
    submitButtonModalText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#0a0a0a',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <BackHeader title="Daily Report" onBack={() => navigation.goBack()} />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>How was your day?</Text>
          <Text style={styles.subtitle}>
            Check what you avoided and what you struggled with. Be honest with yourself.
          </Text>
        </View>

        {/* Checkboxes for each sin */}
        {userSins.map((sin) => {
          const isAvoided = selectedAvoidedSins.includes(sin);
          const isFailed = selectedFailedSins.includes(sin);

          return (
            <View key={sin} style={styles.sinRow}>
              <TouchableOpacity
                style={[
                  styles.checkbox,
                  isAvoided && styles.checkboxAvoided,
                  isFailed && styles.checkboxFailed,
                ]}
                onPress={() => toggleAvoidedSin(sin)}
                activeOpacity={0.8}
              >
                {isAvoided && <Text style={styles.checkmark}>✓</Text>}
              </TouchableOpacity>

              <View style={styles.sinLabelContainer}>
                <Text style={[styles.sinLabel, isAvoided && styles.sinLabelAvoided]}>
                  {isAvoided ? '✅ Avoided' : '❌ Struggled with'}: {sin}
                </Text>
              </View>

              {isFailed && (
                <TouchableOpacity
                  style={styles.toggleFailedButton}
                  onPress={() => toggleFailedSin(sin)}
                  activeOpacity={0.8}
                >
                  <Text style={styles.toggleFailedText}>Mark Avoided</Text>
                </TouchableOpacity>
              )}
            </View>
          );
        })}

        {/* Note Section */}
        <View style={styles.noteSection}>
          <Text style={styles.noteLabel}>Anything you want to note about today?</Text>
          <TextInput
            style={styles.noteInput}
            placeholder="Optional note..."
            placeholderTextColor={'#8a7d5a'}
            value={note}
            onChangeText={setNote}
            multiline
          />
        </View>

        <View style={{ height: spacing.lg }} />
      </ScrollView>

      {/* Submit Button or Locked State */}
      <View style={styles.footer}>
        {isReportLocked ? (
          <View style={[styles.submitButton, { backgroundColor: '#2a2710' }]}>
            <Text style={[styles.submitButtonText, { color: '#8a7d5a' }]}>✓ Report Locked for Today</Text>
          </View>
        ) : (
          <TouchableOpacity
            style={[
              styles.submitButton,
              (selectedAvoidedSins.length === 0 && selectedFailedSins.length === 0) &&
                styles.buttonDisabled,
            ]}
            onPress={handleSubmit}
            disabled={
              isSubmitting || (selectedAvoidedSins.length === 0 && selectedFailedSins.length === 0)
            }
            activeOpacity={0.8}
          >
            <Text style={styles.submitButtonText}>
              {isSubmitting ? 'Submitting...' : 'Submit Daily Report'}
            </Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Confirmation Modal with two buttons */}
      {showConfirmModal && (
        <View style={styles.confirmModalOverlay}>
          <View style={styles.confirmModal}>
            <Text style={styles.confirmModalTitle}>Submit Today's Report?</Text>
            <Text style={styles.confirmModalMessage}>Once submitted, today's report is locked. Are you sure you want to submit?</Text>
            <View style={styles.confirmModalButtons}>
              <TouchableOpacity
                style={[styles.confirmModalButton, styles.cancelButton]}
                onPress={() => setShowConfirmModal(false)}
                activeOpacity={0.8}
              >
                <Text style={styles.cancelButtonText}>Not yet</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.confirmModalButton, styles.submitButtonModal]}
                onPress={handleConfirmSubmit}
                activeOpacity={0.8}
              >
                <Text style={styles.submitButtonModalText}>Submit</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}

      {/* Success Modal */}
      <TaqwaModal
        visible={showSuccessModal}
        title="Report submitted"
        message="JazakAllah for your honesty. 🌙"
        buttonText="Got it"
        onClose={() => setShowSuccessModal(false)}
      />
    </SafeAreaView>
  );
}
