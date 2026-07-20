import React, { useEffect, useState } from 'react';
import { ActivityIndicator, View, Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Ionicons from 'react-native-vector-icons/Ionicons';
import notifee from '@notifee/react-native';
import taqwaStore from '../store/taqwaStore';
import { notificationService } from '../services/notificationService';
import { prayerTimesService } from '../services/prayerTimesService';
import { navigationRef } from '../../index';

// Screens
import OnboardingWelcome from '../screens/OnboardingWelcome';
import OnboardingReasons from '../screens/OnboardingReasons';
import OnboardingSins from '../screens/OnboardingSins';
import OnboardingPrivacy from '../screens/OnboardingPrivacy';
import OnboardingPersonalize from '../screens/OnboardingPersonalize';
import PermissionsScreen from '../screens/PermissionsScreen';
import HomeTab from '../screens/HomeTab';
import StatusTab from '../screens/StatusTab';
import ReflectionTab from '../screens/ReflectionTab';
import ProfileTab from '../screens/ProfileTab';
import EveningReportScreen from '../screens/EveningReportScreen';
import TasbeehCounter from '../screens/TasbeehCounter';
import DuasScreen from '../screens/DuasScreen';
import WeeklyReportScreen from '../screens/WeeklyReportScreen';
import AyatDetailScreen from '../screens/AyatDetailScreen';
import StreakShareScreen from '../screens/StreakShareScreen';
import JournalEntryScreen from '../screens/JournalEntryScreen';
import PastEntriesScreen from '../screens/PastEntriesScreen';
import PersonalizeScreen from '../screens/PersonalizeScreen';
import NotepadScreen from '../screens/NotepadScreen';
import OverlayModal from '../screens/OverlayModal';

type RootStackParamList = {
  Onboarding: undefined;
  Permissions: undefined;
  OnboardingPrivacy: undefined;
  Main: undefined;
  EveningReport: undefined;
  TasbeehCounter: undefined;
  Duas: undefined;
  WeeklyReport: undefined;
  AyatDetail: { ayat: any };
  StreakShare: undefined;
  JournalEntry: undefined;
  PastEntries: undefined;
  Personalize: undefined;
  Notepad: undefined;
  Overlay: { prayerName: string };
};

type OnboardingStackParamList = {
  OnboardingWelcome: undefined;
  OnboardingReasons: undefined;
  OnboardingSins: { reasons: string[]; note: string };
  OnboardingPrivacy: undefined;
  OnboardingPersonalize: undefined;
};

type MainTabParamList = {
  Home: undefined;
  Status: undefined;
  Reflection: undefined;
  Profile: undefined;
};

const RootStack = createNativeStackNavigator<RootStackParamList>();
const OnboardingStack = createNativeStackNavigator<OnboardingStackParamList>();
const MainTab = createBottomTabNavigator<MainTabParamList>();

// ─── Onboarding Stack ─────────────────────────────────────────────────────────
function OnboardingStackNavigator(): React.JSX.Element {
  return (
    <OnboardingStack.Navigator
      screenOptions={{
        headerShown: false,
      }}
    >
      <OnboardingStack.Screen name="OnboardingWelcome" component={OnboardingWelcome} />
      <OnboardingStack.Screen name="OnboardingReasons" component={OnboardingReasons} />
      <OnboardingStack.Screen name="OnboardingSins" component={OnboardingSins} />
      <OnboardingStack.Screen name="OnboardingPrivacy" component={OnboardingPrivacy} />
      <OnboardingStack.Screen name="OnboardingPersonalize" component={OnboardingPersonalize} />
    </OnboardingStack.Navigator>
  );
}

// ─── Main Tab Navigator ────────────────────────────────────────────────────────
function MainTabNavigator(): React.JSX.Element {

  // Move Icon import to top of file
  return (
    <MainTab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: '#0f0f0f',
          borderTopWidth: 1,
          borderTopColor: '#1e1c12',
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
        tabBarActiveTintColor: '#2d6a4f',
        tabBarInactiveTintColor: '#8a7d5a',
        tabBarLabelStyle: {
          fontSize: 11,
          marginTop: 0,
          paddingBottom: 5,
        },
      }}
    >
      <MainTab.Screen
        name="Home"
        component={HomeTab}
        options={{
          tabBarLabel: 'Home',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name="home-outline" size={24} color={focused ? '#2d6a4f' : '#8a7d5a'} />
          ),
        }}
      />
      <MainTab.Screen
        name="Status"
        component={StatusTab}
        options={{
          tabBarLabel: 'Status',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name="stats-chart-outline" size={24} color={focused ? '#2d6a4f' : '#8a7d5a'} />
          ),
        }}
      />
      <MainTab.Screen
        name="Reflection"
        component={ReflectionTab}
        options={{
          tabBarLabel: 'Reflection',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name="book-outline" size={24} color={focused ? '#2d6a4f' : '#8a7d5a'} />
          ),
        }}
      />
      <MainTab.Screen
        name="Profile"
        component={ProfileTab}
        options={{
          tabBarLabel: 'Profile',
          tabBarIcon: ({ color, focused }) => (
            <Ionicons name="person-outline" size={24} color={focused ? '#2d6a4f' : '#8a7d5a'} />
          ),
        }}
      />
    </MainTab.Navigator>
  );
}

