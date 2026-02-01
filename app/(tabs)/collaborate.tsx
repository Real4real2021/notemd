import { useTabBar } from "@/components/TabBarContext";
import { useColorScheme } from "@/components/useColorScheme";
import Colors, { BrandColors } from "@/constants/Colors";
import { useFocusEffect } from "expo-router";
import {
    Bookmark,
    Globe,
    Heart,
    Lock,
    MessageSquare,
    Share2,
    Users,
} from "lucide-react-native";
import React, { useState } from "react";
import { Image, StyleSheet, Text, TouchableOpacity, View } from "react-native";
import Animated, {
    FadeInUp,
    useAnimatedScrollHandler,
    useSharedValue,
    withTiming,
} from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

const PUBLIC_NOTES = [
  {
    id: "1",
    user: "Alex Rivera",
    avatar: "https://i.pravatar.cc/150?u=1",
    title: "Quantum Computing for Dummies",
    strategy: "Zettelkasten",
    likes: 124,
    comments: 18,
    tags: ["Physics", "Tech"],
    color: BrandColors.primary,
  },
  {
    id: "2",
    user: "Sarah Chen",
    avatar: "https://i.pravatar.cc/150?u=2",
    title: "Productivity Habits that actually work",
    strategy: "Cornell Method",
    likes: 856,
    comments: 42,
    tags: ["Productivity", "Self-care"],
    color: BrandColors.secondary,
  },
];

