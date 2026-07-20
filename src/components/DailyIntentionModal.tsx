import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
} from 'react-native';
import { fonts, radius, spacing } from '../theme';

interface Props {
  visible: boolean;
  onClose: () => void;
  onSet: (text: string) => void;
}

export default function DailyIntentionModal({ visible, onClose, onSet }: Props): React.JSX.Element {
  const [text, setText] = useState<string>('');

  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: '#0a0a0a',
      justifyContent: 'center',
      alignItems: 'center',
    },
    container: {
      width: '90%',
      maxWidth: 400,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xl,
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#1e1c12',
      borderRadius: radius.lg,
      gap: spacing.md,
    },
    title: {
      fontFamily: fonts.serif,
      fontSize: 28,
      color: '#f0e6c8',
      marginBottom: spacing.sm,
    },
    prompt: {
      fontFamily: fonts.sans,
      fontSize: 14,
      color: '#8a7d5a',
      fontStyle: 'italic',
      marginBottom: spacing.md,
    },
    input: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      fontFamily: fonts.sans,
      fontSize: 16,
      color: '#f0e6c8',
      minHeight: 100,
      textAlignVertical: 'top',
    },
    charCount: {
      alignItems: 'flex-end',
    },
    charText: {
      fontFamily: fonts.mono,
      fontSize: 10,
      color: '#5a5040',
    },
    btn: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      backgroundColor: '#f0e6c8',
      borderRadius: radius.md,
      alignItems: 'center',
      marginTop: spacing.md,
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

  const handleSet = (): void => {
    if (!text.trim()) return;
    onSet(text.trim());
    setText('');
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={() => {}}
    >
      <SafeAreaView style={styles.overlay}>
        <View style={styles.container}>
          <Text style={styles.title}>Today's Intention</Text>
          <Text style={styles.prompt}>
            "What do you intend to protect today?"
          </Text>

          <TextInput
            style={styles.input}
            value={text}
            onChangeText={setText}
            placeholder="Write your intention..."
            placeholderTextColor={'#5a5040'}
            multiline
            maxLength={200}
            autoFocus
          />

          <View style={styles.charCount}>
            <Text style={styles.charText}>{text.length}/200</Text>
          </View>

          <TouchableOpacity
            style={[styles.btn, !text.trim() && styles.btnDisabled]}
            onPress={handleSet}
            disabled={!text.trim()}
            activeOpacity={0.8}
          >
            <Text style={styles.btnText}>Set for today →</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </Modal>
  );
}
