/**
 * @format
 */

import notifee, { EventType } from '@notifee/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as React from 'react';
import { NavigationContainerRef } from '@react-navigation/native';

// Create a navigation ref to handle notification navigation
export const navigationRef = React.createRef();

notifee.onForegroundEvent(async ({ type, detail }) => {
  console.log('Foreground event:', type, detail);
  
  // Handle notification press (tap on notification)
  if (type === EventType.PRESS) {
    const screen = detail.notification.data?.screen || 'Home';
    const prayerName = detail.notification.data?.prayerName;
    console.log('Navigating to screen:', screen);
    
    // Check if prayer alert should be shown for prayer notifications
    if (prayerName) {
      try {
        const prayerAlertEnabled = await AsyncStorage.getItem('prayerAlertEnabled');
        if (prayerAlertEnabled === 'true') {
          // Save flags to AsyncStorage for HomeTab to check on focus
          await AsyncStorage.setItem('showPrayerAlert', 'true');
          await AsyncStorage.setItem('prayerAlertName', prayerName);
          if (navigationRef.current && navigationRef.current.navigate) {
            navigationRef.current.navigate(screen);
          }
          return;
        }
      } catch (error) {
        console.error('Error checking prayer alert enabled:', error);
      }
    }
    
    if (navigationRef.current && navigationRef.current.navigate) {
      navigationRef.current.navigate(screen);
    }
  }
});

notifee.onBackgroundEvent(async ({ type, detail }) => {
  console.log('Background event:', type, detail);
  
  // Handle notification press in background
  if (type === EventType.PRESS) {
    const prayerName = detail.notification.data?.prayerName;
    
    // Check if prayer alert should be shown for prayer notifications
    if (prayerName) {
      try {
        const prayerAlertEnabled = await AsyncStorage.getItem('prayerAlertEnabled');
        if (prayerAlertEnabled === 'true') {
          // Save flags to AsyncStorage for HomeTab to check on focus
          await AsyncStorage.setItem('showPrayerAlert', 'true');
          await AsyncStorage.setItem('prayerAlertName', prayerName);
          return;
        }
      } catch (error) {
        console.error('Error checking prayer alert enabled:', error);
      }
    }
  }
});

import { AppRegistry } from 'react-native';
import App from './App';
import { name as appName } from './app.json';

AppRegistry.registerComponent(appName, () => App);
