import React, { useRef, useState, memo, RefObject } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Share,
  ActivityIndicator,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import ViewShot from 'react-native-view-shot';
import { spacing, radius } from '../theme/colors';
import { StreakShareCard } from '../components/StreakShareCard';
import taqwaStore from '../store/taqwaStore';
import BackHeader from '../components/BackHeader';
import { useTaqwaToast } from '../components/TaqwaToast';

export default memo(function StreakShareScreen(): React.JSX.Element {
  const navigation = useNavigation();
  const viewShotRef: RefObject<any> = useRef(null);
  const [isCapturing, setIsCapturing] = useState(false);
  const { showToast } = useTaqwaToast();

  const streak = taqwaStore((s) => s.getStreakDays());
  const taqwaScore = taqwaStore((s) => s.getTaqwaScore());

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#0a0a0a',
    },
    scrollContent: {
      paddingHorizontal: 24,
      paddingTop: 24,
      paddingBottom: 24,
    },
    cardContainer: {
      marginBottom: 16,
    },
    cardPreviewRender: {
      position: 'absolute',
      width: 600,
      height: 800,
      opacity: 0,
    },
    previewDisplay: {
      width: '100%',
      aspectRatio: 600 / 800,
      borderRadius: radius.lg,
      overflow: 'hidden',
      borderWidth: 1,
      borderColor: '#2a2710',
      backgroundColor: '#0a0a0a',
      justifyContent: 'center',
      alignItems: 'center',
    },
    shareButton: {
      backgroundColor: '#2d6a4f',
      borderRadius: radius.lg,
      paddingVertical: spacing.lg,
      paddingHorizontal: spacing.xl,
      alignItems: 'center',
      marginBottom: 16,
      minHeight: 56,
      justifyContent: 'center',
      width: '100%',
    },
    shareButtonDisabled: {
      opacity: 0.6,
    },
    shareButtonText: {
      fontSize: 16,
      fontWeight: '700',
      color: '#f0e6c8',
    },
    infoCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
      width: '100%',
    },
    infoTitle: {
      fontSize: 14,
      fontWeight: '600',
      color: '#f0e6c8',
      marginBottom: spacing.md,
    },
    infoText: {
      fontSize: 13,
      color: '#8a7d5a'
    },
  });

  const handleShareStreak = async (): Promise<void> => {
    try {
      setIsCapturing(true);

      if (!viewShotRef.current) {
        showToast('Failed to capture card', 'error');
        return;
      }

      // Capture the card as a temporary file
      const imagePath = await viewShotRef.current.capture();

      if (!imagePath) {
        showToast('Failed to capture streak card', 'error');
        return;
      }

      // Format the share message with dynamic values
      const shareMessage = `🌙 Day ${streak} of fighting back with Taqwa\nTaqwa Score: ${taqwaScore}%\nStreak: ${streak} days\nNo doom scrolling. No haram. Just progress.\nOne day at a time.\nGet the app: peaceprojection.netlify.app`;

      // Share using Share.share with both image and message
      await Share.share({
        url: imagePath,
        message: shareMessage,
        title: 'My Taqwa Streak',
      });
    } catch (error) {
      console.error('Error sharing streak:', error);
      showToast('Failed to share streak', 'error');
    } finally {
      setIsCapturing(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <BackHeader title="Share Your Streak" onBack={() => navigation.goBack()} />

      {/* Scrollable Content */}
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Card Container */}
        <View style={styles.cardContainer} collapsable={false}>
          {/* ViewShot for capturing */}
          <ViewShot
            ref={viewShotRef}
            options={{
              format: 'png',
              quality: 0.95,
              result: 'tmpfile',
            }}
            style={styles.cardPreviewRender}
          >
            <StreakShareCard streak={streak} taqwaScore={taqwaScore} />
          </ViewShot>
          
          {/* Display Preview */}
          <View style={styles.previewDisplay}>
            <StreakShareCard streak={streak} taqwaScore={taqwaScore} />
          </View>
        </View>

        Share Button
        <TouchableOpacity
          style={[styles.shareButton, isCapturing && styles.shareButtonDisabled]}
          onPress={handleShareStreak}
          disabled={isCapturing}
          activeOpacity={0.8}
        >
          {isCapturing ? (
            <ActivityIndicator color="#f0e6c8" />
          ) : (
            <Text style={styles.shareButtonText}>📤 Share My Streak</Text>
          )}
        </TouchableOpacity>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>What will be shared:</Text>
          <Text style={styles.infoText}>
            • Your {streak}-day streak with Taqwa Card{'\n'}
            • Your {taqwaScore}% Taqwa Score{'\n'}
            • Last 7 days activity{'\n'}
            • Motivational message
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
});