export default function CollaborateScreen() {
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];
  const [activeTab, setActiveTab] = useState<"public" | "shared">("public");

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

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <View style={styles.tabContainer}>
          <TouchableOpacity
            onPress={() => setActiveTab("public")}
            style={[
              styles.tab,
              activeTab === "public" && {
                borderBottomColor: BrandColors.primary,
                borderBottomWidth: 3,
              },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color:
                    activeTab === "public"
                      ? colors.text
                      : colors.tabIconDefault,
                },
              ]}
            >
              Public Feed
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setActiveTab("shared")}
            style={[
              styles.tab,
              activeTab === "shared" && {
                borderBottomColor: BrandColors.primary,
                borderBottomWidth: 3,
              },
            ]}
          >
            <Text
              style={[
                styles.tabText,
                {
                  color:
                    activeTab === "shared"
                      ? colors.text
                      : colors.tabIconDefault,
                },
              ]}
            >
              Shared with Me
            </Text>
          </TouchableOpacity>
        </View>

        <Animated.ScrollView
          onScroll={scrollHandler}
          scrollEventThrottle={16}
          contentContainerStyle={styles.feedContent}
        >
          {activeTab === "public" ? (
            <>
              <View
                style={[
                  styles.shareCard,
                  { backgroundColor: BrandColors.primary },
                ]}
              >
                <Globe color="#fff" size={32} />
                <View style={{ flex: 1, marginLeft: 16 }}>
                  <Text style={styles.shareTitle}>Publish your knowledge</Text>
                  <Text style={styles.shareDesc}>
                    Share your findings with researchers worldwide.
                  </Text>
                </View>
                <TouchableOpacity style={styles.publishBtn}>
                  <Text style={styles.publishText}>Publish</Text>
                </TouchableOpacity>
              </View>

              <Text style={[styles.sectionTitle, { color: colors.text }]}>
                Trending Notes
              </Text>

              {PUBLIC_NOTES.map((note, index) => (
                <Animated.View
                  key={note.id}
                  entering={FadeInUp.delay(index * 200)}
                  style={[
                    styles.noteCard,
                    {
                      backgroundColor: colors.card,
                      borderColor: colors.border,
                    },
                  ]}
                >
                  <View style={styles.noteHeader}>
                    <Image
                      source={{ uri: note.avatar }}
                      style={styles.avatar}
                    />
                    <View style={{ flex: 1, marginLeft: 10 }}>
                      <Text style={[styles.userName, { color: colors.text }]}>
                        {note.user}
                      </Text>
                      <View style={styles.row}>
                        <Text
                          style={[styles.strategyTag, { color: note.color }]}
                        >
                          {note.strategy}
                        </Text>
                      </View>
                    </View>
                    <TouchableOpacity>
                      <Share2 size={18} color={colors.tabIconDefault} />
                    </TouchableOpacity>
                  </View>

                  <Text style={[styles.noteTitle, { color: colors.text }]}>
                    {note.title}
                  </Text>

                  <View style={styles.tagRow}>
                    {note.tags.map((tag) => (
                      <View
                        key={tag}
                        style={[styles.tag, { backgroundColor: colors.border }]}
                      >
                        <Text
                          style={[
                            styles.tagText,
                            { color: colors.tabIconDefault },
                          ]}
                        >
                          {tag}
                        </Text>
                      </View>
                    ))}
                  </View>

                  <View style={styles.noteFooter}>
                    <View style={styles.row}>
                      <TouchableOpacity style={styles.actionBtn}>
                        <Heart size={18} color={BrandColors.accent} />
                        <Text
                          style={[
                            styles.actionText,
                            { color: colors.tabIconDefault },
                          ]}
                        >
                          {note.likes}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity style={styles.actionBtn}>
                        <MessageSquare
                          size={18}
                          color={colors.tabIconDefault}
                        />
                        <Text
                          style={[
                            styles.actionText,
                            { color: colors.tabIconDefault },
                          ]}
                        >
                          {note.comments}
                        </Text>
                      </TouchableOpacity>
                    </View>
                    <TouchableOpacity>
                      <Bookmark size={18} color={colors.tabIconDefault} />
                    </TouchableOpacity>
                  </View>
                </Animated.View>
              ))}
            </>
          ) : (
            <View style={styles.emptyState}>
              <Lock
                color={colors.tabIconDefault}
                size={64}
                style={{ opacity: 0.3 }}
              />
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No shared notes yet
              </Text>
              <Text
                style={[styles.emptyDesc, { color: colors.tabIconDefault }]}
              >
                Notes shared directly with you will appear here for
                collaborative editing.
              </Text>
              <TouchableOpacity
                style={[
                  styles.inviteBtn,
                  {
                    backgroundColor: colors.card,
                    borderColor: BrandColors.primary,
                  },
                ]}
              >
                <Users size={20} color={BrandColors.primary} />
                <Text style={{ color: BrandColors.primary, fontWeight: "700" }}>
                  Invite Collaborators
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </Animated.ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  tabContainer: {
    flexDirection: "row",
    height: 50,
    borderBottomWidth: 1,
    borderBottomColor: "rgba(0,0,0,0.05)",
  },
  tab: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  tabText: {
    fontSize: 14,
    fontWeight: "700",
  },
  feedContent: {
    padding: 20,
    paddingBottom: 100,
  },
  shareCard: {
    flexDirection: "row",
    alignItems: "center",
    padding: 20,
    borderRadius: 24,
    marginBottom: 30,
  },
  shareTitle: {
    color: "#fff",
    fontSize: 18,
    fontWeight: "800",
  },
  shareDesc: {
    color: "rgba(255,255,255,0.8)",
    fontSize: 12,
    marginTop: 4,
  },
  publishBtn: {
    backgroundColor: "#fff",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
  },
  publishText: {
    color: BrandColors.primary,
    fontWeight: "800",
    fontSize: 13,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginBottom: 20,
  },
  noteCard: {
    borderRadius: 24,
    padding: 20,
    borderWidth: 1,
    marginBottom: 16,
  },
  noteHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
  },
  userName: {
    fontSize: 15,
    fontWeight: "700",
  },
  strategyTag: {
    fontSize: 11,
    fontWeight: "600",
  },
  noteTitle: {
    fontSize: 18,
    fontWeight: "800",
    lineHeight: 26,
    marginBottom: 12,
  },
  tagRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 20,
  },
  tag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  tagText: {
    fontSize: 11,
    fontWeight: "600",
  },
  noteFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: "rgba(0,0,0,0.05)",
    paddingTop: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  actionBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  actionText: {
    fontSize: 13,
    fontWeight: "600",
  },
  emptyState: {
    alignItems: "center",
    marginTop: 80,
    paddingHorizontal: 40,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: "800",
    marginTop: 20,
  },
  emptyDesc: {
    textAlign: "center",
    fontSize: 14,
    lineHeight: 22,
    marginTop: 10,
    marginBottom: 30,
  },
  inviteBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 14,
    borderWidth: 1.5,
  },
});
