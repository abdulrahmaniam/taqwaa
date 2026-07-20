import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  FlatList,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { spacing, radius } from '../theme/colors';
import Ionicons from 'react-native-vector-icons/Ionicons';

interface JournalEntry {
  date: string;
  prompt: string;
  mood: string;
  thoughts: string;
  tomorrow: string;
  type: 'journal';
}

interface Note {
  title: string;
  content: string;
  date: string;
  type: 'note';
}

interface StoredEntry {
  key: string;
  entry: JournalEntry | Note;
}

export default function PastEntriesScreen({ navigation }: any): React.JSX.Element {
  const [entries, setEntries] = useState<StoredEntry[]>([]);
  const [filteredEntries, setFilteredEntries] = useState<StoredEntry[]>([]);
  const [searchText, setSearchText] = useState('');
  const [selectedEntry, setSelectedEntry] = useState<StoredEntry | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#0a0a0a',
    },
    customHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.md,
    },
    headerBackButton: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingVertical: spacing.sm,
    },
    headerBackText: {
      color: '#f0e6c8',
      fontSize: 15,
      fontWeight: '600',
      marginLeft: 2,
    },
    headerTitleContainer: {
      flex: 1,
      alignItems: 'center',
    },
    headerTaqwaLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: '#2d6a4f',
    },
    headerTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: '#f0e6c8',
    },
    searchContainer: {
      paddingHorizontal: spacing.lg,
      marginBottom: spacing.md,
    },
    searchInput: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      color: '#f0e6c8',
    },
    listContent: {
      paddingHorizontal: spacing.lg,
      paddingBottom: spacing.xl,
    },
    entryCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    entryHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.sm,
    },
    entryDate: {
      fontSize: 12,
      fontWeight: '600',
      color: '#2d6a4f',
    },
    entryMood: {
      fontSize: 20,
    },
    entryPreview: {
      fontSize: 14,
      color: '#f0e6c8',
      lineHeight: 20,
    },
    noteTag: {
      backgroundColor: '#2d6a4f',
      paddingHorizontal: spacing.sm,
      paddingVertical: 2,
      borderRadius: 4,
      alignSelf: 'flex-start',
    },
    noteTagText: {
      color: '#f0e6c8',
      fontSize: 10,
      fontWeight: '600',
    },
    emptyContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingTop: spacing.xl * 2,
    },
    emptyText: {
      fontSize: 16,
      color: '#8a7d5a',
      marginBottom: spacing.sm,
    },
    emptySubtext: {
      fontSize: 14,
      color: '#8a7d5a',
    },
    loadingContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
    },
    loadingText: {
      color: '#f0e6c8',
    },
    modalHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: '#2a2710',
    },
    modalTitle: {
      fontSize: 18,
      fontWeight: '600',
      color: '#f0e6c8',
      flex: 1,
      textAlign: 'center',
    },
    modalCloseButton: {
      padding: spacing.sm,
    },
    modalCloseButtonText: {
      fontSize: 20,
      color: '#f0e6c8',
    },
    modalContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
      paddingBottom: spacing.xl,
    },
    modalSection: {
      marginBottom: spacing.xl,
    },
    modalLabel: {
      fontSize: 12,
      fontWeight: '700',
      color: '#2d6a4f',
      marginBottom: spacing.md,
    },
    moodDisplay: {
      fontSize: 40,
      marginBottom: spacing.md,
    },
    promptBox: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
    },
    promptText: {
      fontSize: 14,
      color: '#2d6a4f',
      fontStyle: 'italic',
      lineHeight: 22,
    },
    thoughtsBox: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
    },
    thoughtsText: {
      fontSize: 14,
      color: '#f0e6c8',
      lineHeight: 22,
    },
  });

  useEffect(() => {
    loadEntries();
  }, []);

  useEffect(() => {
    filterEntries(searchText);
  }, [entries, searchText]);

  const loadEntries = async (): Promise<void> => {
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      const journalKeys = allKeys.filter((key) => key.startsWith('journal_'));
      const noteKeys = allKeys.filter((key) => key.startsWith('note_'));

      const loadedEntries: StoredEntry[] = [];

      // Load journal entries
      for (const key of journalKeys) {
        const entryData = await AsyncStorage.getItem(key);
        if (entryData) {
          const entry: JournalEntry = { ...JSON.parse(entryData), type: 'journal' };
          loadedEntries.push({
            key,
            entry,
          });
        }
      }

      // Load notes
      for (const key of noteKeys) {
        const noteData = await AsyncStorage.getItem(key);
        if (noteData) {
          const entry: Note = { ...JSON.parse(noteData), type: 'note' };
          loadedEntries.push({
            key,
            entry,
          });
        }
      }

      loadedEntries.sort(
        (a, b) => new Date(b.entry.date).getTime() - new Date(a.entry.date).getTime()
      );

      setEntries(loadedEntries);
      setIsLoading(false);
    } catch (error) {
      console.error('Error loading entries:', error);
      setIsLoading(false);
    }
  };

  const filterEntries = (text: string): void => {
    if (!text.trim()) {
      setFilteredEntries(entries);
    } else {
      const filtered = entries.filter((item) => {
        const entry = item.entry;
        if (entry.type === 'journal') {
          return (
            entry.thoughts.toLowerCase().includes(text.toLowerCase()) ||
            entry.prompt.toLowerCase().includes(text.toLowerCase())
          );
        } else {
          return (
            entry.title.toLowerCase().includes(text.toLowerCase()) ||
            entry.content.toLowerCase().includes(text.toLowerCase())
          );
        }
      });
      setFilteredEntries(filtered);
    }
  };

  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    const options: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    };
    return date.toLocaleDateString('en-US', options);
  };

  const handleEntryPress = (entry: StoredEntry): void => {
    setSelectedEntry(entry);
    setIsModalVisible(true);
  };

  const handleCloseModal = (): void => {
    setIsModalVisible(false);
    setSelectedEntry(null);
  };

  const renderEntryCard = ({ item }: { item: StoredEntry }): React.JSX.Element => {
    const entry = item.entry;
    if (entry.type === 'journal') {
      return (
        <TouchableOpacity style={styles.entryCard} onPress={() => handleEntryPress(item)} activeOpacity={0.8}>
          <View style={styles.entryHeader}>
            <Text style={styles.entryDate}>{formatDate(entry.date)}</Text>
            <Text style={styles.entryMood}>{entry.mood}</Text>
          </View>
          <Text style={styles.entryPreview} numberOfLines={2}>
            {entry.thoughts.substring(0, 80)}
            {entry.thoughts.length > 80 ? '...' : ''}
          </Text>
        </TouchableOpacity>
      );
    } else {
      return (
        <TouchableOpacity style={styles.entryCard} onPress={() => handleEntryPress(item)} activeOpacity={0.8}>
          <View style={[styles.entryHeader, { marginBottom: spacing.md }]}>
            <View>
              <Text style={styles.entryDate}>{formatDate(entry.date)}</Text>
              <Text style={[styles.entryDate, { marginTop: spacing.sm, fontSize: 13, color: '#f0e6c8', fontWeight: '600' }]}>
                {entry.title}
              </Text>
            </View>
            <View style={styles.noteTag}>
              <Text style={styles.noteTagText}>Note</Text>
            </View>
          </View>
          <Text style={styles.entryPreview} numberOfLines={2}>
            {entry.content.substring(0, 80)}
            {entry.content.length > 80 ? '...' : ''}
          </Text>
        </TouchableOpacity>
      );
    }
  };

  const renderEmptyState = (): React.JSX.Element => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyText}>No entries yet.</Text>
      <Text style={styles.emptySubtext}>Start writing today. 🌙</Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.customHeader}>
        <TouchableOpacity style={styles.headerBackButton} onPress={() => navigation.goBack()} activeOpacity={0.8}>
          <Ionicons name="chevron-back" size={20} color={'#f0e6c8'} />
          <Text style={styles.headerBackText}>Back</Text>
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <Text style={styles.headerTaqwaLabel}>TAQWA</Text>
          <Text style={styles.headerTitle}>Past Entries</Text>
        </View>
        <View style={{ width: 32 }} />
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search entries..."
          placeholderTextColor={'#8a7d5a'}
          value={searchText}
          onChangeText={setSearchText}
        />
      </View>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      ) : filteredEntries.length === 0 ? (
        renderEmptyState()
      ) : (
        <FlatList
          data={filteredEntries}
          renderItem={renderEntryCard}
          keyExtractor={(item) => item.key}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
        />
      )}

      {selectedEntry && (
        <Modal
          visible={isModalVisible}
          animationType="slide"
          transparent={false}
          onRequestClose={handleCloseModal}
        >
          <SafeAreaView style={styles.container}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {selectedEntry.entry.type === 'note'
                  ? selectedEntry.entry.title
                  : formatDate(selectedEntry.entry.date)}
              </Text>
              <TouchableOpacity style={styles.modalCloseButton} onPress={handleCloseModal} activeOpacity={0.8}>
                <Text style={styles.modalCloseButtonText}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalContent}
            >
              {selectedEntry.entry.type === 'journal' ? (
                <>
                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Mood</Text>
                    <Text style={styles.moodDisplay}>{selectedEntry.entry.mood}</Text>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Today's reflection</Text>
                    <View style={styles.promptBox}>
                      <Text style={styles.promptText}>{selectedEntry.entry.prompt}</Text>
                    </View>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Your thoughts</Text>
                    <View style={styles.thoughtsBox}>
                      <Text style={styles.thoughtsText}>{selectedEntry.entry.thoughts}</Text>
                    </View>
                  </View>

                  {selectedEntry.entry.tomorrow && (
                    <View style={styles.modalSection}>
                      <Text style={styles.modalLabel}>Tomorrow's intentions</Text>
                      <View style={styles.thoughtsBox}>
                        <Text style={styles.thoughtsText}>{selectedEntry.entry.tomorrow}</Text>
                      </View>
                    </View>
                  )}
                </>
              ) : (
                <>
                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Date</Text>
                    <Text style={[styles.thoughtsText, { marginBottom: spacing.md }]}>
                      {formatDate(selectedEntry.entry.date)}
                    </Text>
                  </View>

                  <View style={styles.modalSection}>
                    <Text style={styles.modalLabel}>Note</Text>
                    <View style={styles.thoughtsBox}>
                      <Text style={styles.thoughtsText}>{selectedEntry.entry.content}</Text>
                    </View>
                  </View>
                </>
              )}
            </ScrollView>
          </SafeAreaView>
        </Modal>
      )}
    </SafeAreaView>
  );
}
