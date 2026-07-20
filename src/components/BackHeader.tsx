import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { spacing, colors } from '../theme/colors';

type Props = {
  title?: string;
  onBack: () => void;
};

export default function BackHeader({ title, onBack }: Props): React.JSX.Element {
  
  const styles = StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.md,
      borderBottomWidth: 1,
    },
    backArea: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.sm,
      paddingRight: spacing.md,
    },
    backText: {
      fontSize: 15,
      fontWeight: '600',
      marginLeft: 2,
    },
    titleContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: {
      fontSize: 16,
      fontWeight: '600',
    },
    rightSpacer: {
      width: 60,
    },
  });

  return (
    <View style={[styles.container, { backgroundColor: '#0a0a0a', borderBottomColor: '#2a2710' }]}>
      <TouchableOpacity style={styles.backArea} onPress={onBack} activeOpacity={0.8}>
        <Ionicons name="chevron-back" size={20} color={'#f0e6c8'} />
        <Text style={[styles.backText, { color: '#f0e6c8' }]}>Back</Text>
      </TouchableOpacity>

      <View style={styles.titleContainer} pointerEvents="none">
        {title ? <Text style={[styles.title, { color: '#f0e6c8' }]}>{title}</Text> : null}
      </View>

      <View style={styles.rightSpacer} />
    </View>
  );
}