// ─── Root Navigation ───────────────────────────────────────────────────────────
export default function RootNavigator(): React.JSX.Element {
  const [isReady, setIsReady] = useState(false);
  const hasOnboarded = taqwaStore((s) => s.hasOnboarded);
  const hasPermissionsGranted = taqwaStore((s) => s.hasPermissionsGranted);

  useEffect(() => {
    // Don't wait for hydration - proceed immediately
    // Zustand will hydrate in the background
    setIsReady(true);
    
    // Initialize notification times from AsyncStorage
    notificationService.initializeNotifications();
    
    // Schedule Friday weekly report notification
    notificationService.scheduleFridayNotification(20, 0);
    
    // Initialize prayer times and schedule notifications
    const initPrayerTimes = async () => {
      const prayerTimes = await prayerTimesService.fetchPrayerTimes();
      if (prayerTimes) {
        await notificationService.schedulePrayerNotifications(prayerTimes);
      }
    };
    initPrayerTimes();

    // Handle foreground notifications - ensure UI reflects notification at exact time
    const unsubscribeForeground = notifee.onForegroundEvent((event: any) => {
      console.log('Foreground notification received:', event.notification?.title, event.notification?.body);
      // The frequency-based timer in HomeTab will ensure the UI updates
      // No additional action needed here - the interval timer will catch the time change
    });

    return () => {
      unsubscribeForeground();
    };
  }, []);

  if (!isReady) {
    return (
      <View style={{ flex: 1, backgroundColor: '#0a0a0a', justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color={'#2d6a4f'} />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <RootStack.Navigator
        screenOptions={{
          headerShown: false,
        }}
      >
        {!hasOnboarded ? (
          <RootStack.Screen
            name="Onboarding"
            component={OnboardingStackNavigator}
          />
        ) : !hasPermissionsGranted ? (
          <RootStack.Screen
            name="Permissions"
            component={PermissionsScreen}
          />
        ) : (
          <RootStack.Screen
            name="Main"
            component={MainTabNavigator}
          />
        )}
        {/* OnboardingPrivacy screen - shown after permissions are granted */}
        <RootStack.Screen
          name="OnboardingPrivacy"
          component={OnboardingPrivacy}
          options={{ animationEnabled: false }}
        />
        {/* Modal screens - available over tabs */}
        <RootStack.Group screenOptions={{ presentation: 'modal' }}>
          <RootStack.Screen
            name="EveningReport"
            component={EveningReportScreen}
            options={{
              title: 'Daily Report',
              headerShown: true,
              headerStyle: {
                backgroundColor: '#0f0f0f',
              },
              headerTintColor: '#f0e6c8',
              headerTitleStyle: {
                fontSize: 18,
                fontWeight: '600',
              },
            }}
          />
          <RootStack.Screen
            name="TasbeehCounter"
            component={TasbeehCounter}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="Duas"
            component={DuasScreen}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="WeeklyReport"
            component={WeeklyReportScreen}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="AyatDetail"
            component={AyatDetailScreen}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="StreakShare"
            component={StreakShareScreen}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="JournalEntry"
            component={JournalEntryScreen}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="PastEntries"
            component={PastEntriesScreen}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="Personalize"
            component={PersonalizeScreen}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="Notepad"
            component={NotepadScreen}
            options={{
              headerShown: false,
            }}
          />
          <RootStack.Screen
            name="Overlay"
            component={OverlayModal}
            options={{
              headerShown: false,
            }}
          />
        </RootStack.Group>
      </RootStack.Navigator>
    </NavigationContainer>
  );
}
