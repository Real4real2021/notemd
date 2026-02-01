import { useColorScheme } from "@/components/useColorScheme";
import Colors, { BrandColors } from "@/constants/Colors";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Clock, Globe, Share2, User } from "lucide-react-native";
import { NodeHtmlMarkdown } from "node-html-markdown";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Linking,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Markdown from "react-native-markdown-display";
import Animated, { FadeIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function ExternalArticleScreen() {
  const { url, title, category, color } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];

  const [content, setContent] = useState<string>("");
  const [author, setAuthor] = useState<string>("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchArticle() {
      if (typeof url !== "string") return;

      try {
        setLoading(true);
        // Use rss2json to get the content for this specific URL
        // We fetch the feed again and find the item with this link
        const feedUrl =
          category === "Medium"
            ? "https://medium.com/feed/tag/note-taking"
            : "https://zettelkasten.de/posts/index.xml";

        const response = await fetch(
          `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(feedUrl)}`,
        );
        const data = await response.json();

        if (data.status === "ok") {
          const item = data.items.find((i: any) => i.link === url);
          if (item) {
            const nhm = new NodeHtmlMarkdown();
            // RSS content is often in item.content or item.description
            const htmlContent = item.content || item.description || "";
            setContent(nhm.translate(htmlContent));
            setAuthor(item.author || "");
          } else {
            setContent(
              "# Content Not Found\n\nWe couldn't retrieve the full content for this article. You can view the original source below.",
            );
          }
        }
      } catch (error) {
        console.error("Error fetching article:", error);
        setContent(
          "# Error Loading Content\n\nThere was a problem fetching the article content.",
        );
      } finally {
        setLoading(false);
      }
    }
    fetchArticle();
  }, [url]);

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={BrandColors.primary} />
        <Text style={{ color: colors.tabIconDefault, marginTop: 12 }}>
          Fetching Article...
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft color={colors.text} size={24} />
          </TouchableOpacity>

          <View style={styles.headerActions}>
            <TouchableOpacity
              style={styles.actionBtn}
              onPress={() => Linking.openURL(url as string)}
            >
              <Globe size={20} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <Share2 size={20} color={colors.text} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Animated.View entering={FadeIn.duration(600)}>
            <View style={styles.metaRow}>
              <View
                style={[
                  styles.tag,
                  {
                    backgroundColor:
                      ((color as string) || BrandColors.primary) + "20",
                  },
                ]}
              >
                <Text
                  style={[
                    styles.tagText,
                    { color: (color as string) || BrandColors.primary },
                  ]}
                >
                  {category}
                </Text>
              </View>
              <View style={styles.row}>
                <Clock size={14} color={colors.tabIconDefault} />
                <Text
                  style={[styles.dateText, { color: colors.tabIconDefault }]}
                >
                  External Article
                </Text>
              </View>
            </View>

            <Text style={[styles.title, { color: colors.text }]}>{title}</Text>

            {author && (
              <View
                style={[styles.authorRow, { borderBottomColor: colors.border }]}
              >
                <View
                  style={[styles.authorBadge, { backgroundColor: colors.card }]}
                >
                  <User size={16} color={BrandColors.primary} />
                </View>
                <Text style={[styles.authorText, { color: colors.text }]}>
                  {author}
                </Text>
              </View>
            )}

            <View style={styles.markdownContainer}>
              <Markdown
                style={{
                  body: { color: colors.text, fontSize: 16, lineHeight: 26 },
                  heading1: {
                    color: BrandColors.primary,
                    fontWeight: "900",
                    marginTop: 24,
                    marginBottom: 12,
                  },
                  heading2: {
                    color: BrandColors.secondary,
                    fontWeight: "800",
                    marginTop: 20,
                    marginBottom: 10,
                  },
                  paragraph: { marginBottom: 16 },
                  blockquote: {
                    backgroundColor: colors.card,
                    borderLeftColor: BrandColors.primary,
                    borderLeftWidth: 4,
                    padding: 12,
                    marginVertical: 12,
                  },
                  image: {
                    borderRadius: 12,
                    marginVertical: 16,
                  },
                  link: {
                    color: BrandColors.primary,
                    textDecorationLine: "underline",
                  },
                }}
              >
                {content}
              </Markdown>

              <View
                style={[
                  styles.sourceBox,
                  { backgroundColor: colors.card, borderColor: colors.border },
                ]}
              >
                <Text
                  style={[styles.sourceText, { color: colors.tabIconDefault }]}
                >
                  Original Source:
                </Text>
                <TouchableOpacity
                  onPress={() => Linking.openURL(url as string)}
                >
                  <Text
                    style={[styles.urlText, { color: BrandColors.primary }]}
                    numberOfLines={1}
                  >
                    {url}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </Animated.View>
        </ScrollView>

        <View
          style={[
            styles.footer,
            {
              borderTopColor: colors.border,
              backgroundColor: colors.background,
            },
          ]}
        >
          <View style={styles.lockedBadge}>
            <Text style={styles.lockedText}>READ-ONLY SOURCE</Text>
          </View>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  centered: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  headerActions: {
    flexDirection: "row",
    gap: 16,
  },
  actionBtn: {
    width: 40,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
  },
  content: {
    padding: 24,
    paddingBottom: 150,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  tag: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 12,
  },
  tagText: {
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
  },
  dateText: {
    fontSize: 12,
    fontWeight: "600",
  },
  title: {
    fontSize: 32,
    fontWeight: "900",
    marginBottom: 16,
    lineHeight: 40,
  },
  authorRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingBottom: 20,
    marginBottom: 24,
    borderBottomWidth: 1,
  },
  authorBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: "center",
    alignItems: "center",
  },
  authorText: {
    fontSize: 16,
    fontWeight: "600",
  },
  markdownContainer: {
    flex: 1,
  },
  sourceBox: {
    marginTop: 40,
    padding: 20,
    borderRadius: 20,
    borderWidth: 1,
  },
  sourceText: {
    fontSize: 12,
    fontWeight: "700",
    marginBottom: 8,
    textTransform: "uppercase",
  },
  urlText: {
    fontSize: 14,
    fontWeight: "500",
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    padding: 20,
    paddingBottom: 40,
    alignItems: "center",
    borderTopWidth: 1,
  },
  lockedBadge: {
    backgroundColor: BrandColors.primary + "15",
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: BrandColors.primary + "30",
  },
  lockedText: {
    color: BrandColors.primary,
    fontSize: 12,
    fontWeight: "800",
    letterSpacing: 1,
  },
});
