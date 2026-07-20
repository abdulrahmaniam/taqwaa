import React, { forwardRef } from 'react';
import { View, Text, StyleSheet } from 'react-native';

interface StreakShareCardProps {
  streak: number;
  taqwaScore: number;
}

// Forward ref for ViewShot capture
export const StreakShareCard = forwardRef<View, StreakShareCardProps>(
  ({ streak, taqwaScore }, ref) => {
    const styles = StyleSheet.create({
      container: {
        width: 600,
        height: 800,
        backgroundColor: '#0a0a0a',
        borderWidth: 1,
        borderColor: '#2d6a4f',
        padding: 32,
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      },
      content: {
        width: '100%',
        alignItems: 'center',
      },
      titleSection: {
        alignItems: 'center',
        marginBottom: 32,
      },
      appName: {
        fontSize: 18,
        fontWeight: '700',
        color: '#2d6a4f',
        letterSpacing: 2,
        textTransform: 'uppercase',
        marginBottom: 8,
      },
      subtitle: {
        fontSize: 11,
        color: '#8a7d5a',
      },
      divider: {
        width: '100%',
        height: 1,
        backgroundColor: '#2a2710',
        marginVertical: 24,
      },
      streakSection: {
        alignItems: 'center',
        marginBottom: 32,
      },
      streakNumber: {
        fontSize: 80,
        fontWeight: '700',
        color: '#f0e6c8',
        lineHeight: 80,
        marginBottom: 8,
      },
      streakLabel: {
        fontSize: 13,
        color: '#8a7d5a',
        textAlign: 'center',
      },
      scoreSection: {
        alignItems: 'center',
        marginBottom: 24,
      },
      scoreText: {
        fontSize: 14,
        fontWeight: '600',
        color: '#2d6a4f',
        marginBottom: 12,
      },
      progressBarContainer: {
        width: '100%',
        maxWidth: 300,
        height: 4,
        backgroundColor: '#1e1c12',
        borderRadius: 2,
        overflow: 'hidden',
        marginBottom: 12,
      },
      progressBarFill: {
        height: '100%',
        backgroundColor: '#2d6a4f',
      },
      scorePercentage: {
        fontSize: 12,
        color: '#2d6a4f',
        fontWeight: '600',
      },
      quoteSection: {
        alignItems: 'center',
        marginBottom: 24,
      },
      quote: {
        fontSize: 12,
        color: '#8a7d5a',
        fontStyle: 'italic',
        textAlign: 'center',
        marginBottom: 8,
      },
      source: {
        fontSize: 11,
        color: '#2d6a4f',
        textAlign: 'center',
      },
      websiteSection: {
        alignItems: 'center',
      },
      website: {
        fontSize: 10,
        color: '#2d6a4f',
        textTransform: 'uppercase',
        letterSpacing: 1,
        textAlign: 'center',
      },
    });

    const progressPercentage = (taqwaScore / 100) * 100;

    return (
      <View ref={ref} style={styles.container}>
        <View style={styles.content}>
          {/* Title Section */}
          <View style={styles.titleSection}>
            <Text style={styles.appName}>TAQWA</Text>
            <Text style={styles.subtitle}>Peace Projection</Text>
          </View>

          <View style={styles.divider} />

          {/* Streak Section */}
          <View style={styles.streakSection}>
            <Text style={styles.streakNumber}>{streak}</Text>
            <Text style={styles.streakLabel}>days of fighting back</Text>
          </View>

          {/* Taqwa Score Section */}
          <View style={styles.scoreSection}>
            <Text style={styles.scoreText}>Taqwa Score: {taqwaScore}%</Text>
            <View style={styles.progressBarContainer}>
              <View
                style={[
                  styles.progressBarFill,
                  { width: `${progressPercentage}%` },
                ]}
              />
            </View>
            <Text style={styles.scorePercentage}>{taqwaScore}%</Text>
          </View>

          <View style={styles.divider} />

          {/* Quote Section */}
          <View style={styles.quoteSection}>
            <Text style={styles.quote}>"And whoever strives,</Text>
            <Text style={styles.quote}>strives for himself"</Text>
            <Text style={styles.source}>Quran 29:6</Text>
          </View>

          <View style={styles.divider} />

          {/* Website Section */}
          <View style={styles.websiteSection}>
            <Text style={styles.website}>peaceprojection.</Text>
            <Text style={styles.website}>netlify.app</Text>
          </View>
        </View>
      </View>
    );
  }
);

StreakShareCard.displayName = 'StreakShareCard';
