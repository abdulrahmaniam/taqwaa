import React from 'react';
import {
    View,
    Text,
    TouchableOpacity,
    StyleSheet,
    SafeAreaView,
    ScrollView,
} from 'react-native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { spacing, radius } from '../theme/colors';

type OnboardingStackParamList = {
    OnboardingWelcome: undefined;
    OnboardingReasons: undefined;
    OnboardingSins: { reasons: string[]; note: string };
    OnboardingPrivacy: undefined;
    OnboardingPersonalize: undefined;
    Main: undefined;
};

interface Props {
    navigation: NativeStackNavigationProp<OnboardingStackParamList, 'OnboardingPrivacy'>;
}

export default function OnboardingPrivacy({ navigation }: Props): React.JSX.Element {
    const handleAgree = async (): Promise<void> => {
        // Save enabled features with defaults
        const defaultFeatures = [
            'Tasbeeh Counter',
            'Daily Duas',
            'Prayer Times display',
            'Distraction Blocker at prayer time',
            'Weekly Friday Report',
            'Morning intention reminder',
            'Evening report reminder',
        ];
        await AsyncStorage.setItem('enabledFeatures', JSON.stringify(defaultFeatures));
        navigation.replace('Main');
    };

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
        title: {
            fontSize: 28,
            fontWeight: 'bold',
            color: '#f0e6c8',
            marginBottom: spacing.md,
        },
        section: {
            marginBottom: spacing.xl,
        },
        sectionTitle: {
            fontSize: 16,
            fontWeight: '600',
            color: '#2d6a4f',
            marginBottom: spacing.md,
        },
        sectionText: {
            fontSize: 13,
            color: '#8a7d5a',
            lineHeight: 20,
            marginBottom: spacing.md,
        },
        footer: {
            paddingHorizontal: spacing.lg,
            paddingVertical: spacing.lg,
            borderTopWidth: 1,
            borderTopColor: '#1e1c12',
        },
        agreeButton: {
            backgroundColor: '#2d6a4f',
            paddingVertical: spacing.md,
            paddingHorizontal: spacing.lg,
            borderRadius: radius.md,
            alignItems: 'center',
        },
        buttonText: {
            fontSize: 16,
            fontWeight: '600',
            color: '#f0e6c8',
        },
    });

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
                <Text style={styles.title}>Privacy & Terms</Text>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Privacy Policy</Text>
                    <Text style={styles.sectionText}>
                        Taqwa is committed to protecting your privacy. We do not collect, share, or sell any of your personal data.
                    </Text>
                    <Text style={styles.sectionText}>
                        All data you enter into Taqwa- including your intentions, reports, streaks, and personal reflections- is stored locally on your device only. We have no access to this information.
                    </Text>
                    <Text style={styles.sectionText}>
                        We do not track your usage patterns, location, or device information. Taqwa works completely offline and requires no account creation or login.
                        ( internet might sometimes be rquired to get prayer times and daily duas, but this data is not stored or shared ).
                    </Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Terms of Use</Text>
                    <Text style={styles.sectionText}>
                        By using Taqwa, you agree to use the app responsibly and for its intended purpose: to help you identify, track, and overcome the sins and distractions that are normalized in today's world.
                    </Text>
                    <Text style={styles.sectionText}>
                        Taqwa is provided as-is without any warranties. We are not responsible for any issues or damages arising from your use of the app.
                    </Text>
                    <Text style={styles.sectionText}>
                        You may not reverse engineer, decompile, or attempt to extract the source code of Taqwa without permission.
                    </Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Data Security</Text>
                    <Text style={styles.sectionText}>
                        Since all your data is stored locally on your device, you are responsible for backing up your data. If you uninstall Taqwa or clear your app data, your information will be permanently deleted.
                    </Text>
                </View>

                <View style={styles.section}>
                    <Text style={styles.sectionTitle}>Contact Us</Text>
                    <Text style={styles.sectionText}>
                        Taqwa is a project by Peace Projection. For questions or concerns, visit our website at peaceprojection.netlify.app or join our Discord community.

                    </Text>
                    <Text style={styles.sectionText}>
                        Email us at: peaceprojectioninfo@gmail.com
                    </Text>
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity style={styles.agreeButton} onPress={handleAgree} activeOpacity={0.8}>
                    <Text style={styles.buttonText}>I Agree & Continue →</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}
