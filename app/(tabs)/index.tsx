import { useTabBar } from "@/components/TabBarContext";
import { useColorScheme } from "@/components/useColorScheme";
import Colors, { BrandColors } from "@/constants/Colors";
import { NoteMetadata, Storage } from "@/utils/storage";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";
import {
  Bell,
  BookOpen,
  ChevronRight,
  Clock,
  Plus,
  RefreshCcw,
  Search,
  Star,
} from "lucide-react-native";
import React from "react";
import {
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
  FadeInRight,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

const SUGGESTIONS = [
  {
    id: "1",
    title: "The Zettelkasten Method for Engineers",
    category: "Strategy",
    time: "5 min read",
    color: BrandColors.primary,
  },
  {
    id: "2",
    title: "Deep Work: How to focus in a noisy world",
    category: "Focus",
    time: "8 min read",
    color: BrandColors.secondary,
  },
  {
    id: "3",
    title: "Note-taking for Machine Learning Research",
    category: "Tech",
    time: "12 min read",
    color: BrandColors.info,
  },
];

const STRATEGIES = {
  cornell: { name: "Cornell", icon: "📝" },
  outline: { name: "Outline", icon: "📋" },
  mapping: { name: "Mind Map", icon: "🧠" },
  zettel: { name: "Zettelkasten", icon: "🗃️" },
};

interface Suggestion {
  id: string;
  title: string;
  category: string;
  time: string;
  color: string;
  url: string;
}

const AnimatedTouchableOpacity =
  Animated.createAnimatedComponent(TouchableOpacity);

export default function HomeDashboard() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];

  const [recentNotes, setRecentNotes] = React.useState<NoteMetadata[]>([]);
  const [suggestions, setSuggestions] = React.useState<Suggestion[]>([]);
  const [loadingSuggestions, setLoadingSuggestions] = React.useState(true);

  const { tabBarOpacity } = useTabBar();
  const lastScrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const y = event.contentOffset.y;
      const delta = y - lastScrollY.value;

      if (y < 20) {
        tabBarOpacity.value = withTiming(1, { duration: 200 });
      } else if (delta < -10) {
        // Scrolling up - show bar
        tabBarOpacity.value = withTiming(1, { duration: 200 });
      } else if (delta > 10 && y > 100) {
        // Scrolling down - hide bar
        tabBarOpacity.value = withTiming(0, { duration: 200 });
      }

      lastScrollY.value = y;
    },
  });

  useFocusEffect(
    React.useCallback(() => {
      tabBarOpacity.value = 1;
    }, []),
  );

  const fetchRecentNotes = async () => {
    const index = await Storage.getNotesIndex();
    // Sort by createdAt desc and take first 1
    const recent = index.sort((a, b) => b.createdAt - a.createdAt).slice(0, 1);
    setRecentNotes(recent);
  };

  const fetchSuggestions = async () => {
    try {
      setLoadingSuggestions(true);

      // RSS to JSON trick for Medium and Zettelkasten
      const endpoints = [
        "https://api.rss2json.com/v1/api.json?rss_url=https://medium.com/feed/tag/note-taking",
        "https://api.rss2json.com/v1/api.json?rss_url=https://zettelkasten.de/posts/index.xml",
      ];

      const responses = await Promise.all(endpoints.map((e) => fetch(e)));
      const datas = await Promise.all(responses.map((r) => r.json()));

      const allItems: Suggestion[] = [];

      datas.forEach((data, idx) => {
        if (data.status === "ok") {
          data.items.slice(0, 5).forEach((item: any) => {
            const stableId =
              item.guid || item.link || `${item.title}-${item.pubDate}`;
            allItems.push({
              id: stableId,
              title: item.title,
              category: idx === 0 ? "Medium" : "Zettelkasten",
              time: "5 min read",
              color: idx === 0 ? BrandColors.primary : BrandColors.secondary,
              url: item.link,
            });
          });
        }
      });

      // Shuffle and take top 6
      setSuggestions(allItems.sort(() => Math.random() - 0.5).slice(0, 6));
    } catch (error) {
      console.error("Error fetching suggestions:", error);
      // Fallback to static data if needed
      setSuggestions(
        SUGGESTIONS.map((s) => ({ ...s, url: "#" })) as Suggestion[],
      );
    } finally {
      setLoadingSuggestions(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchRecentNotes();
      fetchSuggestions();

      // Set up auto-refresh every 3 minutes (180,000 ms)
      const interval = setInterval(() => {
        fetchSuggestions();
      }, 180000);

      return () => clearInterval(interval);
    }, []),
  );

  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const onPressIn = () => {
    scale.value = withSpring(0.96);
  };

  const onPressOut = () => {
    scale.value = withSpring(1);
  };

  const handleResetOnboarding = async () => {
    await Storage.clearAll();
    router.replace("/welcome");
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 4 && hour < 12) return "Good morning,";
    if (hour >= 12 && hour < 18) return "Good afternoon,";
    return "Good evening,";
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <View style={styles.header}>
          <View>
            <Text style={[styles.greeting, { color: colors.tabIconDefault }]}>
              {getGreeting()}
            </Text>
            <Text style={[styles.userName, { color: colors.text }]}>
              Future Scholar
            </Text>
          </View>
          <View style={styles.headerIcons}>
            <TouchableOpacity
              style={[styles.iconButton, { backgroundColor: colors.card }]}
              onPress={handleResetOnboarding}
            >
              <RefreshCcw color={BrandColors.accent} size={20} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconButton, { backgroundColor: colors.card }]}
            >
              <Search color={colors.text} size={20} />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconButton, { backgroundColor: colors.card }]}
            >
              <Bell color={colors.text} size={20} />
            </TouchableOpacity>
          </View>
        </View>

        <Animated.ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.scrollContent}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
        >
          {/* Suggested For You */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Suggested For You
              </Text>
              <TouchableOpacity>
                <Text style={{ color: BrandColors.primary }}>See all</Text>
              </TouchableOpacity>
            </View>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={styles.carousel}
            >
              {loadingSuggestions
                ? [1, 2, 3].map((i) => (
                    <View
                      key={i}
                      style={[
                        styles.suggestionCard,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                          opacity: 0.5,
                        },
                      ]}
                    />
                  ))
                : suggestions.map((item, index) => (
                    <AnimatedTouchableOpacity
                      key={item.id}
                      entering={FadeInRight.delay(index * 100)}
                      activeOpacity={0.9}
                      onPress={() => {
                        router.push({
                          pathname: "/notes/external",
                          params: {
                            url: item.url,
                            title: item.title,
                            category: item.category,
                            color: item.color,
                          },
                        });
                      }}
                      style={[
                        styles.suggestionCard,
                        {
                          backgroundColor: colors.card,
                          borderColor: colors.border,
                        },
                      ]}
                    >
                      <View
                        style={[
                          styles.tag,
                          { backgroundColor: item.color + "20" },
                        ]}
                      >
                        <Text style={[styles.tagText, { color: item.color }]}>
                          {item.category}
                        </Text>
                      </View>
                      <Text
                        style={[styles.suggestionTitle, { color: colors.text }]}
                        numberOfLines={2}
                      >
                        {item.title}
                      </Text>
                      <View style={styles.suggestionFooter}>
                        <View style={styles.row}>
                          <Clock size={14} color={colors.tabIconDefault} />
                          <Text
                            style={[
                              styles.timeText,
                              { color: colors.tabIconDefault },
                            ]}
                          >
                            {item.time}
                          </Text>
                        </View>
                        <TouchableOpacity style={styles.saveBtn}>
                          <Star size={16} color={BrandColors.warning} />
                        </TouchableOpacity>
                      </View>
                    </AnimatedTouchableOpacity>
                  ))}
            </ScrollView>
          </View>

          {/* Recent Notes Preview */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Recent Notes
              </Text>
              <TouchableOpacity onPress={() => router.push("/editor")}>
                <Text style={{ color: BrandColors.primary }}>View all</Text>
              </TouchableOpacity>
            </View>

            {recentNotes.length > 0 ? (
              recentNotes.map((note, index) => (
                <AnimatedTouchableOpacity
                  key={note.id}
                  entering={FadeInDown.delay(index * 100)}
                  activeOpacity={0.8}
                  onPress={() => router.push(`/notes/${note.id}`)}
                  style={[
                    styles.noteItem,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View
                    style={[
                      styles.noteIcon,
                      {
                        backgroundColor:
                          (note.color || BrandColors.primary) + "15",
                      },
                    ]}
                  >
                    <BookOpen
                      size={20}
                      color={note.color || BrandColors.primary}
                    />
                  </View>
                  <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={[styles.noteTitle, { color: colors.text }]}>
                      {note.title}
                    </Text>
                    <Text
                      style={[
                        styles.noteDate,
                        { color: colors.tabIconDefault },
                      ]}
                    >
                      {new Date(note.createdAt).toLocaleDateString()} •{" "}
                      {note.strategy}
                    </Text>
                  </View>
                  <ChevronRight size={20} color={colors.tabIconDefault} />
                </AnimatedTouchableOpacity>
              ))
            ) : (
              <TouchableOpacity
                style={[
                  styles.noteItem,
                  {
                    backgroundColor: BrandColors.primary + "10",
                    borderColor: BrandColors.primary + "30",
                    borderStyle: "dashed",
                  },
                ]}
                onPress={() => router.push("/notes/create")}
              >
                <View
                  style={[
                    styles.noteIcon,
                    { backgroundColor: BrandColors.primary },
                  ]}
                >
                  <Plus size={24} color="#fff" />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={[styles.noteTitle, { color: colors.text }]}>
                    Create Your First Note
                  </Text>
                  <Text
                    style={[styles.noteDate, { color: colors.tabIconDefault }]}
                  >
                    Capture your thoughts and see them here
                  </Text>
                </View>
                <ChevronRight size={20} color={colors.tabIconDefault} />
              </TouchableOpacity>
            )}
          </View>

          {/* Quick Actions (Condensed) */}
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Quick Action
              </Text>
            </View>
            <TouchableOpacity
              style={[
                styles.actionBadge,
                {
                  backgroundColor: BrandColors.primary,
                },
              ]}
              onPress={() => {
                router.push("/notes/create");
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }}
            >
              <Plus size={20} color="#fff" />
              <Text style={styles.actionBadgeText}>Start New Entry</Text>
            </TouchableOpacity>
          </View>
        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  greeting: {
    fontSize: 14,
    fontWeight: "500",
  },
  userName: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 2,
  },
  headerIcons: {
    flexDirection: "row",
    gap: 12,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    paddingBottom: 100,
  },
  section: {
    marginTop: 24,
    paddingHorizontal: 24,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  carousel: {
    marginHorizontal: -24,
    paddingLeft: 24,
  },
  suggestionCard: {
    width: width * 0.7,
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    marginRight: 16,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    alignSelf: "flex-start",
    marginBottom: 12,
  },
  tagText: {
    fontSize: 12,
    fontWeight: "700",
  },
  suggestionTitle: {
    fontSize: 18,
    fontWeight: "700",
    lineHeight: 24,
    height: 48,
  },
  suggestionFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timeText: {
    fontSize: 12,
    fontWeight: "500",
  },
  saveBtn: {
    padding: 4,
  },
  strategyGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginHorizontal: -6,
  },
  strategyCard: {
    width: "46.5%",
    margin: "1.75%",
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  strategyIcon: {
    fontSize: 24,
  },
  strategyName: {
    fontSize: 14,
    fontWeight: "700",
  },
  strategyDesc: {
    fontSize: 11,
  },
  noteItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
  },
  noteIcon: {
    width: 44,
    height: 44,
    borderRadius: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  noteTitle: {
    fontSize: 15,
    fontWeight: "700",
  },
  noteDate: {
    fontSize: 12,
    marginTop: 2,
  },
  actionBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: BrandColors.primary,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 16,
    alignSelf: "flex-start",
  },
  actionBadgeText: {
    color: "#fff",
    fontWeight: "800",
    fontSize: 14,
  },
});
