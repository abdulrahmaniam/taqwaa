import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
} from 'react-native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { spacing, radius } from '../theme/colors';
import { useTaqwaToast } from '../components/TaqwaToast';

export default function NotepadScreen({ navigation }: any): React.JSX.Element {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const { showToast } = useTaqwaToast();

  const generateDateKey = (): string => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `note_${year}-${month}-${day}-${hours}-${minutes}`;
  };

  const handleSave = async (): Promise<void> => {
    const trimmedTitle = title.trim();
    const trimmedContent = content.trim();

    if (!trimmedTitle || !trimmedContent) {
      showToast('Please add both a title and content', 'error');
      return;
    }

    try {
      const key = generateDateKey();
      const noteData = {
        title: trimmedTitle,
        content: trimmedContent,
        date: new Date().toISOString(),
      };
      await AsyncStorage.setItem(key, JSON.stringify(noteData));
      showToast('Note saved', 'success');
      navigation.goBack();
    } catch (error) {
      console.error('Error saving note:', error);
      showToast('Failed to save note', 'error');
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
      paddingBottom: spacing.xl,
    },
    header: {
      marginBottom: spacing.xl,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
    },
    headerBackButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.sm,
      paddingLeft: 0,
      paddingRight: spacing.md,
    },
    headerTitleContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
    },
    taqwaLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: '#2d6a4f',
      marginBottom: spacing.xs,
    },
    headerBackText: {
      color: '#f0e6c8',
      fontSize: 15,
      fontWeight: '600',
      marginLeft: 2,
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#f0e6c8',
    },
    titleLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: '#2d6a4f',
      marginBottom: spacing.md,
    },
    titleInput: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      color: '#f0e6c8',
      fontSize: 16,
      marginBottom: spacing.lg,
    },
    contentLabel: {
      fontSize: 11,
      fontWeight: '700',
      color: '#2d6a4f',
      marginBottom: spacing.md,
    },
    contentInput: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.md,
      color: '#f0e6c8',
      fontSize: 14,
      minHeight: 250,
      textAlignVertical: 'top',
      marginBottom: spacing.lg,
    },
    saveButton: {
      backgroundColor: '#2d6a4f',
      borderRadius: radius.md,
      paddingVertical: spacing.md,
      alignItems: 'center',
      justifyContent: 'center',
    },
    saveButtonText: {
      color: '#f0e6c8',
      fontSize: 14,
      fontWeight: '600',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerBackButton} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Ionicons name="chevron-back" size={20} color={'#f0e6c8'} />
            <Text style={styles.headerBackText}>Back</Text>
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.taqwaLabel}>TAQWA</Text>
            <Text style={styles.title}>Notes</Text>
          </View>
          <View style={{ width: 32 }} />
        </View>
        <Text style={styles.titleLabel}>Title</Text>
        <TextInput
          style={styles.titleInput}
          placeholder="Give your note a title..."
          placeholderTextColor="#8a7d5a"
          value={title}
          onChangeText={setTitle}
          maxLength={100}
        />

        <Text style={styles.contentLabel}>Your Thoughts</Text>
        <TextInput
          style={styles.contentInput}
          placeholder="Write freely. No limits, no prompts."
          placeholderTextColor="#8a7d5a"
          value={content}
          onChangeText={setContent}
          multiline
          scrollEnabled
        />

        <TouchableOpacity style={styles.saveButton} onPress={handleSave} activeOpacity={0.8}>
          <Text style={styles.saveButtonText}>Save Note</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}
