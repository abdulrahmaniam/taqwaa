import React from 'react';
import { Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import Icon from 'react-native-vector-icons/Ionicons';
import { fonts } from '../theme';
import type { MainTabParamList, RootStackParamList } from '../types';

import Home     from '../screens/HomeTab';
import Tracker  from '../screens/StatusTab';
import Reflect  from '../screens/ReflectionTab';
import AudioScreen from '../screens/unused/Audio';
import Profile  from '../screens/ProfileTab';

// ─── Types ────────────────────────────────────────────────────────────────────
interface Props {
  navigation: NativeStackNavigationProp<RootStackParamList, 'Main'>;
}

const Tab = createBottomTabNavigator<MainTabParamList>();

// ─── Component ────────────────────────────────────────────────────────────────
export default function MainTabs({ navigation }: Props): React.JSX.Element {
  const styles = StyleSheet.create({
    tabBar: {
      backgroundColor: '#0f0f0f',
      borderTopWidth: 1,
      borderTopColor: '#1e1c12',
      height: 62,
      paddingBottom: 8,
      paddingTop: 6,
    },
    tabIcon: {
      fontSize: 16,
      color: '#5a5040',
    },
    tabIconActive: {
      color: '#f0e6c8',
    },
    tabLabel: {
      fontFamily: fonts.mono,
      fontSize: 10,
      color: '#8a7d5a',
      marginTop: 1,
    },
    tabLabelActive: {
      color: '#2d6a4f',
    },
  });

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarIcon: ({ focused }) => {
          const color = focused ? '#2d6a4f' : '#8a7d5a';
          const name =
            route.name === 'Home'
              ? 'home-outline'
              : route.name === 'Tracker'
                ? 'stats-chart-outline'
                : route.name === 'Reflect'
                  ? 'book-outline'
                  : route.name === 'Profile'
                    ? 'person-outline'
                    : 'play-outline';

          return <Icon name={name} size={24} color={color} />;
        },
        tabBarLabel: ({ focused }) => (
          <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>
            {route.name}
          </Text>
        ),
      })}
    >
      <Tab.Screen name="Home"    component={Home} />
      <Tab.Screen name="Tracker" component={Tracker} />
      <Tab.Screen name="Reflect" component={Reflect} />
      <Tab.Screen name="Audio"   component={AudioScreen} />
      <Tab.Screen
        name="Profile"
        // Pass root navigation so Profile can navigate to Onboarding on reset
        children={() => <Profile navigation={navigation} />}
      />
    </Tab.Navigator>
  );
}
