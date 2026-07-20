
import React, { memo, useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  Linking,
  Switch,
  Platform,
  Image,
  TextInput,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { launchImageLibrary } from 'react-native-image-picker';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { format, parseISO } from 'date-fns';
import { spacing, radius } from '../theme/colors';
import taqwaStore from '../store/taqwaStore';
import useStore from '../../useStore';
import { navigationRef } from '../../index';
import { notificationService } from '../services/notificationService';
import { useTaqwaToast } from '../components/TaqwaToast';
import { TaqwaModal } from '../components/TaqwaModal';

type RootStackParamList = {
  Main: undefined;
  Onboarding: undefined;
  Personalize: undefined;
};

function ProfileTab(): React.JSX.Element {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  
  const [morningTime, setMorningTime] = useState<[number, number]>([7, 0]);
  const [eveningTime, setEveningTime] = useState<[number, number]>([20, 0]);
  const [showMorningPicker, setShowMorningPicker] = useState(false);
  const [showEveningPicker, setShowEveningPicker] = useState(false);
  const [prayerAlertEnabled, setPrayerAlertEnabled] = useState(false);
  const [showWelcomeModal, setShowWelcomeModal] = useState(false);
  const [showPrayerModal, setShowPrayerModal] = useState(false);
  const [userName, setUserName] = useState<string>('');
  const [avatar, setAvatar] = useState<string>('');
  const [isEditingName, setIsEditingName] = useState(false);
  const [nameDraft, setNameDraft] = useState('');
  const [confirmingReset, setConfirmingReset] = useState(false);
  const [enabledFeatures, setEnabledFeatures] = useState<string[]>([]);
  const { showToast } = useTaqwaToast();

  const onboardingDate = taqwaStore((s) => s.onboardingDate);
  const resetProfile = taqwaStore((s) => s.resetProfile);
  const morningReminderEnabled = taqwaStore((s) => s.morningReminderEnabled);
  const eveningReminderEnabled = taqwaStore((s) => s.eveningReminderEnabled);
  const toggleMorningReminder = taqwaStore((s) => s.toggleMorningReminder);
  const toggleEveningReminder = taqwaStore((s) => s.toggleEveningReminder);

  const resetAllStore = useStore((s) => s.resetAll);

  const today = useMemo(() => new Date().toISOString().split('T')[0], []);

  const handleTogglePrayerAlert = useCallback(async (value: boolean): Promise<void> => {
    setPrayerAlertEnabled(value);
    await AsyncStorage.setItem('prayerAlertEnabled', value ? 'true' : 'false');
    
    if (value) {
      // Show welcome message on first enable
      const messageShown = await AsyncStorage.getItem('prayerAlertMessageShown');
      if (messageShown !== 'true') {
        setShowWelcomeModal(true);
        await AsyncStorage.setItem('prayerAlertMessageShown', 'true');
      }
    }
  }, []);

  useEffect(() => {
    const loadTimes = async () => {
      try {
        const morningTimeStr = await AsyncStorage.getItem('notif_morning_time');
        const eveningTimeStr = await AsyncStorage.getItem('notif_evening_time');
        const prayerAlertEnabledStr = await AsyncStorage.getItem('prayerAlertEnabled');
        const userNameStr = await AsyncStorage.getItem('userName');
        const userAvatarStr = await AsyncStorage.getItem('userAvatar');
        
        if (morningTimeStr) {
          setMorningTime(JSON.parse(morningTimeStr));
        }
        if (eveningTimeStr) {
          setEveningTime(JSON.parse(eveningTimeStr));
        }
        if (prayerAlertEnabledStr != null) {
          setPrayerAlertEnabled(prayerAlertEnabledStr === 'true');
        }
        if (userNameStr) {
          setUserName(userNameStr);
          setNameDraft(userNameStr);
        }
        if (userAvatarStr) {
          setAvatar(userAvatarStr);
        }
      } catch (error) {
        console.error('Error loading notification times:', error);
      }
    };
    
    loadTimes();
  }, []);

  useEffect(() => {
    const loadEnabledFeatures = async () => {
      try {
        const featuresStr = await AsyncStorage.getItem('enabledFeatures');
        if (featuresStr) {
          const parsed = JSON.parse(featuresStr);
          if (Array.isArray(parsed)) {
            setEnabledFeatures(parsed);
            return;
          }
        }
      } catch (error) {
        console.error('Error loading enabled features:', error);
      }
      // Set defaults if nothing loaded
      setEnabledFeatures([
        'Tasbeeh Counter',
        'Daily Duas',
        'Prayer Times display',
        'Distraction Blocker at prayer time',
        'Weekly Friday Report',
        'Morning intention reminder',
        'Evening report reminder',
      ]);
    };

    loadEnabledFeatures();
  }, []);

  useFocusEffect(
    useCallback(() => {
      const loadEnabledFeatures = async () => {
        try {
          const featuresStr = await AsyncStorage.getItem('enabledFeatures');
          if (featuresStr) {
            const parsed = JSON.parse(featuresStr);
            if (Array.isArray(parsed)) {
              setEnabledFeatures(parsed);
              return;
            }
          }
        } catch (error) {
          console.error('Error loading enabled features:', error);
        }
        // Set defaults if nothing loaded
        setEnabledFeatures([
          'Tasbeeh Counter',
          'Daily Duas',
          'Prayer Times display',
          'Distraction Blocker at prayer time',
          'Weekly Friday Report',
          'Morning intention reminder',
          'Evening report reminder',
        ]);
      };

      loadEnabledFeatures();
    }, [])
  );

  const handleSaveName = async (): Promise<void> => {
    const value = nameDraft.trim();
    if (!value) {
      showToast('Please enter a name', 'error');
      return;
    }
    setUserName(value);
    await AsyncStorage.setItem('userName', value);
    setIsEditingName(false);
    showToast('Name updated 🌙', 'success');
  };

  const handlePickAvatar = async (): Promise<void> => {
    try {
      launchImageLibrary({
        mediaType: 'photo',
        quality: 0.8,
      }, async (response) => {
        if (response.assets && response.assets[0]?.uri) {
          const uri = response.assets[0].uri;
          if (!uri) return;
          setAvatar(uri);
          await AsyncStorage.setItem('userAvatar', uri);
          showToast('Avatar updated', 'success');
        }
      });
    } catch (_e) {
      showToast('Image picker unavailable on this build', 'info');
    }
  };

  const handleOpenWebsite = (): void => {
    Linking.openURL('https://peaceprojection.netlify.app').catch(() => {});
  };
   const handleOpenforms = (): void => {
    Linking.openURL('https://docs.google.com/forms/d/e/1FAIpQLSda4VU3a3yVoGxYe9rQWdYvyrggnwCW_rtnq6S6HCbqNkb-3w/viewform?usp=publish-editor').catch(() => {});
  };

  const handleResetProfile = async (): Promise<void> => {
    if (!confirmingReset) {
      setConfirmingReset(true);
      showToast('Tap Reset My Profile again to confirm.', 'error');
      return;
    }

    try {
      // Clear all AsyncStorage (includes userName, userAvatar, tasbeeh data, etc.)
      await AsyncStorage.clear();

      // Reset both stores
      resetProfile(); // taqwaStore
      resetAllStore(); // useStore (fitnahs, tasbeeh streaks, reflections)

      // Reset navigation to Onboarding using root navigator
      navigationRef.current?.reset({
        index: 0,
        routes: [{ name: 'Onboarding' as any }],
      });
    } catch (error) {
      console.error('Error resetting profile:', error);
      showToast('Failed to reset profile. Please try again.', 'error');
      setConfirmingReset(false);
    }
  };

  const handleOpenLink = (url: string): void => {
    Linking.openURL(url).catch(() => {});
  };

  const handleMorningTimePicker = (): void => {
    setShowMorningPicker(true);
  };

  const handleMorningTimeChange = async (_event: any, selectedTime?: Date): Promise<void> => {
    setShowMorningPicker(false);
    if (selectedTime) {
      const newTime: [number, number] = [selectedTime.getHours(), selectedTime.getMinutes()];
      setMorningTime(newTime);
      await notificationService.scheduleMorningReminder(newTime[0], newTime[1]);
      console.log(`Morning reminder updated to ${newTime[0]}:${newTime[1].toString().padStart(2, '0')}`);
    }
  };

  const handleEveningTimePicker = (): void => {
    setShowEveningPicker(true);
  };

  const handleEveningTimeChange = async (_event: any, selectedTime?: Date): Promise<void> => {
    setShowEveningPicker(false);
    if (selectedTime) {
      const newTime: [number, number] = [selectedTime.getHours(), selectedTime.getMinutes()];
      setEveningTime(newTime);
      await notificationService.scheduleEveningReminder(newTime[0], newTime[1]);
      console.log(`Evening reminder updated to ${newTime[0]}:${newTime[1].toString().padStart(2, '0')}`);
    }
  };

  const memberSince = onboardingDate
    ? format(parseISO(onboardingDate), 'MMMM d, yyyy')
    : 'Not yet onboarded';

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#0a0a0a',
    },
    scrollContent: {
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.lg,
    },
    identitySection: {
      alignItems: 'center',
      marginBottom: spacing.xl,
      paddingBottom: spacing.xl,
      borderBottomWidth: 1,
      borderBottomColor: '#1e1c12',
    },
    actionButtonsRow: {
      flexDirection: 'row',
      gap: spacing.md,
      width: '100%',
      marginVertical: spacing.md,
    },
    actionButton: {
      flex: 1,
      backgroundColor: '#2d6a4f',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.md,
      borderRadius: radius.md,
      alignItems: 'center',
    },
    actionButtonText: {
      fontSize: 13,
      fontWeight: '600',
      color: '#f0e6c8',
    },
    avatarPlaceholder: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: '#2d6a4f',
      justifyContent: 'center',
      alignItems: 'center',
    },
    avatarWrap: {
      width: 80,
      height: 80,
      marginBottom: spacing.lg,
      position: 'relative',
    },
    avatarImage: {
      width: 80,
      height: 80,
      borderRadius: 40,
    },
    avatarInitial: {
      fontSize: 34,
      fontWeight: '700',
      color: '#f0e6c8',
    },
    cameraBadge: {
      position: 'absolute',
      right: -2,
      bottom: -2,
      width: 24,
      height: 24,
      borderRadius: 12,
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      justifyContent: 'center',
      alignItems: 'center',
    },
    cameraBadgeText: {
      fontSize: 12,
    },
    userLabel: {
      fontSize: 16,
      fontWeight: 'bold',
      color: '#f0e6c8',
      marginBottom: spacing.xs,
    },
    editNameText: {
      fontSize: 12,
      color: '#2d6a4f',
      fontWeight: '600',
      marginBottom: spacing.xs,
    },
    inlineNameEdit: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      marginBottom: spacing.sm,
    },
    nameInput: {
      minWidth: 160,
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      color: '#f0e6c8',
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      fontSize: 14,
    },
    saveNameButton: {
      backgroundColor: '#2d6a4f',
      borderRadius: radius.md,
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
    },
    saveNameText: {
      color: '#0a0a0a',
      fontWeight: '600',
      fontSize: 12,
    },
    memberDate: {
      fontSize: 12,
      color: '#8a7d5a',
      marginBottom: spacing.xs,
    },
    communitySize: {
      fontSize: 12,
      color: '#8a7d5a',
      fontStyle: 'italic',
    },
    personalizeButton: {
      marginTop: spacing.lg,
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2d6a4f',
      borderRadius: radius.md,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.lg,
    },
    personalizeButtonText: {
      fontSize: 13,
      fontWeight: '600',
      color: '#2d6a4f',
    },
    section: {
      marginBottom: spacing.xl,
    },
    sectionTitle: {
      fontSize: 14,
      fontWeight: 'bold',
      color: '#f0e6c8',
      marginBottom: spacing.md,
    },
    dangerTitle: {
      color: '#ff6b6b',
    },
    card: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    cardLabel: {
      fontSize: 11,
      fontWeight: '600',
      color: '#8a7d5a',
      marginBottom: spacing.xs,
    },
    cardText: {
      fontSize: 13,
      color: '#f0e6c8',
      lineHeight: 20,
    },
    linkCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2d6a4f',
      borderRadius: radius.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.md,
      marginBottom: spacing.md,
      alignItems: 'center',
    },
    linkText: {
      fontSize: 13,
      color: '#2d6a4f',
      fontWeight: '500',
    },
    privacyText: {
      fontSize: 13,
      color: '#8a7d5a',
      lineHeight: 20,
    },
    notificationCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    notificationRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    notificationText: {
      flex: 1,
    },
    notificationLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: '#f0e6c8',
      marginBottom: spacing.xs,
    },
    notificationSub: {
      fontSize: 12,
      color: '#8a7d5a',
    },
    timePickerButton: {
      backgroundColor: '#141407',
      borderWidth: 1,
      borderColor: '#2d6a4f',
      borderRadius: radius.md,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      marginTop: spacing.md,
      alignItems: 'center',
    },
    timePickerText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#2d6a4f',
    },
    overlaySettingsButton: {
      backgroundColor: '#141407',
      borderWidth: 1,
      borderColor: '#2d6a4f',
      borderRadius: radius.md,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.md,
      marginTop: spacing.md,
      alignItems: 'center',
    },
    overlaySettingsButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#2d6a4f',
    },
    dangerButton: {
      backgroundColor: '#ff6b6b',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    dangerButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#fff',
    },
    dangerWarning: {
      fontSize: 12,
      color: '#8a7d5a',
      textAlign: 'center',
    },
    freezeSection: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.md,
      padding: spacing.lg,
    },
    freezeLabel: {
      fontSize: 14,
      fontWeight: '600',
      color: '#f0e6c8',
      marginBottom: spacing.md,
    },
    freezeButton: {
      backgroundColor: '#2d6a4f',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    freezeButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#0a0a0a',
    },
    freezeNote: {
      fontSize: 12,
      color: '#8a7d5a',
      lineHeight: 18,
    },
  });

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: '#0a0a0a' }]}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* User Identity */}
        <View style={styles.identitySection}>
          <TouchableOpacity style={styles.avatarWrap} onPress={() => void handlePickAvatar()} activeOpacity={0.8}>
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatarImage} />
            ) : (
              <View style={styles.avatarPlaceholder}>
                <Text style={styles.avatarInitial}>
                  {(userName || 'P').trim().charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={styles.cameraBadge}>
              <Text style={styles.cameraBadgeText}>📷</Text>
            </View>
          </TouchableOpacity>

          {!isEditingName ? (
            <>
              <Text style={styles.userLabel}>{userName || 'Peace Projection Member'}</Text>
              <TouchableOpacity onPress={() => setIsEditingName(true)} activeOpacity={0.8}>
                <Text style={styles.editNameText}>Edit name</Text>
              </TouchableOpacity>
            </>
          ) : (
            <View style={styles.inlineNameEdit}>
              <TextInput
                style={styles.nameInput}
                value={nameDraft}
                onChangeText={setNameDraft}
                placeholder="Your name"
                placeholderTextColor={'#8a7d5a'}
              />
              <TouchableOpacity style={styles.saveNameButton} onPress={() => void handleSaveName()} activeOpacity={0.8}>
                <Text style={styles.saveNameText}>Save</Text>
              </TouchableOpacity>
            </View>
          )}
          <Text style={styles.memberDate}>Member since: {memberSince}</Text>
          <Text style={styles.communitySize}>Part of a growing community</Text>

          <TouchableOpacity
            style={styles.personalizeButton}
            onPress={() => (navigation as any).navigate('Personalize')}
            activeOpacity={0.8}
          >
            <Text style={styles.personalizeButtonText}>Personalize App</Text>
          </TouchableOpacity>
        </View>

        {/* About Taqwa */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>About Taqwa</Text>

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Version</Text>
            <Text style={styles.cardText}>1.02</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.cardLabel}>Mission</Text>
            <Text style={styles.cardText}>
              Taqwa is a Peace Projection initiative to help Muslims worldwide identify and overcome
              the culturalized sins of the modern world. Through self-awareness, tracking, and community support, we aim to empower you to break free from distractions and return to what truly matters. And we truly apriciate every review and feedback if you have any, it helps us a lot to keep improving the app and adding more features that you want in the future. 
              You can reach us by joining our discord server or visiting our website (links below) or by sending us an email at: peaceprojectioninfo@gmail.com

            </Text>
          </View>

          <TouchableOpacity
            style={styles.linkCard}
            onPress={() =>
              handleOpenLink('https://peaceprojection.netlify.app')
            }
            activeOpacity={0.8}
          >
            <Text style={styles.linkText}>Visit Website →</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.linkCard}
            onPress={() =>
              handleOpenLink('https://discord.gg/aQFQ8wx2a6')
            }
            activeOpacity={0.8}
          >
            <Text style={styles.linkText}>Join Discord →</Text>
          </TouchableOpacity>
        </View>

        {/* Data & Privacy */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Data & Privacy</Text>

          <View style={styles.card}>
            <Text style={styles.privacyText}>
              🔒 All your data is stored locally on your device. Nothing is ever sent to any server.
              You have complete control and privacy.
            </Text>
          </View>
        </View>

        {/* Notifications */}
        {(enabledFeatures.includes('Morning intention reminder') || enabledFeatures.includes('Evening report reminder')) && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Notifications</Text>

            {enabledFeatures.includes('Morning intention reminder') && (
            <View style={styles.notificationCard}>
              <View style={styles.notificationRow}>
                <View style={styles.notificationText}>
                <Text style={[styles.notificationLabel, { color: '#f0e6c8' }]}>Morning Intention Reminder</Text>
                  <Text style={styles.notificationSub}>Set your daily intention</Text>
                </View>
                <Switch
                  value={morningReminderEnabled}
                  onValueChange={toggleMorningReminder}
                  trackColor={{ false: '#141407', true: 'rgba(45,106,79,0.15)' }}
                  thumbColor={morningReminderEnabled ? '#2d6a4f' : '#8a7d5a'}
                />
              </View>
              <TouchableOpacity
                style={styles.timePickerButton}
                onPress={handleMorningTimePicker}
                activeOpacity={0.8}
              >
                <Text style={[styles.timePickerText, { color: '#2d6a4f' }]}>
                  {morningTime[0].toString().padStart(2, '0')}:{morningTime[1].toString().padStart(2, '0')} AM
                </Text>
              </TouchableOpacity>

              {showMorningPicker && (
                <DateTimePicker
                  value={new Date(2024, 0, 1, morningTime[0], morningTime[1])}
                  mode="time"
                  is24Hour={false}
                  display="default"
                  onChange={handleMorningTimeChange}
                />
              )}
            </View>
          )}

          {enabledFeatures.includes('Evening report reminder') && (
            <View style={styles.notificationCard}>
              <View style={styles.notificationRow}>
                <View style={styles.notificationText}>
                  <Text style={[styles.notificationLabel, { color: '#f0e6c8' }]}>Evening Report Reminder</Text>
                  <Text style={styles.notificationSub}>Submit your daily report</Text>
                </View>
                <Switch
                  value={eveningReminderEnabled}
                  onValueChange={toggleEveningReminder}
                  trackColor={{ false: '#141407', true: 'rgba(45,106,79,0.15)' }}
                  thumbColor={eveningReminderEnabled ? '#2d6a4f' : '#8a7d5a'}
                />
              </View>
              <TouchableOpacity
                style={styles.timePickerButton}
                onPress={handleEveningTimePicker}
                activeOpacity={0.8}
              >
                <Text style={[styles.timePickerText, { color: '#2d6a4f' }]}>
                  {eveningTime[0] > 12 ? eveningTime[0] - 12 : eveningTime[0]}:{eveningTime[1].toString().padStart(2, '0')} {eveningTime[0] >= 12 ? 'PM' : 'AM'}
                </Text>
              </TouchableOpacity>

              {showEveningPicker && (
                <DateTimePicker
                  value={new Date(2024, 0, 1, eveningTime[0], eveningTime[1])}
                  mode="time"
                  is24Hour={false}
                  display="default"
                  onChange={handleEveningTimeChange}
                />
              )}
            </View>
          )}
        </View>
        )}

        {/* Prayer Time Alert */}
        {/* <View style={styles.section}>
          <Text style={styles.sectionTitle}>Prayer Reminders</Text>

          <View style={styles.notificationCard}>
            <View style={styles.notificationRow}>
              <View style={styles.notificationText}>
                <Text style={[styles.notificationLabel, { color: '#f0e6c8' }]}>Prayer Time Alert</Text>
                <Text style={styles.notificationSub}>
                  Show a reminder message at every prayer time
                </Text>
              </View>
              <Switch
                value={prayerAlertEnabled}
                onValueChange={handleTogglePrayerAlert}
                trackColor={{ false: '#141407', true: 'rgba(45,106,79,0.15)' }}
                thumbColor={prayerAlertEnabled ? '#2d6a4f' : '#8a7d5a'}
              />
            </View>
          </View>
        </View> */}

        {/* Support Mission */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support Our Mission</Text>
          <View style={styles.freezeSection}>
            <Text style={styles.freezeLabel}>Share Thoughts</Text>
            <TouchableOpacity style={styles.freezeButton} onPress={handleOpenforms} activeOpacity={0.8}>
              <Text style={styles.freezeButtonText}>Leave a Review</Text>
            </TouchableOpacity>
            <Text style={styles.freezeNote}>
              Give your Review and thoughts on the application, it helps us a lot to keep improving and adding more features that you want in the future, JazakAllah Khair for your support. 🌙
            </Text>
          </View>
        </View>

        {/* Danger Zone */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, styles.dangerTitle]}>Danger Zone</Text>

          <TouchableOpacity
            style={styles.dangerButton}
            onPress={handleResetProfile}
            activeOpacity={0.8}
          >
            <Text style={styles.dangerButtonText}>Reset My Profile</Text>
          </TouchableOpacity>

          <Text style={styles.dangerWarning}>
            This will delete all your data, reports. You will return to onboarding.
          </Text>
        </View>

        <View style={{ height: spacing.lg }} />
      </ScrollView>

      {/* Welcome Modal for Prayer Alerts */}
      <TaqwaModal
        visible={showWelcomeModal}
        title="From the Peace Projection Team"
        message="Assalamu Alaikum. We truly appreciate your support and your commitment to returning to Allah. We wanted to add a full screen blocker at prayer time but Google does not allow this permission for new apps. Inshallah we will add this feature in a future update. JazakAllah Khair for your patience. 🌙"
        buttonText="JazakAllah"
        onClose={() => setShowWelcomeModal(false)}
      />

      {/* Prayer Time Alert Modal */}
      <TaqwaModal
        visible={showPrayerModal}
        title="Time to Pray 🕌"
        message="Step away from what you are doing. Make wudu. Pray. Allah is waiting for you."
        buttonText="Got it"
        onClose={() => setShowPrayerModal(false)}
      />
    </SafeAreaView>
  );
}

export default memo(ProfileTab);