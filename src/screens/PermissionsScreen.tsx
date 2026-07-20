import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  PermissionsAndroid,
  NativeModules,
  Linking,
} from 'react-native';
import Geolocation from '@react-native-community/geolocation';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { spacing, radius } from '../theme/colors';
import taqwaStore from '../store/taqwaStore';
import { useTaqwaToast } from '../components/TaqwaToast';

type RootStackParamList = {
  Permissions: undefined;
  OnboardingPrivacy: undefined;
  Main: undefined;
};

interface Props {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Permissions'>;
}

export default function PermissionsScreen({ navigation }: Props): React.JSX.Element {
  const [notificationGranted, setNotificationGranted] = useState(false);
  const [notificationDenied, setNotificationDenied] = useState(false);
  const [locationGranted, setLocationGranted] = useState(false);
  const [locationDenied, setLocationDenied] = useState(false);
  const [batteryOptGranted, setBatteryOptGranted] = useState(false);
  const [batteryOptDenied, setBatteryOptDenied] = useState(false);
  const { showToast } = useTaqwaToast();

  const handleNotificationPermission = async (): Promise<void> => {
    try {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS,
        {
          title: 'Notification Permission',
          message: 'Allow Taqwa to send you reminders for your morning intention and evening report',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      
      console.log('POST_NOTIFICATIONS permission result:', result);
      
      if (result === PermissionsAndroid.RESULTS.GRANTED) {
        setNotificationGranted(true);
        setNotificationDenied(false);
      } else {
        setNotificationDenied(true);
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      showToast('Failed to request notification permission', 'error');
    }
  };

  const handleLocationPermission = async (): Promise<void> => {
    try {
      const result = await PermissionsAndroid.request(
        PermissionsAndroid.PERMISSIONS.ACCESS_FINE_LOCATION,
        {
          title: 'Location Permission',
          message: 'Allow Taqwa to access your location to calculate your local prayer times',
          buttonNeutral: 'Ask Me Later',
          buttonNegative: 'Cancel',
          buttonPositive: 'OK',
        }
      );
      
      console.log('ACCESS_FINE_LOCATION permission result:', result);
      
      if (result === PermissionsAndroid.RESULTS.GRANTED) {
        // Get current location and save to AsyncStorage
        Geolocation.getCurrentPosition(
          async (position) => {
            const location = {
              latitude: position.coords.latitude,
              longitude: position.coords.longitude,
            };
            await AsyncStorage.setItem('userLocation', JSON.stringify(location));
            console.log('Location saved:', location);
            setLocationGranted(true);
            setLocationDenied(false);
          },
          (error) => {
            console.error('Error getting location:', error);
            showToast('Failed to get location', 'error');
            setLocationGranted(true);
            setLocationDenied(false);
          }
        );
      } else {
        setLocationDenied(true);
      }
    } catch (error) {
      console.error('Error requesting location permission:', error);
      showToast('Failed to request location permission', 'error');
    }
  };

  const requestBatteryOptimization = async (): Promise<void> => {
    try {
      const { IntentLauncher } = NativeModules;
      await IntentLauncher.startActivity({
        action: 'android.settings.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS',
        data: 'package:com.taqwaa',
      });
      // Mark as granted after attempting to open settings
      setBatteryOptGranted(true);
      setBatteryOptDenied(false);
    } catch (e) {
      console.log(e);
      // Mark as granted anyway (user can enable manually)
      setBatteryOptGranted(true);
      setBatteryOptDenied(false);
    }
  };

  const handleContinue = (): void => {
    taqwaStore.getState().setPermissionsGranted();
    navigation.replace('OnboardingPrivacy');
  };

  const canContinue = (notificationGranted || notificationDenied) && (locationGranted || locationDenied) && (batteryOptGranted || batteryOptDenied);

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: '#0a0a0a',
    },
    content: {
      padding: spacing.lg,
      paddingBottom: spacing.xl,
    },
    header: {
      marginBottom: spacing.xl,
      alignItems: 'center',
    },
    title: {
      fontSize: 28,
      fontWeight: 'bold',
      color: '#f0e6c8',
      marginBottom: spacing.sm,
    },
    subtitle: {
      fontSize: 14,
      color: '#8a7d5a',
      textAlign: 'center',
    },
    permissionCard: {
      backgroundColor: '#0f0f0f',
      borderWidth: 1,
      borderColor: '#2a2710',
      borderRadius: radius.lg,
      padding: spacing.lg,
      marginBottom: spacing.lg,
    },
    cardHeader: {
      flexDirection: 'row',
      alignItems: 'flex-start',
    },
    icon: {
      fontSize: 32,
      marginRight: spacing.md,
      marginTop: spacing.xs,
    },
    cardText: {
      flex: 1,
    },
    cardTitle: {
      fontSize: 16,
      fontWeight: '600',
      color: '#f0e6c8',
      marginBottom: spacing.xs,
    },
    cardDescription: {
      fontSize: 13,
      color: '#8a7d5a',
      lineHeight: 20,
    },
    allowButton: {
      backgroundColor: '#2d6a4f',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      alignItems: 'center',
      marginTop: spacing.md,
    },
    allowButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#0a0a0a',
    },
    grantedBadge: {
      backgroundColor: `${'#2d6a4f'}20`,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      alignItems: 'center',
      marginTop: spacing.md,
    },
    grantedText: {
      fontSize: 14,
      fontWeight: '600',
      color: '#2d6a4f',
    },
    deniedBadge: {
      backgroundColor: `${'#8a7d5a'}15`,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      alignItems: 'center',
      marginTop: spacing.md,
    },
    deniedText: {
      fontSize: 12,
      color: '#8a7d5a',
      textAlign: 'center',
      fontStyle: 'italic',
    },
    continueButton: {
      backgroundColor: '#2d6a4f',
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderRadius: radius.md,
      alignItems: 'center',
      marginTop: spacing.lg,
    },
    continueButtonText: {
      fontSize: 16,
      fontWeight: '600',
      color: '#0a0a0a',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Setup Complete</Text>
          <Text style={styles.subtitle}>Just a couple of permissions to get started</Text>
        </View>

        {/* Notifications Permission Card */}
        <View style={styles.permissionCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.icon}>🔔</Text>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>Notifications</Text>
              <Text style={styles.cardDescription}>
                Allow Taqwa to send you reminders for your morning intention and evening report
              </Text>
            </View>
          </View>
          
          {!notificationGranted && !notificationDenied && (
            <TouchableOpacity
              style={styles.allowButton}
              onPress={handleNotificationPermission}
              activeOpacity={0.8}
            >
              <Text style={styles.allowButtonText}>Allow</Text>
            </TouchableOpacity>
          )}
          
          {notificationGranted && (
            <View style={styles.grantedBadge}>
              <Text style={styles.grantedText}>✓ Enabled</Text>
            </View>
          )}
          
          {notificationDenied && (
            <View style={styles.deniedBadge}>
              <Text style={styles.deniedText}>You can enable this later in your phone settings</Text>
            </View>
          )}
        </View>

        {/* Location Permission Card */}
        <View style={styles.permissionCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.icon}>📍</Text>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>Location</Text>
              <Text style={styles.cardDescription}>
                Allow Taqwa to access your location to calculate your local prayer times
              </Text>
            </View>
          </View>
          
          {!locationGranted && !locationDenied && (
            <TouchableOpacity
              style={styles.allowButton}
              onPress={handleLocationPermission}
              activeOpacity={0.8}
            >
              <Text style={styles.allowButtonText}>Allow</Text>
            </TouchableOpacity>
          )}
          
          {locationGranted && (
            <View style={styles.grantedBadge}>
              <Text style={styles.grantedText}>✓ Enabled</Text>
            </View>
          )}
          
          {locationDenied && (
            <View style={styles.deniedBadge}>
              <Text style={styles.deniedText}>You can enable this later in your phone settings</Text>
            </View>
          )}
        </View>

        {/* Battery Optimization Permission Card */}
        <View style={styles.permissionCard}>
          <View style={styles.cardHeader}>
            <Text style={styles.icon}>🔋</Text>
            <View style={styles.cardText}>
              <Text style={styles.cardTitle}>Background Activity</Text>
              <Text style={styles.cardDescription}>
                Allow Taqwa to run in the background so you never miss a prayer time or daily reminder. Without this, your phone may block notifications.
              </Text>
            </View>
          </View>
          
          {!batteryOptGranted && !batteryOptDenied && (
            <TouchableOpacity
              style={styles.allowButton}
              onPress={requestBatteryOptimization}
              activeOpacity={0.8}
            >
              <Text style={styles.allowButtonText}>Allow Background Activity</Text>
            </TouchableOpacity>
          )}
          
          {batteryOptGranted && (
            <View style={styles.grantedBadge}>
              <Text style={styles.grantedText}>✓ Enabled</Text>
            </View>
          )}
          
          {batteryOptDenied && (
            <View style={styles.deniedBadge}>
              <Text style={styles.deniedText}>You can enable this later in your phone settings</Text>
            </View>
          )}
        </View>

        {/* Continue Button */}
        {canContinue && (
          <TouchableOpacity
            style={styles.continueButton}
            onPress={handleContinue}
            activeOpacity={0.8}
          >
            <Text style={styles.continueButtonText}>Continue to App</Text>
          </TouchableOpacity>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
