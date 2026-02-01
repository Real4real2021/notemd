import { useTabBar } from "@/components/TabBarContext";
import { useColorScheme } from "@/components/useColorScheme";
import Colors, { BrandColors } from "@/constants/Colors";
import { NoteMetadata, Storage } from "@/utils/storage";
import * as Haptics from "expo-haptics";
import { useFocusEffect, useRouter } from "expo-router";
import {
    BookOpen,
    ChevronRight,
    Clock,
    Filter,
    Plus,
    Search,
    X,
} from "lucide-react-native";
import React, { useState } from "react";
import {
    Dimensions,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import Animated, {
    Extrapolation,
    FadeInDown,
    LinearTransition,
    SlideInRight,
    SlideOutRight,
    interpolate,
    useAnimatedScrollHandler,
    useAnimatedStyle,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";
import {
    SafeAreaView,
    useSafeAreaInsets,
} from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

export default function NotesListScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];

  const [notes, setNotes] = useState<NoteMetadata[]>([]);
  const [categories, setCategories] = useState<string[]>(["All"]);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const [isSearchVisible, setIsSearchVisible] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const insets = useSafeAreaInsets();
  const { tabBarOpacity } = useTabBar();

  // Animation values
  const scrollY = useSharedValue(0);
  const lastScrollY = useSharedValue(0);
  const headerVisible = useSharedValue(1); // 1 = fully visible, 0 = hidden

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const currentScrollY = event.contentOffset.y;
      const delta = currentScrollY - lastScrollY.value;

      // Hide if scrolling down and past a small threshold
      if (currentScrollY > 50 && delta > 0) {
        headerVisible.value = withTiming(0, { duration: 300 });
      }
      // Show immediately if scrolling up
      else if (delta < -10 || currentScrollY <= 0) {
        headerVisible.value = withTiming(1, { duration: 300 });
      }

      scrollY.value = currentScrollY;

      if (currentScrollY < 20) {
        tabBarOpacity.value = withTiming(1, { duration: 200 });
      } else if (delta < -10) {
        tabBarOpacity.value = withTiming(1, { duration: 200 });
      } else if (delta > 10 && currentScrollY > 100) {
        tabBarOpacity.value = withTiming(0, { duration: 200 });
      }

      lastScrollY.value = currentScrollY;
    },
  });

  useFocusEffect(
    React.useCallback(() => {
      tabBarOpacity.value = 1;
    }, []),
  );

  const headerAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: headerVisible.value,
      transform: [
        {
          translateY: interpolate(
            headerVisible.value,
            [0, 1],
            [-20, 0],
            Extrapolation.CLAMP,
          ),
        },
      ],
      height: interpolate(
        headerVisible.value,
        [0, 1],
        [0, 100], // Matches minHeight in styles
        Extrapolation.CLAMP,
      ),
      overflow: "hidden",
      marginBottom: interpolate(
        headerVisible.value,
        [0, 1],
        [-20, 0],
        Extrapolation.CLAMP,
      ),
    };
  });

  const categoryAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: headerVisible.value,
      height: interpolate(
        headerVisible.value,
        [0, 1],
        [0, 50],
        Extrapolation.CLAMP,
      ),
      marginBottom: interpolate(
        headerVisible.value,
        [0, 1],
        [0, 16],
        Extrapolation.CLAMP,
      ),
      overflow: "hidden",
    };
  });

  const persistentSearchStyle = useAnimatedStyle(() => {
    const opacity = interpolate(
      headerVisible.value,
      [0, 0.5],
      [1, 0],
      Extrapolation.CLAMP,
    );
    return {
      opacity,
      pointerEvents: headerVisible.value < 0.5 ? "auto" : ("none" as any),
    };
  });

  const fetchNotes = async () => {
    const index = await Storage.getNotesIndex();
    setNotes(index);

    // Extract unique strategies and tags
    const strategies = [...new Set(index.map((n) => n.strategy))];
    const allTags = index.flatMap((n) => n.tags || []);
    const uniqueTags = [...new Set(allTags)];

    setCategories(["All", ...strategies, ...uniqueTags]);
  };

  // Refresh whenever the screen is focused
  useFocusEffect(
    React.useCallback(() => {
      fetchNotes();
    }, []),
  );

  const filteredNotes = notes.filter((n) => {
    const matchesCategory =
      selectedCategory === "All" ||
      n.strategy === selectedCategory ||
      (n.tags && n.tags.includes(selectedCategory));

    const matchesSearch =
      searchQuery === "" ||
      n.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      n.strategy.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (n.tags &&
        n.tags.some((t) =>
          t.toLowerCase().includes(searchQuery.toLowerCase()),
        ));

    return matchesCategory && matchesSearch;
  });

  const formatDate = (timestamp: number) => {
    const date = new Date(timestamp);
    return (
      date.toLocaleDateString() +
      " • " +
      date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <Animated.View
          style={[
            headerAnimatedStyle,
            {
              backgroundColor: colors.background,
              paddingHorizontal: 24,
              paddingVertical: 10,
              zIndex: 10,
            },
          ]}
        >
          <Animated.View layout={LinearTransition}>
            {!isSearchVisible ? (
              <Animated.View
                entering={SlideInRight.duration(300)}
                exiting={SlideOutRight.duration(300)}
                style={styles.headerContent}
              >
                <Text style={[styles.title, { color: colors.text }]}>
                  My Notes
                </Text>
                <View style={styles.headerIcons}>
                  <TouchableOpacity
                    style={[styles.iconBtn, { backgroundColor: colors.card }]}
                    onPress={() => {
                      setIsSearchVisible(true);
                      Haptics.selectionAsync();
                    }}
                  >
                    <Search size={20} color={colors.text} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={[styles.iconBtn, { backgroundColor: colors.card }]}
                  >
                    <Filter size={20} color={colors.text} />
                  </TouchableOpacity>
                </View>
              </Animated.View>
            ) : (
              <Animated.View
                entering={SlideInRight.duration(300)}
                exiting={SlideOutRight.duration(300)}
                style={[styles.searchBar, { backgroundColor: colors.card }]}
              >
                <Search size={18} color={colors.tabIconDefault} />
                <TextInput
                  autoFocus
                  placeholder="Search notes, tags, strategies..."
                  placeholderTextColor={colors.tabIconDefault + "80"}
                  style={[styles.searchInput, { color: colors.text }]}
                  value={searchQuery}
                  onChangeText={setSearchQuery}
                />
                <TouchableOpacity
                  onPress={() => {
                    setIsSearchVisible(false);
                    setSearchQuery("");
                  }}
                >
                  <X size={18} color={colors.tabIconDefault} />
                </TouchableOpacity>
              </Animated.View>
            )}
          </Animated.View>
        </Animated.View>

        {/* Persistent Search Button when header is hidden */}
        {!isSearchVisible && (
          <Animated.View
            style={[
              styles.persistentSearch,
              persistentSearchStyle,
              {
                backgroundColor: colors.card,
                top: Math.max(insets.top, 10),
              },
            ]}
          >
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => {
                headerVisible.value = withTiming(1);
                setIsSearchVisible(true);
                Haptics.selectionAsync();
              }}
            >
              <Search size={20} color={colors.text} />
            </TouchableOpacity>
          </Animated.View>
        )}

        <Animated.View style={categoryAnimatedStyle}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.categoryScroll}
          >
            {categories.map((cat) => (
              <TouchableOpacity
                key={cat}
                onPress={() => {
                  setSelectedCategory(cat);
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                }}
                style={[
                  styles.categoryChip,
                  {
                    backgroundColor:
                      selectedCategory === cat
                        ? BrandColors.primary
                        : colors.card,
                    borderColor:
                      selectedCategory === cat
                        ? BrandColors.primary
                        : colors.border,
                  },
                ]}
              >
                <Text
                  style={[
                    styles.categoryText,
                    {
                      color:
                        selectedCategory === cat
                          ? "#fff"
                          : colors.tabIconDefault,
                    },
                  ]}
                >
                  {cat}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </Animated.View>

        <Animated.ScrollView
          contentContainerStyle={styles.listContent}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
        >
          {filteredNotes.length > 0 ? (
            filteredNotes.map((note, index) => (
              <Animated.View
                key={note.id}
                entering={FadeInDown.delay(index * 100)}
              >
                <TouchableOpacity
                  style={[
                    styles.noteCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => router.push(`/notes/${note.id}`)}
                >
                  {/* Color Accent Bar */}
                  <View
                    style={[
                      styles.colorAccent,
                      { backgroundColor: note.color || BrandColors.primary },
                    ]}
                  />

                  <View style={[styles.cardHeader, { paddingLeft: 12 }]}>
                    <Text
                      style={[styles.noteTitle, { color: colors.text }]}
                      numberOfLines={1}
                    >
                      {note.title}
                    </Text>
                    <View
                      style={[
                        styles.strategyBadge,
                        { backgroundColor: BrandColors.primary + "20" },
                      ]}
                    >
                      <Text
                        style={[
                          styles.strategyText,
                          { color: BrandColors.primary },
                        ]}
                      >
                        {note.strategy}
                      </Text>
                    </View>
                  </View>

                  <View style={styles.cardBody}>
                    <Text
                      style={[
                        styles.noteSummary,
                        { color: colors.text + "80" },
                      ]}
                      numberOfLines={2}
                    >
                      {note.summary || "No summary available..."}
                    </Text>

                    {note.tags && note.tags.length > 0 && (
                      <View style={styles.cardTags}>
                        {note.tags.map((tag) => (
                          <View
                            key={tag}
                            style={[
                              styles.tagPill,
                              {
                                backgroundColor:
                                  (note.color || BrandColors.primary) + "15",
                              },
                            ]}
                          >
                            <Text
                              style={[
                                styles.tagPillText,
                                { color: note.color || BrandColors.primary },
                              ]}
                            >
                              #{tag}
                            </Text>
                          </View>
                        ))}
                      </View>
                    )}
                  </View>

                  <View style={styles.cardFooter}>
                    <View style={styles.timestampRow}>
                      <Clock size={12} color={colors.tabIconDefault} />
                      <Text
                        style={[
                          styles.timestampText,
                          { color: colors.tabIconDefault },
                        ]}
                      >
                        {formatDate(note.createdAt)}
                      </Text>
                    </View>
                    <ChevronRight size={16} color={colors.tabIconDefault} />
                  </View>
                </TouchableOpacity>
              </Animated.View>
            ))
          ) : searchQuery !== "" ? (
            <View style={styles.emptyState}>
              <Search
                size={64}
                color={colors.tabIconDefault}
                style={{ opacity: 0.3 }}
              />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No results found
              </Text>
              <Text
                style={[styles.emptyDesc, { color: colors.tabIconDefault }]}
              >
                We couldn't find any notes matching "{searchQuery}". Try a
                different keyword.
              </Text>
            </View>
          ) : (
            <View style={styles.emptyState}>
              <BookOpen
                size={64}
                color={colors.tabIconDefault}
                style={{ opacity: 0.3 }}
              />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                Start your legacy
              </Text>
              <Text
                style={[styles.emptyDesc, { color: colors.tabIconDefault }]}
              >
                Your thoughts and strategies will appear here. Tap the + to
                create your first note.
              </Text>
            </View>
          )}
        </Animated.ScrollView>

        <TouchableOpacity
          style={[styles.fab, { backgroundColor: BrandColors.primary }]}
          onPress={() => {
            router.push("/notes/create");
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          }}
        >
          <Plus size={30} color="#fff" />
        </TouchableOpacity>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    minHeight: 100,
    justifyContent: "flex-end",
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    borderRadius: 16,
    height: 50,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
  },
  title: {
    fontSize: 28,
    fontWeight: "900",
  },
  persistentSearch: {
    position: "absolute",
    right: 24,
    zIndex: 20,
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  headerIcons: {
    flexDirection: "row",
    gap: 12,
  },
  iconBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryContainer: {
    marginBottom: 16,
  },
  categoryScroll: {
    paddingHorizontal: 24,
    gap: 10,
  },
  categoryChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    borderWidth: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  categoryText: {
    fontSize: 14,
    fontWeight: "700",
  },
  listContent: {
    paddingHorizontal: 24,
    paddingBottom: 120,
    gap: 16,
  },
  noteCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: "800",
    flex: 1,
    marginRight: 10,
  },
  strategyBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  strategyText: {
    fontSize: 10,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  noteSummary: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 12,
  },
  colorAccent: {
    position: "absolute",
    left: 0,
    top: 20,
    bottom: 20,
    width: 4,
    borderRadius: 2,
  },
  cardBody: {
    paddingLeft: 12,
  },
  cardTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 16,
  },
  tagPill: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  tagPillText: {
    fontSize: 10,
    fontWeight: "700",
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
    paddingTop: 16,
    paddingLeft: 12,
  },
  timestampRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timestampText: {
    fontSize: 12,
    fontWeight: "500",
  },
  emptyState: {
    alignItems: "center",
    marginTop: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 22,
    fontWeight: "800",
    marginTop: 20,
  },
  emptyDesc: {
    textAlign: "center",
    fontSize: 16,
    lineHeight: 24,
    marginTop: 10,
    opacity: 0.6,
  },
  fab: {
    position: "absolute",
    bottom: 100, // Above tab bar
    right: 24,
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: BrandColors.primary,
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 10,
  },
});
