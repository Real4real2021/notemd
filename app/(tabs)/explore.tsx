import { useTabBar } from "@/components/TabBarContext";
import { useColorScheme } from "@/components/useColorScheme";
import Colors, { BrandColors } from "@/constants/Colors";
import { Storage } from "@/utils/storage";
import { useFocusEffect, useRouter } from "expo-router";
import {
  ArrowUpRight,
  Clock,
  Hash,
  Search,
  TrendingUp,
  User,
  X,
} from "lucide-react-native";
import React, { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  Image,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Animated, {
  FadeInDown,
  useAnimatedScrollHandler,
  useSharedValue,
  withTiming
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");

interface Article {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  author: string;
  url: string;
  time: string;
  category: string;
}

const TOPICS = [
  {
    id: "note-taking",
    name: "Note-taking",
    count: "Latest trends",
    icon: "📝",
  },
  { id: "productivity", name: "Productivity", count: "Deep work", icon: "🚀" },
  {
    id: "zettelkasten",
    name: "Zettelkasten",
    count: "Knowledge graph",
    icon: "🗃️",
  },
  { id: "learning", name: "Learning", count: "Active recall", icon: "🧠" },
];

const TAGS = [
  "PKM",
  "SecondBrain",
  "Writing",
  "Research",
  "Focus",
  "Habits",
  "Philosophy",
  "Design",
];

export default function ExploreScreen() {
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];

  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [interest, setInterest] = useState("note-taking");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeQuery, setActiveQuery] = useState("");
  const [isSearchFocused, setIsSearchFocused] = useState(false);

  const { tabBarOpacity } = useTabBar();
  const lastScrollY = useSharedValue(0);

  const scrollHandler = useAnimatedScrollHandler({
    onScroll: (event) => {
      const y = event.contentOffset.y;
      const delta = y - lastScrollY.value;

      if (y < 20) {
        tabBarOpacity.value = withTiming(1, { duration: 200 });
      } else if (delta < -10) {
        tabBarOpacity.value = withTiming(1, { duration: 200 });
      } else if (delta > 10 && y > 100) {
        tabBarOpacity.value = withTiming(0, { duration: 200 });
      }

      lastScrollY.value = y;
    },
  });

  useFocusEffect(
    React.useCallback(() => {
      tabBarOpacity.value = 1;
    }, [tabBarOpacity]),
  );

  useEffect(() => {
    async function getInitialInterest() {
      const data = await Storage.getUserData();
      if (data?.interest) {
        setInterest(data.interest.toLowerCase().replace(/\s+/g, "-"));
        setActiveQuery(data.interest);
      } else {
        setActiveQuery("note-taking");
      }
    }
    getInitialInterest();
  }, []);

  const fetchArticles = useCallback(
    async (query: string, pageNum: number, isRefresh = false) => {
      if (loading || (!hasMore && !isRefresh)) return;

      try {
        setLoading(true);
        const limit = pageNum === 1 ? 8 : 5;
        // Use rss2json for Medium tag search
        const feedUrl = `https://medium.com/feed/tag/${encodeURIComponent(query.replace(/\s+/g, "-"))}`;
        const response = await fetch(
          `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`,
        );
        const data = await response.json();

        if (data.status === "ok") {
          const items = data.items.map((item: any) => {
            // Extract a clean description from content
            const cleanDesc =
              item.description.replace(/<[^>]*>?/gm, "").substring(0, 100) +
              "...";

            // Create a more stable unique ID
            const stableId =
              item.guid || item.link || `${item.title}-${item.pubDate}`;

            return {
              id: stableId,
              title: item.title,
              description: cleanDesc,
              thumbnail:
                item.thumbnail ||
                "https://images.unsplash.com/photo-1517842645767-c639042777db?q=80&w=500&auto=format&fit=crop",
              author: item.author,
              url: item.link,
              time: "5 min read",
              category: query,
            };
          });

          const slicedItems = items.slice(0, limit);

          if (isRefresh) {
            setArticles(slicedItems);
            setHasMore(items.length > limit);
          } else {
            setArticles((prev) => {
              const existingIds = new Set(prev.map((a) => a.id));
              const uniqueNewItems = slicedItems.filter(
                (item: Article) => !existingIds.has(item.id),
              );
              return [...prev, ...uniqueNewItems];
            });
            // If we didn't get any new unique items, we've probably reached the end of the RSS feed
            setHasMore(slicedItems.length > 0 && items.length > limit);
          }
        } else {
          setHasMore(false);
        }
      } catch (error) {
        console.error("Error fetching articles:", error);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [loading, hasMore],
  );

  useEffect(() => {
    if (activeQuery) {
      fetchArticles(activeQuery, 1, true);
    }
  }, [activeQuery]);

  const onRefresh = () => {
    setRefreshing(true);
    setPage(1);
    fetchArticles(activeQuery, 1, true);
  };

  const onEndReached = () => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchArticles(activeQuery, nextPage);
    }
  };

  const handleSearch = () => {
    if (searchQuery.trim()) {
      setActiveQuery(searchQuery.trim());
      setPage(1);
      setIsSearchFocused(false);
    }
  };

  const handleTopicPress = (topic: string) => {
    setActiveQuery(topic);
    setSearchQuery(topic);
    setPage(1);
    setIsSearchFocused(false);
  };

  const renderArticleCard = ({
    item,
    index,
  }: {
    item: Article;
    index: number;
  }) => (
    <Animated.View
      entering={FadeInDown.delay(index * 100)}
      style={[
        styles.articleCard,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <TouchableOpacity
        onPress={() =>
          router.push({
            pathname: "/notes/external",
            params: {
              url: item.url,
              title: item.title,
              category: item.category,
              color: BrandColors.primary,
            },
          })
        }
      >
        <Image source={{ uri: item.thumbnail }} style={styles.articleImage} />
        <View style={styles.articleInfo}>
          <Text
            style={[styles.articleTitle, { color: colors.text }]}
            numberOfLines={2}
          >
            {item.title}
          </Text>
          <Text
            style={[styles.articleDesc, { color: colors.tabIconDefault }]}
            numberOfLines={2}
          >
            {item.description}
          </Text>
          <View style={styles.articleFooter}>
            <View style={styles.row}>
              <User size={14} color={BrandColors.primary} />
              <Text style={[styles.footerText, { color: colors.text }]}>
                {item.author}
              </Text>
            </View>
            <View style={styles.row}>
              <Clock size={14} color={colors.tabIconDefault} />
              <Text
                style={[styles.footerText, { color: colors.tabIconDefault }]}
              >
                {item.time}
              </Text>
            </View>
          </View>
        </View>
      </TouchableOpacity>
    </Animated.View>
  );

  const renderHeader = () => (
    <View style={styles.headerArea}>
      {isSearchFocused && (
        <Animated.View entering={FadeInDown.duration(400)}>
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <TrendingUp size={20} color={BrandColors.primary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Trending Topics
              </Text>
            </View>
            <View style={styles.topicGrid}>
              {TOPICS.map((topic) => (
                <TouchableOpacity
                  key={topic.id}
                  style={[
                    styles.topicCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => handleTopicPress(topic.id)}
                >
                  <Text style={styles.topicIcon}>{topic.icon}</Text>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.topicName, { color: colors.text }]}>
                      {topic.name}
                    </Text>
                    <Text
                      style={[
                        styles.topicCount,
                        { color: colors.tabIconDefault },
                      ]}
                    >
                      {topic.count}
                    </Text>
                  </View>
                  <ArrowUpRight size={16} color={colors.tabIconDefault} />
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Hash size={20} color={BrandColors.secondary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Explore by Tags
              </Text>
            </View>
            <View style={styles.tagCloud}>
              {TAGS.map((tag) => (
                <TouchableOpacity
                  key={tag}
                  style={[
                    styles.tag,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                  onPress={() => handleTopicPress(tag)}
                >
                  <Text style={[styles.tagText, { color: colors.text }]}>
                    #{tag}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </Animated.View>
      )}

      <View style={styles.section}>
        <Text
          style={[
            styles.sectionTitle,
            { color: colors.text, marginBottom: 16 },
          ]}
        >
          Recommended for you
        </Text>
      </View>
    </View>
  );

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <View style={styles.searchBarContainer}>
          <View
            style={[
              styles.searchBar,
              { backgroundColor: colors.card, borderColor: colors.border },
            ]}
          >
            <Search size={20} color={colors.tabIconDefault} />
            <TextInput
              placeholder="Search topics or interests..."
              placeholderTextColor={colors.tabIconDefault + "80"}
              style={[styles.searchInput, { color: colors.text }]}
              value={searchQuery}
              onChangeText={setSearchQuery}
              onSubmitEditing={handleSearch}
              onFocus={() => setIsSearchFocused(true)}
            />
            {searchQuery !== "" && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <X size={18} color={colors.tabIconDefault} />
              </TouchableOpacity>
            )}
          </View>
        </View>

        <Animated.FlatList
          data={articles}
          keyExtractor={(item) => item.id}
          renderItem={renderArticleCard}
          ListHeaderComponent={renderHeader}
          contentContainerStyle={styles.scrollContent}
          onRefresh={onRefresh}
          refreshing={refreshing}
          onEndReached={onEndReached}
          onEndReachedThreshold={0.5}
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          ListEmptyComponent={() =>
            !loading ? (
              <View style={styles.emptyState}>
                <Text style={{ color: colors.tabIconDefault }}>
                  No articles found for "{activeQuery}"
                </Text>
              </View>
            ) : null
          }
          ListFooterComponent={() =>
            loading && !refreshing ? (
              <View style={styles.loader}>
                <ActivityIndicator color={BrandColors.primary} />
              </View>
            ) : null
          }
        />
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  searchBarContainer: {
    padding: 20,
    backgroundColor: "transparent",
  },
  searchBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    height: 54,
    borderRadius: 18,
    borderWidth: 1,
    gap: 12,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  headerArea: {
    marginBottom: 8,
  },
  section: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
  },
  topicGrid: {
    gap: 12,
  },
  topicCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    gap: 16,
  },
  topicIcon: {
    fontSize: 24,
  },
  topicName: {
    fontSize: 16,
    fontWeight: "700",
  },
  topicCount: {
    fontSize: 12,
    marginTop: 2,
  },
  tagCloud: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 10,
  },
  tag: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 14,
    borderWidth: 1,
  },
  tagText: {
    fontSize: 13,
    fontWeight: "600",
  },
  articleCard: {
    borderRadius: 24,
    borderWidth: 1,
    marginBottom: 20,
    overflow: "hidden",
  },
  articleImage: {
    width: "100%",
    height: 180,
  },
  articleInfo: {
    padding: 16,
  },
  articleTitle: {
    fontSize: 18,
    fontWeight: "800",
    marginBottom: 8,
    lineHeight: 24,
  },
  articleDesc: {
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 16,
  },
  articleFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  footerText: {
    fontSize: 12,
    fontWeight: "600",
  },
  loader: {
    paddingVertical: 20,
    alignItems: "center",
  },
  emptyState: {
    padding: 40,
    alignItems: "center",
  },
});
