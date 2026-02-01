import { useColorScheme } from '@/components/useColorScheme';
import Colors, { BrandColors } from '@/constants/Colors';
import { Storage } from '@/utils/storage';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ArrowLeft, ArrowRight } from 'lucide-react-native';
import React, { useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import Animated, { SlideInRight, SlideOutLeft } from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

const STRATEGIES = [
    { id: 'cornell', name: 'Cornell Method', desc: 'Best for lectures and active recall.' },
    { id: 'zettelkasten', name: 'Zettelkasten', desc: 'Best for long-term knowledge linking.' },
    { id: 'outline', name: 'Outline', desc: 'Best for structured hierarchical notes.' },
    { id: 'mapping', name: 'Mind Mapping', desc: 'Best for visual learners and brainstorming.' },
];

const PAST_APPS = ['Obsidian', 'Notion', 'Evernote', 'OneNote', 'Roam Research', 'Logseq', 'Apple Notes', 'Google Keep'];

export default function SetupScreen() {
    const router = useRouter();
    const colorScheme = useColorScheme() ?? 'light';
    const colors = Colors[colorScheme];

    const [step, setStep] = useState(0);
    const [interest, setInterest] = useState('');
    const [strategy, setStrategy] = useState('');
    const [apps, setApps] = useState<string[]>([]);

    const handleNext = async () => {
        if (step < 2) {
            setStep(step + 1);
        } else {
            // Completion
            const userData = { interest, strategy, pastApps: apps };
            await Storage.saveUserData(userData);
            await Storage.setOnboardingComplete(true);
            router.replace('/(tabs)');
        }
    };

    const toggleApp = (app: string) => {
        if (apps.includes(app)) {
            setApps(apps.filter(a => a !== app));
        } else {
            setApps([...apps, app]);
        }
    };

    const renderStep = () => {
        switch (step) {
            case 0:
                return (
                    <Animated.View entering={SlideInRight} exiting={SlideOutLeft} style={styles.stepContainer}>
                        <Text style={[styles.stepTitle, { color: colors.text }]}>What is your niche?</Text>
                        <Text style={[styles.stepSub, { color: colors.tabIconDefault }]}>
                            Tell us your interest, job, or major so we can personalize your experience.
                        </Text>
                        <TextInput
                            style={[styles.input, { color: colors.text, borderColor: colors.border, backgroundColor: colors.card }]}
                            placeholder="e.g. Computer Science, Medicine, Law..."
                            placeholderTextColor={colors.tabIconDefault}
                            value={interest}
                            onChangeText={setInterest}
                            autoFocus
                        />
                    </Animated.View>
                );
            case 1:
                return (
                    <Animated.View entering={SlideInRight} exiting={SlideOutLeft} style={styles.stepContainer}>
                        <Text style={[styles.stepTitle, { color: colors.text }]}>Favorite Strategy?</Text>
                        <Text style={[styles.stepSub, { color: colors.tabIconDefault }]}>
                            Which note-taking strategy do you prefer making use of?
                        </Text>
                        <View style={styles.grid}>
                            {STRATEGIES.map((s) => (
                                <TouchableOpacity
                                    key={s.id}
                                    style={[
                                        styles.card,
                                        { backgroundColor: strategy === s.id ? BrandColors.primary : colors.card, borderColor: colors.border }
                                    ]}
                                    onPress={() => setStrategy(s.id)}
                                >
                                    <Text style={[styles.cardName, { color: strategy === s.id ? '#fff' : colors.text }]}>{s.name}</Text>
                                    <Text style={[styles.cardDesc, { color: strategy === s.id ? 'rgba(255,255,255,0.7)' : colors.tabIconDefault }]}>
                                        {s.desc}
                                    </Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                    </Animated.View>
                );
            case 2:
                return (
                    <Animated.View entering={SlideInRight} exiting={SlideOutLeft} style={styles.stepContainer}>
                        <Text style={[styles.stepTitle, { color: colors.text }]}>Tools of the past?</Text>
                        <Text style={[styles.stepSub, { color: colors.tabIconDefault }]}>
                            What note taking apps have you used in the past? (Future integrations coming!)
                        </Text>
                        <View style={styles.appsGrid}>
                            {PAST_APPS.map((app) => {
                                const isSelected = apps.includes(app);
                                return (
                                    <TouchableOpacity
                                        key={app}
                                        style={[
                                            styles.appTag,
                                            {
                                                backgroundColor: isSelected ? BrandColors.primary : colors.card,
                                                borderColor: isSelected ? BrandColors.primary : colors.border
                                            }
                                        ]}
                                        onPress={() => toggleApp(app)}
                                    >
                                        <Text style={[styles.appTagText, { color: isSelected ? '#fff' : colors.text }]}>{app}</Text>
                                    </TouchableOpacity>
                                );
                            })}
                        </View>
                    </Animated.View>
                );
        }
    };

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
            <StatusBar style={colorScheme === 'dark' ? 'light' : 'dark'} />

            <View style={styles.header}>
                <TouchableOpacity onPress={() => step > 0 ? setStep(step - 1) : router.back()}>
                    <ArrowLeft color={colors.text} size={24} />
                </TouchableOpacity>
                <Text style={[styles.progress, { color: colors.tabIconDefault }]}>Step {step + 1} of 3</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.scrollContent}>
                {renderStep()}
            </ScrollView>

            <View style={styles.footer}>
                <TouchableOpacity
                    style={[
                        styles.button,
                        {
                            backgroundColor: (step === 0 && !interest) || (step === 1 && !strategy) ? colors.tabIconDefault + '40' : BrandColors.primary
                        }
                    ]}
                    disabled={(step === 0 && !interest) || (step === 1 && !strategy)}
                    onPress={handleNext}
                >
                    <Text style={styles.buttonText}>{step === 2 ? 'Complete Setup' : 'Next'}</Text>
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
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingVertical: 16,
    },
    progress: {
        fontSize: 14,
        fontWeight: '700',
    },
    scrollContent: {
        padding: 24,
    },
    stepContainer: {
        flex: 1,
    },
    stepTitle: {
        fontSize: 28,
        fontWeight: '900',
        marginBottom: 8,
    },
    stepSub: {
        fontSize: 16,
        lineHeight: 24,
        marginBottom: 32,
        fontWeight: '500',
    },
    input: {
        height: 64,
        borderRadius: 18,
        borderWidth: 1,
        paddingHorizontal: 20,
        fontSize: 18,
    },
    grid: {
        gap: 16,
    },
    card: {
        padding: 20,
        borderRadius: 20,
        borderWidth: 1,
    },
    cardName: {
        fontSize: 18,
        fontWeight: '700',
        marginBottom: 4,
    },
    cardDesc: {
        fontSize: 14,
        lineHeight: 20,
    },
    appsGrid: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 12,
    },
    appTag: {
        paddingHorizontal: 20,
        paddingVertical: 12,
        borderRadius: 16,
        borderWidth: 1,
    },
    appTagText: {
        fontSize: 15,
        fontWeight: '600',
    },
    footer: {
        padding: 24,
        paddingBottom: 40,
    },
    button: {
        height: 60,
        borderRadius: 20,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
    },
    buttonText: {
        color: '#fff',
        fontSize: 18,
        fontWeight: '700',
    },
});
