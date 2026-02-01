import { useColorScheme } from '@/components/useColorScheme';
import Colors, { BrandColors } from '@/constants/Colors';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { PenTool } from 'lucide-react-native';
import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, {
    Easing,
    FadeIn,
    FadeInUp,
    useAnimatedStyle,
    useSharedValue,
    withRepeat,
    withSequence,
    withTiming
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function SplashScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    const scale = useSharedValue(1);
    const opacity = useSharedValue(0.5);

    useEffect(() => {
        scale.value = withRepeat(
            withSequence(
                withTiming(1.2, { duration: 1500, easing: Easing.bezier(0.4, 0, 0.2, 1) }),
                withTiming(1, { duration: 1500, easing: Easing.bezier(0.4, 0, 0.2, 1) })
            ),
            -1,
            true
        );
        opacity.value = withRepeat(
            withTiming(1, { duration: 1500 }),
            -1,
            true
        );

        // Auto navigate after splash
        const timer = setTimeout(() => {
            router.push('/welcome/tour');
        }, 4000);

        return () => clearTimeout(timer);
    }, []);

    const animatedIconStyle = useAnimatedStyle(() => ({
        transform: [{ scale: scale.value }],
        opacity: opacity.value,
    }));

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />

            <View style={styles.content}>
                <Animated.View
                    entering={FadeIn.duration(1000)}
                    style={[styles.logoContainer]}
                >
                    <Animated.View style={[styles.iconBox, { backgroundColor: BrandColors.primary }, animatedIconStyle]}>
                        <PenTool color="#fff" size={48} />
                    </Animated.View>

                    <Animated.View entering={FadeInUp.delay(500).duration(800)}>
                        <Text style={[styles.title, { color: colors.text }]}>NoteMD</Text>
                        <Text style={[styles.subtitle, { color: colors.tabIconDefault }]}>
                            Master your thoughts. Optimize your learning.
                        </Text>
                    </Animated.View>
                </Animated.View>
            </View>

            <View style={styles.footer}>
                <TouchableOpacity onPress={() => router.push('/welcome/tour')}>
                    <Text style={{ color: BrandColors.primary, fontWeight: '600' }}>Tap to skip</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    content: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logoContainer: {
        alignItems: 'center',
    },
    iconBox: {
        width: 100,
        height: 100,
        borderRadius: 30,
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 24,
        shadowColor: BrandColors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 10,
    },
    title: {
        fontSize: 40,
        fontWeight: '900',
        letterSpacing: -1,
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        textAlign: 'center',
        marginTop: 12,
        lineHeight: 24,
        fontWeight: '500',
    },
    footer: {
        padding: 40,
    }
});
