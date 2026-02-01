import { useColorScheme } from '@/components/useColorScheme';
import Colors, { BrandColors } from '@/constants/Colors';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowRight, CheckCircle2 } from 'lucide-react-native';
import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import Animated, { FadeInDown, FadeInRight } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const VALUE_PROPS = [
    "Promotes scientific note-taking practices like Cornell and Zettelkasten.",
    "Tailors articles and strategies based on your specific niche or profession.",
    "Enables real-time collaborative editing for team-based knowledge sharing.",
    "Provides a global feed to discover and publish notes within your community.",
    "Optimizes information retention through structured review and recall.",
];

export default function TourScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />

            <ScrollView contentContainerStyle={styles.scrollContent}>
                <Animated.View entering={FadeInDown.duration(800)}>
                    <Text style={[styles.header, { color: colors.text }]}>Why NoteMD?</Text>
                    <Text style={[styles.subHeader, { color: colors.tabIconDefault }]}>
                        Mastering your thoughts is the first step to mastering your craft.
                    </Text>
                </Animated.View>

                <View style={styles.list}>
                    {VALUE_PROPS.map((prop, index) => (
                        <Animated.View
                            key={index}
                            entering={FadeInRight.delay(index * 200).duration(600)}
                            style={styles.listItem}
                        >
                            <CheckCircle2 color={BrandColors.success} size={24} style={styles.listIcon} />
                            <Text style={[styles.listText, { color: colors.text }]}>{prop}</Text>
                        </Animated.View>
                    ))}
                </View>
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[styles.button, { backgroundColor: BrandColors.primary }]}
                    onPress={() => router.push('/welcome/setup')}
                >
                    <Text style={styles.buttonText}>Continue to Setup</Text>
                    <ArrowRight color="#fff" size={20} style={{ marginLeft: 8 }} />
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    scrollContent: {
        padding: 32,
        paddingBottom: 120,
    },
    header: {
        fontSize: 32,
        fontWeight: '900',
        marginBottom: 12,
    },
    subHeader: {
        fontSize: 18,
        lineHeight: 28,
        marginBottom: 48,
        fontWeight: '500',
    },
    list: {
        gap: 24,
    },
    listItem: {
        flexDirection: 'row',
        alignItems: 'flex-start',
    },
    listIcon: {
        marginTop: 2,
        marginRight: 16,
    },
    listText: {
        flex: 1,
        fontSize: 16,
        lineHeight: 24,
        fontWeight: '500',
    },
    footer: {
        padding: 32,
        paddingBottom: 48,
        position: 'absolute',
        bottom: 0,
        left: 0,
        right: 0,
    },
    button: {
        height: 60,
        borderRadius: 20,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: BrandColors.primary,
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.3,
        shadowRadius: 20,
        elevation: 8,
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
});
