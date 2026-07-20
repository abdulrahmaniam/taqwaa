import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Dimensions,
  ViewStyle,
  TextStyle,
} from 'react-native';

interface TaqwaModalProps {
  visible: boolean;
  title: string;
  message: string;
  buttonText: string;
  onClose: () => void;
}

const screenWidth = Dimensions.get('window').width;

export const TaqwaModal: React.FC<TaqwaModalProps> = ({
  visible,
  title,
  message,
  buttonText,
  onClose,
}) => {
  const styles = StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.85)',
      justifyContent: 'center',
      alignItems: 'center',
    } as ViewStyle,
    card: {
      width: screenWidth - 48,
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2d6a4f',
      borderRadius: 12,
      padding: 28,
      alignItems: 'center',
    } as ViewStyle,
    label: {
      fontSize: 11,
      fontWeight: '700',
      color: '#2d6a4f',
      letterSpacing: 3,
      marginBottom: 16,
    } as TextStyle,
    divider: {
      width: '100%',
      height: 1,
      backgroundColor: '#2a2710',
      marginVertical: 16,
    } as ViewStyle,
    title: {
      fontSize: 17,
      fontWeight: '700',
      color: '#f0e6c8',
      textAlign: 'center',
      marginVertical: 12,
    } as TextStyle,
    message: {
      fontSize: 14,
      lineHeight: 22,
      color: '#8a7d5a',
      textAlign: 'center',
      marginVertical: 12,
    } as TextStyle,
    button: {
      width: '100%',
      backgroundColor: '#2d6a4f',
      paddingVertical: 14,
      borderRadius: 8,
      alignItems: 'center',
      marginTop: 8,
    } as ViewStyle,
    buttonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#ffffff',
    } as TextStyle,
  });

  return (
    <Modal
      visible={visible}
      transparent={true}
      animationType="fade"
      onRequestClose={() => {}}
    >
      <View style={styles.overlay}>
        <View style={styles.card}>
          <Text style={styles.label}>T A Q W A</Text>
          <View style={styles.divider} />
          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>
          <View style={styles.divider} />
          <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>{buttonText}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};
