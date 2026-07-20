import React, { useCallback, useState, useMemo, memo, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  FlatList,
  ListRenderItemInfo,
  Modal,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { format, parseISO } from 'date-fns';
import { spacing, radius } from '../theme/colors';
import taqwaStore, { type DailyReport, type SinType } from '../store/taqwaStore';
import { getAyatForSin, getRotatedSin } from '../services/ayatHadithService';

export default memo(function StatusTab(): React.JSX.Element {
  const navigation = useNavigation<any>();
  const [historyModalVisible, setHistoryModalVisible] = useState(false);
  const [localReports, setLocalReports] = useState<Record<string, DailyReport>>({});
  const [localTaqwaScore, setLocalTaqwaScore] = useState(0);
  const [localSinProgress, setLocalSinProgress] = useState<Record<string, number>>({});
  const [localStreak, setLocalStreak] = useState(0);
  
  const streak = taqwaStore((s) => s.getStreakDays());
  const getTaqwaScore = taqwaStore((s) => s.getTaqwaScore());
  const getSinProgress = taqwaStore((s) => s.getSinProgress);
  const userSins = taqwaStore((s) => s.userSins);
  const streakStartDate = taqwaStore((s) => s.streakStartDate);
  const storeReports = taqwaStore((s) => s.reports);

  // Load reports from AsyncStorage on focus
  useFocusEffect(
    useCallback(() => {
      const loadReportsFromStorage = async () => {
        try {
          const keys = await AsyncStorage.getAllKeys();
          const reportKeys = keys.filter((k) => k.startsWith('report_'));
          
          if (reportKeys.length === 0) {
            setLocalReports({});
            setLocalTaqwaScore(0);
            setLocalSinProgress({});
            setLocalStreak(0);
            return;
          }
          
          const reportData = await AsyncStorage.multiGet(reportKeys);
          const reportsMap: Record<string, DailyReport> = {};
          
          reportData.forEach(([key, value]) => {
            if (value) {
              try {
                const parsed = JSON.parse(value);
                const date = key.replace('report_', '');
                reportsMap[date] = {
                  date,
                  checkedSins: parsed.checkedSins || [],
                  failedSins: parsed.failedSins || [],
                  note: parsed.note || '',
                };
              } catch (e) {
                console.error(`Error parsing report ${key}:`, e);
              }
            }
          });
          
          setLocalReports(reportsMap);
          
          // Recalculate Taqwa Score
          if (userSins.length > 0) {
            let totalAvoided = 0;
            Object.values(reportsMap).forEach((report) => {
              totalAvoided += report.checkedSins.length;
            });
            const maxPossible = userSins.length * reportKeys.length;
            const score = maxPossible > 0 ? Math.round((totalAvoided / maxPossible) * 100) : 0;
            setLocalTaqwaScore(score);
          }
          
          // Recalculate sin progress
          const sinProgressMap: Record<string, number> = {};
          userSins.forEach((sin) => {
            const avoidedDays = Object.values(reportsMap).filter((r) => r.checkedSins.includes(sin)).length;
            const progressPercent = reportKeys.length > 0 ? Math.round((avoidedDays / reportKeys.length) * 100) : 0;
            sinProgressMap[sin] = progressPercent;
          });
          setLocalSinProgress(sinProgressMap);
          
          // Calculate streak (consecutive days with reports from today backwards)
          const today = new Date();
          let streakCount = 0;
          let currentDate = new Date(today);
          
          while (true) {
            const dateStr = currentDate.toISOString().split('T')[0];
            if (reportsMap[dateStr]) {
              streakCount++;
              currentDate.setDate(currentDate.getDate() - 1);
            } else {
              break;
            }
          }
          setLocalStreak(streakCount);
        } catch (error) {
          console.error('Error loading reports from AsyncStorage:', error);
        }
      };
      
      void loadReportsFromStorage();
    }, [userSins])
  );

  // Memoize expensive calculations
  const taqwaScore = useMemo(() => localTaqwaScore, [localTaqwaScore]);
  const taqwaScorePercent = useMemo(() => taqwaScore, [taqwaScore]);

  // Get all reports sorted by date (newest first) - memoized to avoid re-sorting
  const sortedReports = useMemo(
    () => Object.values(localReports)
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()),
    [localReports]
  );

  // Get daily reminder based on date
  const dailyReminder = useMemo(() => {
    const dayOfMonth = new Date().getDate();
    const rotatedSin = getRotatedSin(userSins, dayOfMonth);
    return getAyatForSin(rotatedSin, dayOfMonth);
  }, [userSins]);

  const handleViewHistory = (): void => {
    setHistoryModalVisible(true);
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
  streakSection: {
    backgroundColor: 'rgba(45,106,79,0.15)',
    borderWidth: 1,
    borderColor: '#2d6a4f',
    borderRadius: radius.lg,
    padding: spacing.xl,
    marginBottom: spacing.xl,
    alignItems: 'center',
  },
  streakNumber: {
    fontSize: 56,
    fontWeight: 'bold',
    color: '#2d6a4f',
    marginBottom: spacing.sm,
  },
  streakLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#2d6a4f',
    marginBottom: spacing.xs,
  },
  streakDate: {
    fontSize: 12,
    color: '#8a7d5a',
  },
  scoreSection: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  scoreCircle: {
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  scoreNumber: {
    fontSize: 42,
    fontWeight: 'bold',
    color: '#2d6a4f',
    marginBottom: spacing.sm,
  },
  scoreLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f0e6c8',
  },
  scoreBar: {
    height: 12,
    backgroundColor: '#141407',
    borderRadius: radius.full,
    overflow: 'hidden',
  },
  scoreBarFill: {
    height: '100%',
    backgroundColor: '#2d6a4f',
  },
  reminderCard: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.lg,
    padding: spacing.lg,
    marginBottom: spacing.xl,
  },
  reminderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.md,
  },
  reminderLabel: {
    fontSize: 15,
    fontWeight: '700',
    color: '#2d6a4f',
  },
  reminderBadge: {
    backgroundColor: '#2d6a4f',
    borderRadius: 20,
    paddingVertical: 4,
    paddingHorizontal: spacing.md,
  },
  reminderBadgeText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#f0e6c8',
  },
  reminderArabicContainer: {
    marginVertical: spacing.md,
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.md,
    backgroundColor: '#0a0a0a',
    borderRadius: radius.md,
    minHeight: 60,
    justifyContent: 'center',
  },
  reminderArabicText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#f0e6c8',
    textAlign: 'right',
    lineHeight: 24,
  },
  reminderText: {
    fontSize: 14,
    color: '#f0e6c8',
    lineHeight: 22,
    fontStyle: 'italic',
    marginBottom: spacing.md,
  },
  reminderSource: {
    fontSize: 11,
    color: '#8a7d5a',
  },
  sinProgressSection: {
    marginBottom: spacing.xl,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#f0e6c8',
    marginBottom: spacing.md,
  },
  sinProgressCard: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.md,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  sinProgressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.sm,
  },
  sinProgressTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#f0e6c8',
    flex: 1,
  },
  sinProgressPercent: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2d6a4f',
  },
  progressBar: {
    height: 8,
    backgroundColor: '#141407',
    borderRadius: radius.full,
    overflow: 'hidden',
    marginBottom: spacing.xs,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#2d6a4f',
  },
  progressSubtext: {
    fontSize: 11,
    color: '#8a7d5a',
  },
  emptyText: {
    fontSize: 13,
    color: '#8a7d5a',
    textAlign: 'center',
    padding: spacing.lg,
  },
  journeySection: {
    marginBottom: spacing.xl,
  },
  journeyCard: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.md,
    padding: spacing.lg,
  },
  journeyText: {
    fontSize: 14,
    color: '#f0e6c8',
    lineHeight: 22,
    marginBottom: spacing.md,
  },
  journeyBold: {
    fontWeight: 'bold',
    color: '#2d6a4f',
  },
  journeyProjection: {
    fontSize: 13,
    color: '#8a7d5a',
    fontStyle: 'italic',
    lineHeight: 20,
  },
  historyButton: {
    backgroundColor: '#2d6a4f',
    paddingVertical: spacing.md,
    paddingHorizontal: spacing.lg,
    borderRadius: radius.md,
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  historyButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0a0a0a',
  },
  modalHeader: {
    marginBottom: spacing.xl,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  modalHeaderBackButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    paddingLeft: 0,
    paddingRight: spacing.md,
  },
  modalHeaderTitleContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalTaqwaLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#2d6a4f',
    marginBottom: spacing.xs,
  },
  modalHeaderBackText: {
    color: '#f0e6c8',
    fontSize: 15,
    fontWeight: '600',
    marginLeft: 2,
  },
  modalTitle: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f0e6c8',
  },
  historyListContent: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.lg,
  },
  reportItem: {
    backgroundColor: '#0f0f0f',
    borderWidth: 1,
    borderColor: '#2a2710',
    borderRadius: radius.md,
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  reportDate: {
    backgroundColor: '#141407',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: '#1e1c12',
  },
  reportDateText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#8a7d5a',
  },
  reportContent: {
    padding: spacing.md,
  },
  sinGroup: {
    marginBottom: spacing.md,
  },
  sinGroupLabel: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#f0e6c8',
    marginBottom: spacing.xs,
  },
  sinItem: {
    fontSize: 12,
    color: '#8a7d5a',
    marginLeft: spacing.md,
    lineHeight: 18,
  },
  reportNote: {
    fontSize: 12,
    color: '#8a7d5a',
    fontStyle: 'italic',
    lineHeight: 18,
  },
  emptyHistoryContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
  },
  emptyHistoryText: {
    fontSize: 14,
    color: '#8a7d5a',
    textAlign: 'center',
    lineHeight: 22,
  },
});

  const renderReportItem = ({ item }: ListRenderItemInfo<DailyReport>): React.JSX.Element => (
    <View style={styles.reportItem}>
      <View style={styles.reportDate}>
        <Text style={styles.reportDateText}>
          {format(parseISO(item.date), 'MMM d, yyyy')}
        </Text>
      </View>

      <View style={styles.reportContent}>
        {item.checkedSins.length > 0 && (
          <View style={styles.sinGroup}>
            <Text style={styles.sinGroupLabel}>✅ Avoided:</Text>
            {item.checkedSins.map((sin) => (
              <Text key={sin} style={styles.sinItem}>
                • {sin}
              </Text>
            ))}
          </View>
        )}

        {item.failedSins.length > 0 && (
          <View style={styles.sinGroup}>
            <Text style={styles.sinGroupLabel}>❌ Struggled with:</Text>
            {item.failedSins.map((sin) => (
              <Text key={sin} style={styles.sinItem}>
                • {sin}
              </Text>
            ))}
          </View>
        )}

        {item.note && <Text style={styles.reportNote}>"{item.note}"</Text>}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#0a0a0a' }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Streak */}
      

        {/* Taqwa Score */}
        <View style={styles.scoreSection}>
          <View style={styles.scoreCircle}>
            <Text style={styles.scoreNumber}>{taqwaScorePercent}%</Text>
            <Text style={styles.scoreLabel}>Taqwa Score</Text>
          </View>
          <View style={styles.scoreBar}>
            <View
              style={[
                styles.scoreBarFill,
                { width: `${Math.min(taqwaScorePercent, 100)}%` },
              ]}
            />
          </View>
        </View>

        {/* Daily Reminder */}
        {dailyReminder && (
          <View style={styles.reminderCard}>
            <View style={styles.reminderHeader}>
              <Text style={[styles.reminderLabel, { color: '#2d6a4f' }]}>Daily Reminder 🌙</Text>
              <View style={[styles.reminderBadge, { backgroundColor: '#2d6a4f' }]}>
                <Text style={[styles.reminderBadgeText, { color: '#f0e6c8' }]}>{dailyReminder.category}</Text>
              </View>
            </View>

            {/* Arabic */}
            <View style={styles.reminderArabicContainer}>
              <Text style={[styles.reminderArabicText, { color: '#f0e6c8' }]}>{dailyReminder.arabic}</Text>
            </View>

            {/* English Translation */}
            <Text style={[styles.reminderText, { color: '#f0e6c8' }]}>"{dailyReminder.english}"</Text>
            <Text style={[styles.reminderSource, { color: '#8a7d5a' }]}>- {dailyReminder.source}</Text>
          </View>
        )}

        {/* Sin Progress */}
        <View style={styles.sinProgressSection}>
          <Text style={styles.sectionTitle}>Your Progress</Text>
          {userSins.length > 0 ? (
            userSins.map((sin) => {
              const progress = localSinProgress[sin] || 0;
              return (
                <View key={sin} style={styles.sinProgressCard}>
                  <View style={styles.sinProgressHeader}>
                    <Text style={styles.sinProgressTitle}>{sin}</Text>
                    <Text style={styles.sinProgressPercent}>{progress}%</Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${Math.min(progress, 100)}%` },
                      ]}
                    />
                  </View>
                  {progress > 0 && (
                    <Text style={styles.progressSubtext}>
                      {Object.values(localReports).filter((r) => r.checkedSins.includes(sin)).length} days
                      avoided
                    </Text>
                  )}
                </View>
              );
            })
          ) : (
            <Text style={styles.emptyText}>Complete onboarding to see your progress</Text>
          )}
        </View>

        {/* Journey Summary */}
        <View style={styles.journeySection}>
          <Text style={styles.sectionTitle}>Your Journey</Text>
          {streakStartDate && (
            <View style={styles.journeyCard}>
              <Text style={styles.journeyText}>
                You started on <Text style={styles.journeyBold}>{format(parseISO(streakStartDate), 'MMMM d, yyyy')}</Text> with a Taqwa Score of{' '}
                <Text style={styles.journeyBold}>0%</Text>
              </Text>
              <Text style={styles.journeyText}>
                Today your Taqwa Score is <Text style={styles.journeyBold}>{taqwaScorePercent}%</Text>
              </Text>
              <Text style={styles.journeyProjection}>
                Keep going at this pace, and your growth will compound. Every report you submit
                strengthens your resolve.
              </Text>
            </View>
          )}
        </View>

        {/* Share My Streak Button */}
         <TouchableOpacity 
          style={styles.historyButton} 
          onPress={() => navigation.navigate('StreakShare' as never)} 
          activeOpacity={0.8}
        >
          <Text style={styles.historyButtonText}>Share My Streak</Text>
        </TouchableOpacity> 

        {/* View Weekly Report Button */}
        <TouchableOpacity 
          style={styles.historyButton} 
          onPress={() => navigation.navigate('WeeklyReport')} 
          activeOpacity={0.8}
        >
          <Text style={styles.historyButtonText}>View Weekly Report</Text>
        </TouchableOpacity>

        {/* View Daily History Button */}
        <TouchableOpacity style={styles.historyButton} onPress={handleViewHistory} activeOpacity={0.8}>
          <Text style={styles.historyButtonText}>View Daily History</Text>
        </TouchableOpacity>

        <View style={{ height: spacing.lg }} />
      </ScrollView>

      {/* History Modal */}
      <Modal visible={historyModalVisible} animationType="slide" onRequestClose={() => setHistoryModalVisible(false)}>
        <SafeAreaView style={styles.container}>
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <TouchableOpacity style={styles.modalHeaderBackButton} onPress={() => setHistoryModalVisible(false)} activeOpacity={0.8}>
                <Ionicons name="chevron-back" size={20} color={'#f0e6c8'} />
                <Text style={styles.modalHeaderBackText}>Back</Text>
              </TouchableOpacity>
              <View style={styles.modalHeaderTitleContainer}>
                <Text style={styles.modalTaqwaLabel}>TAQWA</Text>
                <Text style={styles.modalTitle}>Daily History</Text>
              </View>
              <View style={{ width: 32 }} />
            </View>

            {sortedReports.length > 0 ? (
              sortedReports.map((report, index) => renderReportItem({ item: report, index, separators: { highlight: () => {}, unhighlight: () => {} } } as ListRenderItemInfo<DailyReport>))
            ) : (
              <View style={styles.emptyHistoryContainer}>
                <Text style={styles.emptyHistoryText}>No reports yet. Start submitting your daily reports!</Text>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
});
