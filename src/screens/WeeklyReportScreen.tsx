import React, { useEffect, useMemo, memo, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { subDays, format, parseISO } from 'date-fns';
import { spacing, radius } from '../theme/colors';
import taqwaStore, { type SinType, type DailyReport } from '../store/taqwaStore';
import BackHeader from '../components/BackHeader';

export default memo(function WeeklyReportScreen(): React.JSX.Element {
  const navigation = useNavigation();
  const [weeklyReportsFromStorage, setWeeklyReportsFromStorage] = useState<Record<string, DailyReport>>({});
  const [weeklyIntentionsFromStorage, setWeeklyIntentionsFromStorage] = useState<Record<string, any>>({});
  const userSins = taqwaStore((s) => s.userSins);
  const reports = taqwaStore((s) => s.reports);
  const getSinProgress = taqwaStore((s) => s.getSinProgress);

  // Load reports and intentions from AsyncStorage on screen focus
  useFocusEffect(
    useCallback(() => {
      const loadDataFromStorage = async () => {
        try {
          const keys = await AsyncStorage.getAllKeys();
          const reportKeys = keys.filter((k) => k.startsWith('report_'));
          const intentionKeys = keys.filter((k) => k.startsWith('intention_'));
          
          // Load reports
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
          
          // Load intentions
          const intentionData = await AsyncStorage.multiGet(intentionKeys);
          const intentionsMap: Record<string, any> = {};
          
          intentionData.forEach(([key, value]) => {
            if (value) {
              try {
                const parsed = JSON.parse(value);
                const date = key.replace('intention_', '');
                intentionsMap[date] = {
                  date,
                  goal: parsed.goal || '',
                  note: parsed.note || '',
                };
              } catch (e) {
                console.error(`Error parsing intention ${key}:`, e);
              }
            }
          });
          
          setWeeklyReportsFromStorage(reportsMap);
          setWeeklyIntentionsFromStorage(intentionsMap);
        } catch (error) {
          console.error('Error loading data from AsyncStorage:', error);
        }
      };
      
      void loadDataFromStorage();
    }, [])
  );

  // Calculate 7-day window (past 7 days)
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const weekStart = subDays(today, 6); // 7 days including today

  // Get reports for this week (use AsyncStorage data first, fall back to store)
  const weeklyReports = useMemo(() => {
    const result: Record<string, any> = {};
    for (let i = 0; i < 7; i++) {
      const date = subDays(today, 6 - i);
      const dateStr = date.toISOString().split('T')[0];
      result[dateStr] = weeklyReportsFromStorage[dateStr] || reports[dateStr] || null;
    }
    return result;
  }, [reports, today, weeklyReportsFromStorage]);

  // Calculate weekly statistics
  const weeklyStats = useMemo(() => {
    const sinStats: Record<string, { avoided: number; total: number }> = {};

    // Initialize sin stats
    userSins.forEach((sin) => {
      sinStats[sin] = { avoided: 0, total: 0 };
    });

    // Count avoided/failed for each sin
    Object.values(weeklyReports).forEach((report) => {
      if (!report) return;
      
      userSins.forEach((sin) => {
        if (report.checkedSins.includes(sin) || report.failedSins.includes(sin)) {
          sinStats[sin].total++;
          if (report.checkedSins.includes(sin)) {
            sinStats[sin].avoided++;
          }
        }
      });
    });

    return sinStats;
  }, [weeklyReports, userSins]);

  // Calculate weekly Taqwa score (average percentage across all sins)
  const weeklyTaqwaScore = useMemo(() => {
    if (userSins.length === 0) return 0;

    const percentages = userSins.map((sin) => {
      const stat = weeklyStats[sin];
      if (stat.total === 0) return 0;
      return (stat.avoided / stat.total) * 100;
    });

    return Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length);
  }, [weeklyStats, userSins]);

  // Find best day (day with most sins avoided)
  const bestDay = useMemo(() => {
    let maxAvoided = 0;
    let bestDate = '';
    let bestDay = '';

    Object.entries(weeklyReports).forEach(([dateStr, report]) => {
      if (report && report.checkedSins.length > maxAvoided) {
        maxAvoided = report.checkedSins.length;
        bestDate = dateStr;
        bestDay = format(parseISO(dateStr), 'EEEE');
      }
    });

    return { date: bestDate, day: bestDay, count: maxAvoided };
  }, [weeklyReports]);

  // Get motivational message based on score
  const motivationalMessage = useMemo(() => {
    if (weeklyTaqwaScore < 40) {
      return "Every week is a new chance. Allah's mercy has no limit.";
    } else if (weeklyTaqwaScore < 70) {
      return "You're making progress. Don't stop now.";
    } else {
      return 'MashaAllah. This week you showed real strength.';
    }
  }, [weeklyTaqwaScore]);

  // Get daily notes grouped by date (both morning intentions and evening reports, sorted newest to oldest)
  const dailyNotes = useMemo(() => {
    const notesByDate: Record<string, { morning?: string; evening?: string }> = {};
    
    // Add evening report notes
    Object.entries(weeklyReports).forEach(([dateStr, report]) => {
      if (report && report.note) {
        if (!notesByDate[dateStr]) {
          notesByDate[dateStr] = {};
        }
        notesByDate[dateStr].evening = report.note;
      }
    });
    
    // Add morning intention notes
    Object.entries(weeklyIntentionsFromStorage).forEach(([dateStr, intention]) => {
      if (intention && intention.note) {
        if (!notesByDate[dateStr]) {
          notesByDate[dateStr] = {};
        }
        notesByDate[dateStr].morning = intention.note;
      }
    });
    
    // Convert to array and sort by date (newest first)
    return Object.entries(notesByDate)
      .map(([dateStr, notes]) => ({
        date: dateStr,
        dateDisplay: format(parseISO(dateStr), 'MMM d, yyyy'),
        morning: notes.morning,
        evening: notes.evening,
      }))
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  }, [weeklyReports, weeklyIntentionsFromStorage]);

  const dateRangeString = `${format(weekStart, 'MMM d')} - ${format(today, 'MMM d, yyyy')}`;

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#0a0a0a',
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
    },
    weekHeader: {
      marginBottom: spacing.xl,
    },
    weekTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: '#f0e6c8',
    },
    scoreCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.xl,
      alignItems: 'center',
    },
    scoreLabel: {
      fontSize: 14,
      color: '#8a7d5a',
      marginBottom: spacing.md,
    },
    scoreValue: {
      fontSize: 48,
      fontWeight: 'bold',
      color: '#f0e6c8',
      marginBottom: spacing.lg,
    },
    scoreBar: {
      width: '100%',
      height: 12,
      backgroundColor: '#2a2710',
      borderRadius: radius.full,
      overflow: 'hidden',
    },
    scoreBarFill: {
      height: '100%',
      backgroundColor: '#2d6a4f',
    },
    sinSection: {
      marginBottom: spacing.xl,
    },
    sinSectionTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#f0e6c8',
      marginBottom: spacing.md,
    },
    sinCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    sinHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    sinName: {
      fontSize: 14,
      fontWeight: '600',
      color: '#f0e6c8',
      flex: 1,
    },
    sinDays: {
      fontSize: 12,
      color: '#2d6a4f',
      fontWeight: '600',
    },
    progressBar: {
      height: 8,
      backgroundColor: '#2a2710',
      borderRadius: radius.full,
      overflow: 'hidden',
    },
    progressBarFill: {
      height: '100%',
      backgroundColor: '#2d6a4f',
    },
    bestDayCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.xl,
      alignItems: 'center',
    },
    bestDayLabel: {
      fontSize: 12,
      color: '#8a7d5a',
      marginBottom: spacing.sm,
    },
    bestDayValue: {
      fontSize: 24,
      fontWeight: 'bold',
      color: '#f0e6c8',
      marginBottom: spacing.md,
    },
    bestDaySubtext: {
      fontSize: 12,
      color: '#8a7d5a',
    },
    motivationCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.xl,
      alignItems: 'center',
    },
    motivationText: {
      fontSize: 16,
      color: '#f0e6c8',
      fontStyle: 'italic',
      textAlign: 'center',
      lineHeight: 24,
    },
    notesSection: {
      marginBottom: spacing.xl,
    },
    notesSectionTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#f0e6c8',
      marginBottom: spacing.md,
    },
    noteCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    noteDate: {
      fontSize: 14,
      color: '#f0e6c8',
      fontWeight: '700',
      marginBottom: spacing.md,
    },
    noteContent: {
      marginBottom: 0,
    },
    noteType: {
      fontSize: 12,
      fontWeight: '600',
      marginBottom: spacing.sm,
    },
    noteText: {
      fontSize: 14,
      color: '#f0e6c8',
      lineHeight: 20,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <BackHeader title="Weekly Report" onBack={() => navigation.goBack()} />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {/* Week Header */}
        <View style={styles.weekHeader}>
          <Text style={styles.weekTitle}>Week of {dateRangeString}</Text>
        </View>

        {/* Weekly Taqwa Score */}
        <View style={styles.scoreCard}>
          <Text style={styles.scoreLabel}>Weekly Taqwa Score</Text>
          <Text style={styles.scoreValue}>{weeklyTaqwaScore}%</Text>
          <View style={styles.scoreBar}>
            <View
              style={[
                styles.scoreBarFill,
                { width: `${Math.min(weeklyTaqwaScore, 100)}%` },
              ]}
            />
          </View>
        </View>

        {/* Sin Progress */}
        {userSins.length > 0 && (
          <View style={styles.sinSection}>
            <Text style={styles.sinSectionTitle}>Your Progress This Week</Text>
            {userSins.map((sin) => {
              const stat = weeklyStats[sin];
              const percentage = stat.total > 0 ? (stat.avoided / stat.total) * 100 : 0;
              return (
                <View key={sin} style={styles.sinCard}>
                  <View style={styles.sinHeader}>
                    <Text style={styles.sinName}>{sin}</Text>
                    <Text style={styles.sinDays}>
                      {stat.avoided} / {stat.total > 0 ? stat.total : '0'} days
                    </Text>
                  </View>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressBarFill,
                        { width: `${Math.min(percentage, 100)}%` },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Best Day */}
        {bestDay.day && (
          <View style={styles.bestDayCard}>
            <Text style={styles.bestDayLabel}>Your Best Day</Text>
            <Text style={styles.bestDayValue}>{bestDay.day}</Text>
            <Text style={styles.bestDaySubtext}>
              You avoided {bestDay.count} sin{bestDay.count !== 1 ? 's' : ''} on this day
            </Text>
          </View>
        )}

        {/* Motivational Message */}
        <View style={styles.motivationCard}>
          <Text style={styles.motivationText}>{motivationalMessage}</Text>
        </View>

        {/* Daily Notes */}
        {dailyNotes.length > 0 && (
          <View style={styles.notesSection}>
            <Text style={styles.notesSectionTitle}>Your Notes This Week</Text>
            {dailyNotes.map((item, index) => (
              <View key={index} style={styles.noteCard}>
                <Text style={styles.noteDate}>{item.dateDisplay}</Text>
                
                {/* Morning Note */}
                {item.morning && (
                  <View style={styles.noteContent}>
                    <Text style={[styles.noteType, { color: '#f0a500' }]}>🌅 Morning</Text>
                    <Text style={styles.noteText}>"{item.morning}"</Text>
                  </View>
                )}
                
                {/* Evening Note */}
                {item.evening && (
                  <View style={[styles.noteContent, item.morning && { marginTop: spacing.md, paddingTop: spacing.md, borderTopWidth: 1, borderTopColor: '#2a2710' }]}>
                    <Text style={[styles.noteType, { color: '#2d6a4f' }]}>🌙 Evening</Text>
                    <Text style={styles.noteText}>"{item.evening}"</Text>
                  </View>
                )}
              </View>
            ))}
          </View>
        )}

        <View style={{ height: spacing.lg }} />
      </ScrollView>
    </SafeAreaView>
  );
});
