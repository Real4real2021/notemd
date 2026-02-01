import { useColorScheme } from "@/components/useColorScheme";
import Colors, { BrandColors } from "@/constants/Colors";
import { Note, Storage } from "@/utils/storage";
import { useLocalSearchParams, useRouter } from "expo-router";
import { ArrowLeft, Edit2, Share2, Trash2 } from "lucide-react-native";
import React, { useEffect, useState } from "react";
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import Markdown from "react-native-markdown-display";
import Animated, { FadeIn } from "react-native-reanimated";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NoteDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];

  const [note, setNote] = useState<Note | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchNote() {
      if (typeof id === "string") {
        const data = await Storage.getNote(id);
        setNote(data);
      }
      setLoading(false);
    }
    fetchNote();
  }, [id]);

  if (loading) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={BrandColors.primary} />
      </View>
    );
  }

  if (!note) {
    return (
      <View style={[styles.centered, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.text }}>Note not found.</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: BrandColors.primary, marginTop: 10 }}>
            Go Back
          </Text>
        </TouchableOpacity>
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
            <TouchableOpacity style={styles.actionBtn}>
              <Share2 size={20} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <Edit2 size={20} color={colors.text} />
            </TouchableOpacity>
            <TouchableOpacity style={styles.actionBtn}>
              <Trash2 size={20} color={BrandColors.accent} />
            </TouchableOpacity>
          </View>
        </View>

        <ScrollView contentContainerStyle={styles.content}>
          <Animated.View entering={FadeIn.duration(600)}>
            <View style={styles.metaRow}>
              <View
                style={[
                  styles.tag,
                  { backgroundColor: BrandColors.primary + "20" },
                ]}
              >
                <Text style={[styles.tagText, { color: BrandColors.primary }]}>
                  {note.strategy}
                </Text>
              </View>
              <Text style={[styles.dateText, { color: colors.tabIconDefault }]}>
                {new Date(note.createdAt).toLocaleDateString()}
              </Text>
            </View>

            <Text style={[styles.title, { color: colors.text }]}>
              {note.title}
            </Text>

            <View style={styles.markdownContainer}>
              <Markdown
                style={{
                  body: { color: colors.text, fontSize: 16, lineHeight: 24 },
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
                  },
                  code_inline: {
                    backgroundColor: colors.card,
                    padding: 4,
                    borderRadius: 4,
                  },
                  code_block: {
                    backgroundColor: colors.card,
                    padding: 16,
                    borderRadius: 12,
                  },
                }}
              >
                {note.content}
              </Markdown>
            </View>
          </Animated.View>
        </ScrollView>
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
  },
  content: {
    padding: 24,
    paddingBottom: 100,
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 16,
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
    fontSize: 34,
    fontWeight: "900",
    marginBottom: 24,
  },
  markdownContainer: {
    flex: 1,
  },
});
