import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  TextInput,
} from 'react-native';
import type { FitnahName } from '../types';
import { fonts, radius, spacing } from '../theme';
import useStore from '../store/useStore';
import { ALL_FITNAHS } from '../store/useStore';

interface Props {
  visible: boolean;
  onClose: () => void;
}

export default function SlippedModal({ visible, onClose }: Props): React.JSX.Element {
  const [selectedFitnah, setSelectedFitnah] = useState<FitnahName | null>(null);
  const [reflectionText, setReflectionText] = useState<string>('');
  const [stage, setStage] = useState<'select' | 'reflect'>('select');
  const resetFitnah = useStore((s) => s.resetFitnah);

  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.7)',
      justifyContent: 'center',
      alignItems: 'center',
    },
    modal: {
      backgroundColor: '#0f0f0f',
      borderRadius: radius.lg,
      margin: spacing.lg,
      padding: spacing.lg,
      gap: spacing.md,
    },
    title: {
      fontFamily: fonts.serif,
      fontSize: 18,
      color: '#f0e6c8',
      marginBottom: spacing.md,
    },
    options: {
      gap: spacing.sm,
    },
    option: {
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      backgroundColor: '#0f0f0f',
    },
    optionSelected: {
      borderColor: '#ff6b6b',
      backgroundColor: '#ff6b6b',
    },
    optionText: {
      fontFamily: fonts.sans,
      fontSize: 14,
      color: '#8a7d5a',
    },
    optionTextSelected: {
      color: '#ff6b6b',
    },
    buttons: {
      flexDirection: 'row',
      gap: spacing.md,
      marginTop: spacing.md,
    },
    btn: {
      flex: 1,
      paddingVertical: spacing.md,
      borderRadius: radius.md,
      alignItems: 'center',
    },
    btnCancel: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#1e1c12',
    },
    btnConfirm: {
      backgroundColor: '#ff6b6b',
    },
    btnDisabled: {
      opacity: 0.5,
    },
    btnText: {
      fontFamily: fonts.sansBold,
      fontSize: 14,
      color: '#fff',
    },
    btnCancelText: {
      fontFamily: fonts.sansBold,
      fontSize: 14,
      color: '#f0e6c8',
    },
    subtitle: {
      fontFamily: fonts.mono,
      fontSize: 11,
      color: '#5a5040',
      marginBottom: spacing.md,
    },
    input: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      fontFamily: fonts.sans,
      fontSize: 14,
      color: '#f0e6c8',
      minHeight: 100,
      textAlignVertical: 'top',
      marginBottom: spacing.md,
    },
    charCount: {
      alignItems: 'flex-end',
    },
    charText: {
      fontFamily: fonts.mono,
      fontSize: 10,
      color: '#5a5040',
    },
  });

  const handleSelectFitnah = (): void => {
    if (selectedFitnah) {
      setStage('reflect');
    }
  };

  const handleConfirm = (): void => {
    if (selectedFitnah) {
      resetFitnah(selectedFitnah);
      // Reset local state
      setSelectedFitnah(null);
      setReflectionText('');
      setStage('select');
      onClose();
    }
  };

  const handleBack = (): void => {
    setStage('select');
    setReflectionText('');
  };

  if (stage === 'reflect' && selectedFitnah) {
    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        onRequestClose={handleBack}
      >
        <View style={styles.overlay}>
          <SafeAreaView style={styles.modal}>
            <Text style={styles.title}>What happened?</Text>
            <Text style={styles.subtitle}>
              A moment to understand, not condemn.
            </Text>

            <TextInput
              style={styles.input}
              value={reflectionText}
              onChangeText={setReflectionText}
              placeholder="I was feeling..."
              placeholderTextColor={'#5a5040'}
              multiline
              maxLength={300}
              autoFocus
            />

            <View style={styles.charCount}>
              <Text style={styles.charText}>{reflectionText.length}/300</Text>
            </View>

            <View style={styles.buttons}>
              <TouchableOpacity
                style={[styles.btn, styles.btnCancel]}
                onPress={handleBack}
                activeOpacity={0.8}
              >
                <Text style={styles.btnCancelText}>Back</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.btn, styles.btnConfirm]}
                onPress={handleConfirm}
                activeOpacity={0.8}
              >
                <Text style={styles.btnText}>Reset Streak</Text>
              </TouchableOpacity>
            </View>
          </SafeAreaView>
        </View>
      </Modal>
    );
  }

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}
    >
      <View style={styles.overlay}>
        <SafeAreaView style={styles.modal}>
          <Text style={styles.title}>Which one did you slip on?</Text>

          <View style={styles.options}>
            {ALL_FITNAHS.map((name) => (
              <TouchableOpacity
                key={name}
                style={[
                  styles.option,
                  selectedFitnah === name && styles.optionSelected,
                ]}
                onPress={() => setSelectedFitnah(name)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.optionText,
                    selectedFitnah === name && styles.optionTextSelected,
                  ]}
                >
                  {name}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={styles.buttons}>
            <TouchableOpacity
              style={[styles.btn, styles.btnCancel]}
              onPress={onClose}
              activeOpacity={0.8}
            >
              <Text style={styles.btnCancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.btn,
                styles.btnConfirm,
                !selectedFitnah && styles.btnDisabled,
              ]}
              onPress={handleSelectFitnah}
              disabled={!selectedFitnah}
              activeOpacity={0.8}
            >
              <Text style={styles.btnText}>Next →</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </View>
    </Modal>
  );
}
