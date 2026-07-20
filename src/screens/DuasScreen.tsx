import React, { useState, useEffect, useMemo, memo, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import Ionicons from 'react-native-vector-icons/Ionicons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { spacing, radius } from '../theme/colors';

interface Dua {
  id: string;
  arabic: string;
  transliteration: string;
  translation: string;
  source: string;
  category: string;
}

const DUAS_DATA: Dua[] = [
  // Resisting Desires (3+)
  {
    id: '1',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الشَّهَوَاتِ',
    transliteration: 'Allahumma inni a\'udhu bika min ash-shahawat',
    translation: 'O Allah, I seek refuge in You from (unlawful) desires',
    source: 'Sunan Ibn Majah',
    category: 'Resisting Desires',
  },
  {
    id: '2',
    arabic: 'رَبِّ اجْعَلْ لِي عِلْماً نَافِعاً وَرِزْقاً طَيِّباً وَعَمَلاً مُتَقَبَّلاً',
    transliteration: 'Rabbi ij\'al li \'ilman nafi\'a wa rizqan tayyiba wa \'amalan mutaqabbala',
    translation: 'My Lord, grant me beneficial knowledge, good sustenance, and accepted deeds',
    source: 'Sunan Ibn Majah 3844',
    category: 'Resisting Desires',
  },
  {
    id: '3',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ شَرِّ نَفْسِي',
    transliteration: 'Allahumma inni a\'udhu bika min sharri nafsi',
    translation: 'O Allah, I seek refuge in You from the evil of my own self',
    source: 'Sahih Bukhari 3897',
    category: 'Resisting Desires',
  },
  {
    id: '4',
    arabic: 'اللَّهُمَّ قَوِّ عَزِيمَتِي عَلَى طَاعَتِكَ',
    transliteration: 'Allahumma qawwi \'azimati \'ala ta\'atika',
    translation: 'O Allah, strengthen my resolve to obey You',
    source: 'Hadith Compilation',
    category: 'Strength & Discipline',
  },

  // Anxiety & Overthinking (3+)
  {
    id: '5',
    arabic: 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ',
    transliteration: 'Hasbunallahu wa ni\'mal wakil',
    translation: 'Allah is sufficient for us, and He is the best guardian',
    source: 'Quran 3:173',
    category: 'Anxiety & Overthinking',
  },
  {
    id: '6',
    arabic: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ',
    transliteration: 'Allahumma inni a\'udhu bika min al-hammi wa\'l-hazan',
    translation: 'O Allah, I seek refuge in You from worry and grief',
    source: 'Sahih Bukhari 6347',
    category: 'Anxiety & Overthinking',
  },
  {
    id: '7',
    arabic: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ',
    transliteration: 'La hawla wa la quwwata illa billah',
    translation: 'There is no power or might except with Allah',
    source: 'Sahih Bukhari 5701',
    category: 'Anxiety & Overthinking',
  },
  {
    id: '8',
    arabic: 'يَا كَافِي يَا غَنِيُّ',
    transliteration: 'Ya Kafiy ya Ghaniy',
    translation: 'O Sufficient One, O Self-Sufficient One',
    source: 'Traditional Dua',
    category: 'Anxiety & Overthinking',
  },

  // Seeking Forgiveness (3+)
  {
    id: '9',
    arabic: 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ وَأَتُوبُ إِلَيْهِ',
    transliteration: 'Astaghfirullahal \'azeem allathi la ilaha illa huwa al-hayyu al-qayyum wa atubu ilayh',
    translation: 'I seek forgiveness from Allah, the Mighty, besides whom there is none to be worshipped but Him, the Ever-Living, the Self-Sustaining, and I repent unto Him',
    source: 'Sunan At-Tirmidhi 3577',
    category: 'Seeking Forgiveness',
  },
  {
    id: '10',
    arabic: 'سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ',
    transliteration: 'Subhanaka inni kuntu min az-zalimin',
    translation: 'Glory be to You, indeed I have been among the wrongdoers',
    source: 'Quran 21:87',
    category: 'Seeking Forgiveness',
  },
  {
    id: '11',
    arabic: 'رَبِّ إِنِّي ظَلَمْتُ نَفْسِي فَاغْفِرْ لِي',
    transliteration: 'Rabbi inni zalamtu nafsi faghfir li',
    translation: 'My Lord, I have wronged myself, so forgive me',
    source: 'Quran 28:16',
    category: 'Seeking Forgiveness',
  },

  // Before Sleep (2)
  {
    id: '12',
    arabic: 'اللَّهُمَّ بِاسْمِكَ أَمُوتُ وَأَحْيَا',
    transliteration: 'Allahumma bisumika amutu wa ahya',
    translation: 'O Allah, with Your name I die and I live',
    source: 'Sahih Bukhari 6625',
    category: 'Before Sleep',
  },
  {
    id: '13',
    arabic: 'الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَكَفَانَا وَآوَانَا',
    transliteration: 'Alhamdu lillahi allathi at\'amana wa saqana wa kafana wa awana',
    translation: 'Praise be to Allah who has fed us, given us to drink, sufficed us, and provided us shelter',
    source: 'Sahih Muslim 2715',
    category: 'Before Sleep',
  },

  // After Prayer (2)
  {
    id: '14',
    arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ',
    transliteration: 'Subhanallahi wa bihamdihi, subhanallahi al-\'azim',
    translation: 'Glory and praise be to Allah, Glory be to Allah, the Mighty',
    source: 'Sahih Muslim 591',
    category: 'After Prayer',
  },
  {
    id: '15',
    arabic: 'اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    transliteration: 'Allahumma anta as-salam wa minka as-salam tabarakta ya dhal-jalali wa\'l-ikram',
    translation: 'O Allah, You are Peace and from You is peace, blessed are You O Possessor of Majesty and Honor',
    source: 'Sahih Muslim 591',
    category: 'After Prayer',
  },

  // General/All (spread across)
  {
    id: '16',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    transliteration: 'Rabbana atina fi ad-dunya hasanah wa fi al-akhirati hasanah wa qina \'adhaba an-nar',
    translation: 'Our Lord, give us good in this world and good in the hereafter, and save us from the punishment of the Fire',
    source: 'Quran 2:201',
    category: 'All',
  },
];

const CATEGORIES = [
  'All',
  'Anxiety & Overthinking',
  'Resisting Desires',
  'Seeking Forgiveness',
  'Strength & Discipline',
  'Before Sleep',
  'After Prayer',
  'Bookmarked',
];

export default memo(function DuasScreen(): React.JSX.Element {
  const navigation = useNavigation();
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>([]);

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
    subtitle: {
      fontSize: 14,
      color: '#8a7d5a',
    },
    categoriesContainer: {
      paddingBottom: spacing.lg,
      gap: spacing.sm,
    },
    categoryChip: {
      borderWidth: 1,
      borderColor: '#2a2710',
      backgroundColor: '#0f0f0f',
      borderRadius: radius.full,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      marginRight: spacing.md,
    },
    categoryChipSelected: {
      backgroundColor: '#1e4a37',
      borderColor: '#2d6a4f',
      borderWidth: 2,
    },
    categoryChipText: {
      fontSize: 12,
      fontWeight: '600',
      color: '#8a7d5a',
    },
    categoryChipTextSelected: {
      color: '#f0e6c8',
    },
    duaCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.xl,
    },
    arabic: {
      fontSize: 20,
      fontWeight: '600',
      color: '#f0e6c8',
      textAlign: 'right',
      marginBottom: spacing.lg,
      lineHeight: 32,
    },
    transliteration: {
      fontSize: 13,
      color: '#8a7d5a',
      fontStyle: 'italic',
      marginBottom: spacing.md,
    },
    translation: {
      fontSize: 14,
      color: '#f0e6c8',
      lineHeight: 22,
      marginBottom: spacing.lg,
    },
    duaFooter: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: spacing.lg,
      borderTopWidth: 1,
      borderTopColor: '#2a2710',
    },
    source: {
      fontSize: 12,
      color: '#2d6a4f',
      fontWeight: '500',
    },
    bookmarkIcon: {
      fontSize: 20,
    },
    emptyState: {
      padding: spacing.xl,
      alignItems: 'center',
    },
    emptyStateText: {
      fontSize: 14,
      color: '#8a7d5a',
    },
  });

  // Load bookmarks on mount
  useEffect(() => {
    const loadBookmarks = async () => {
      try {
        const saved = await AsyncStorage.getItem('bookmarked_duas');
        if (saved) {
          setBookmarkedIds(JSON.parse(saved));
        }
      } catch (error) {
        console.error('Error loading bookmarks:', error);
      }
    };
    loadBookmarks();
  }, []);

  // Save bookmarks whenever they change
  useEffect(() => {
    const saveBookmarks = async () => {
      try {
        await AsyncStorage.setItem('bookmarked_duas', JSON.stringify(bookmarkedIds));
      } catch (error) {
        console.error('Error saving bookmarks:', error);
      }
    };
    saveBookmarks();
  }, [bookmarkedIds]);

  const filteredDuas = useMemo(() => {
    if (selectedCategory === 'Bookmarked') {
      return DUAS_DATA.filter((dua) => bookmarkedIds.includes(dua.id));
    }
    if (selectedCategory === 'All') {
      return DUAS_DATA;
    }
    return DUAS_DATA.filter((dua) => dua.category === selectedCategory);
  }, [selectedCategory, bookmarkedIds]);

  const handleToggleBookmark = useCallback((duaId: string) => {
    setBookmarkedIds((prev) => {
      if (prev.includes(duaId)) {
        return prev.filter((id) => id !== duaId);
      }
      return [...prev, duaId];
    });
  }, []);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.headerBackButton} onPress={() => navigation.goBack()} activeOpacity={0.8}>
            <Ionicons name="chevron-back" size={20} color={'#f0e6c8'} />
            <Text style={styles.headerBackText}>Back</Text>
          </TouchableOpacity>
          <View style={styles.headerTitleContainer}>
            <Text style={styles.taqwaLabel}>TAQWA</Text>
            <Text style={styles.title}>Duas</Text>
          </View>
          <View style={{ width: 32 }} />
        </View>
        {/* Category chips - horizontal scroll */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesContainer}
          scrollEventThrottle={16}
        >
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryChip,
                selectedCategory === category && styles.categoryChipSelected,
              ]}
              onPress={() => setSelectedCategory(category)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  selectedCategory === category && styles.categoryChipTextSelected,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Duas list */}
        {filteredDuas.length > 0 ? (
          filteredDuas.map((dua) => (
            <View key={dua.id} style={styles.duaCard}>
              {/* Arabic text - right aligned */}
              <Text style={styles.arabic}>{dua.arabic}</Text>

              {/* Transliteration */}
              <Text style={styles.transliteration}>{dua.transliteration}</Text>

              {/* Translation */}
              <Text style={styles.translation}>{dua.translation}</Text>

              {/* Footer: Source & Bookmark button */}
              <View style={styles.duaFooter}>
                <Text style={styles.source}>{dua.source}</Text>
                <TouchableOpacity
                  onPress={() => handleToggleBookmark(dua.id)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.bookmarkIcon,
                      {
                        color: bookmarkedIds.includes(dua.id) ? '#2d6a4f' : '#8a7d5a',
                      },
                    ]}
                  >
                    {bookmarkedIds.includes(dua.id) ? '🔖' : '📌'}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        ) : (
          <View style={styles.emptyState}>
            <Text style={styles.emptyStateText}>No duas in this category</Text>
          </View>
        )}

        <View style={{ height: spacing.xl }} />
      </ScrollView>
    </SafeAreaView>
  );
});
