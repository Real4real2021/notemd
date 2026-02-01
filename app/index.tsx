import { useColorScheme } from '@/components/useColorScheme';
import Colors, { BrandColors } from '@/constants/Colors';
import { Storage } from '@/utils/storage';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { ActivityIndicator, View } from 'react-native';

export default function Gateway() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    useEffect(() => {
        async function checkStatus() {
            // Small delay for smooth transition
            const complete = await Storage.getOnboardingComplete();
            if (complete) {
                router.replace('/(tabs)');
            } else {
                router.replace('/welcome');
            }
        }
        checkStatus();
    }, []);

    return (
        <View style={{ flex: 1, backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={BrandColors.primary} />
        </View>
    );
}
