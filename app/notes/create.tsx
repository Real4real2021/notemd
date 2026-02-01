import { useColorScheme } from "@/components/useColorScheme";
import Colors, { BrandColors } from "@/constants/Colors";
import { Note, Storage } from "@/utils/storage";
import * as ExpoClipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
    ArrowLeft,
    ChevronDown,
    ClipboardPaste,
    Copy,
    Layout,
    Save,
    Tag,
    Type,
    X,
} from "lucide-react-native";
import { NodeHtmlMarkdown } from "node-html-markdown";
import React, { useEffect, useRef, useState } from "react";
import {
    Alert,
    Dimensions,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from "react-native";
import {
    RichEditor,
    RichToolbar,
    actions,
} from "react-native-pell-rich-editor";
import Animated, {
    FadeInDown,
    LinearTransition,
} from "react-native-reanimated";
import {
    SafeAreaView,
    useSafeAreaInsets,
} from "react-native-safe-area-context";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");

const PRESET_COLORS = [
  "#6366f1", // Indigo
  "#8b5cf6", // Violet
  "#f43f5e", // Rose
  "#10b981", // Emerald
  "#f59e0b", // Amber
  "#3b82f6", // Blue
  "#0ea5e9", // Sky
  "#64748b", // Slate
];

const STRATEGIES = {
  cornell: {
    name: "Cornell Method",
    sections: [
      {
        id: "cues",
        label: "Cues",
        placeholder: "Keywords, questions, prompts...",
      },
      {
        id: "notes",
        label: "Notes",
        placeholder: "Main ideas, details, diagrams (HTML allowed)...",
      },
      {
        id: "summary",
        label: "Summary",
        placeholder: "Brief summary of the main points...",
      },
    ],
  },
  zettelkasten: {
    name: "Zettelkasten",
    sections: [
      {
        id: "meta",
        label: "Reference/Tags",
        placeholder: "Links, book titles, tags...",
      },
      { id: "body", label: "Main Content", placeholder: "The atomic idea..." },
      { id: "keywords", label: "Linkages", placeholder: "Related Zettels..." },
    ],
  },
  outline: {
    name: "Outline",
    sections: [
      {
        id: "body",
        label: "Hierarchical Outline",
        placeholder: "Start your outline here...",
      },
    ],
  },
};

const nhm = new NodeHtmlMarkdown();

interface StrategySectionProps {
  section: { id: string; label: string; placeholder: string };
  content: string;
  isActive: boolean;
  colors: any;
  onFocus: () => void;
  onLayout: (e: any) => void;
  onChange: (html: string) => void;
}

const StrategySection = React.forwardRef<any, StrategySectionProps>(
  (
    { section, content, isActive, colors, onFocus, onLayout, onChange },
    ref,
  ) => {
    const editorRef = useRef<RichEditor>(null);

    React.useImperativeHandle(ref, () => ({
      focus: () => {
        editorRef.current?.focusContentEditor();
      },
    }));

    const handleCustomAction = async (action: string) => {
      if (!editorRef.current) return;

      switch (action) {
        case "customCopy":
          try {
            // First try standard command
            (editorRef.current as any).executeAction("copy");

            // Fallback for some versions/platforms to manually get text
            const selectedText = await (
              editorRef.current as any
            ).getSelectedText();
            if (selectedText) {
              await ExpoClipboard.setStringAsync(selectedText);
            }
          } catch (e) {
            console.warn("Copy action failed", e);
          }
          break;
        case "customPaste":
          try {
            const textToPaste = await ExpoClipboard.getStringAsync();
            if (textToPaste) {
              editorRef.current.insertText(textToPaste);
            } else {
              // Fallback to standard paste command
              (editorRef.current as any).executeAction("paste");
            }
          } catch (e) {
            (editorRef.current as any).executeAction("paste");
          }
          break;
        case "customSelectAll":
          (editorRef.current as any).executeAction("selectAll");
          break;
      }
    };

    return (
      <Animated.View
        entering={FadeInDown.duration(400).springify()}
        layout={LinearTransition}
        style={styles.sectionContainer}
        onLayout={onLayout}
      >
        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionLabel, { color: BrandColors.primary }]}>
            {section.label}
          </Text>
          {isActive && <View style={styles.activeDot} />}
        </View>

        <View
          style={[
            styles.editorWrapper,
            {
              borderColor: isActive ? BrandColors.primary : colors.border,
              backgroundColor: colors.card,
            },
          ]}
        >
          <RichEditor
            ref={editorRef}
            style={styles.editor}
            placeholder={section.placeholder}
            initialContentHTML={content}
            onChange={onChange}
            onFocus={onFocus}
            editorStyle={{
              backgroundColor: colors.card,
              color: colors.text,
              placeholderColor: colors.tabIconDefault + "80",
              contentCSSText: "font-size: 16px; min-height: 200px;",
            }}
          />

          {isActive && (
            <RichToolbar
              editor={editorRef}
              actions={[
                actions.setBold,
                actions.setItalic,
                actions.setUnderline,
                actions.insertBulletsList,
                actions.insertOrderedList,
                actions.insertLink,
                "customCopy",
                "customPaste",
                "customSelectAll",
              ]}
              iconTint={colors.text}
              selectedIconTint={BrandColors.primary}
              onPressAction={handleCustomAction}
              iconMap={{
                customCopy: ({ tintColor }: any) => (
                  <Copy color={tintColor} size={20} />
                ),
                customPaste: ({ tintColor }: any) => (
                  <ClipboardPaste color={tintColor} size={20} />
                ),
                customSelectAll: ({ tintColor }: any) => (
                  <Type color={tintColor} size={20} />
                ),
              }}
              style={[
                styles.toolbar,
                {
                  backgroundColor: colors.background,
                  borderTopColor: colors.border,
                },
              ]}
            />
          )}
        </View>
      </Animated.View>
    );
  },
);

export default function CreateNoteScreen() {
  const router = useRouter();
  const { strategy } = useLocalSearchParams();
  const colorScheme = useColorScheme() ?? "light";
  const colors = Colors[colorScheme];
  const insets = useSafeAreaInsets();

  const [strategyKey, setStrategyKey] = useState<keyof typeof STRATEGIES>(
    (strategy as keyof typeof STRATEGIES) || "cornell",
  );
  const [title, setTitle] = useState("");
  const [noteData, setNoteData] = useState<Record<string, string>>({});
  const [activeSection, setActiveSection] = useState<string | null>(null);
  const [scrollViewHeight, setScrollViewHeight] = useState(SCREEN_HEIGHT);
  const [savingState, setSavingState] = useState<"idle" | "saving" | "success">(
    "idle",
  );

  const [tags, setTags] = useState<string[]>([]);
  const [tagInput, setTagInput] = useState("");
  const [selectedColor, setSelectedColor] = useState(PRESET_COLORS[0]);

  const editorRefs = useRef<Record<string, any>>({});
  const scrollRef = useRef<ScrollView>(null);
  const sectionLayouts = useRef<Record<string, { y: number; height: number }>>(
    {},
  );

  useEffect(() => {
    // Check onboarding preference
    async function getPref() {
      const data = await Storage.getUserData();
      if (
        data?.strategy &&
        STRATEGIES[data.strategy as keyof typeof STRATEGIES]
      ) {
        setStrategyKey(data.strategy as keyof typeof STRATEGIES);
      }
    }
    getPref();
  }, []);

  const handleSave = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Please provide a title for your note.");
      return;
    }

    setSavingState("saving");

    const currentStrategy = STRATEGIES[strategyKey];
    let fullMarkdown = `# ${title}\n\n`;
    let fullContent = "";

    for (const section of currentStrategy.sections) {
      const content = noteData[section.id] || "";
      fullMarkdown += `## ${section.label}\n${nhm.translate(content)}\n\n`;
      fullContent += content;
    }

    const newNote: Note = {
      id: Date.now().toString(),
      title,
      content: fullMarkdown,
      summary: nhm.translate(fullContent).substring(0, 150) + "...",
      category: "Uncategorized", // Can be overridden by strategy or primary tag
      strategy: currentStrategy.name,
      tags: tags,
      color: selectedColor,
      createdAt: Date.now(),
    };

    await Storage.saveNote(newNote);

    setSavingState("success");
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    // Smooth delay before closing
    setTimeout(() => {
      router.back();
    }, 800);
  };

  const handleAddTag = () => {
    const trimmed = tagInput.trim();
    if (trimmed && !tags.includes(trimmed)) {
      setTags([...tags, trimmed]);
      setTagInput("");
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter((t) => t !== tagToRemove));
  };

  const onEditorChange = (id: string, html: string) => {
    setNoteData((prev) => ({ ...prev, [id]: html }));
  };

  const scrollToSection = (id: string) => {
    const layout = sectionLayouts.current[id];
    if (layout && scrollRef.current) {
      const centerY = layout.y - scrollViewHeight / 2 + layout.height / 2;
      scrollRef.current.scrollTo({
        y: Math.max(0, centerY),
        animated: true,
      });
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <SafeAreaView edges={["top"]} style={{ flex: 1 }}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <ArrowLeft color={colors.text} size={24} />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.strategyPicker}
            onPress={() => {
              if (savingState !== "idle") return;
              const keys = Object.keys(
                STRATEGIES,
              ) as (keyof typeof STRATEGIES)[];
              const nextIndex = (keys.indexOf(strategyKey) + 1) % keys.length;
              setStrategyKey(keys[nextIndex]);
              setNoteData({});
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            }}
          >
            <Layout
              size={18}
              color={
                savingState === "success"
                  ? BrandColors.success
                  : BrandColors.primary
              }
            />
            <Text style={[styles.strategyText, { color: colors.text }]}>
              {savingState === "saving"
                ? "Saving..."
                : savingState === "success"
                  ? "Saved!"
                  : STRATEGIES[strategyKey].name}
            </Text>
            {savingState === "idle" && (
              <ChevronDown size={14} color={colors.tabIconDefault} />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.saveBtn,
              {
                backgroundColor:
                  savingState === "success"
                    ? BrandColors.success
                    : BrandColors.primary,
              },
            ]}
            onPress={handleSave}
            disabled={savingState !== "idle"}
          >
            <Save size={20} color="#fff" />
          </TouchableOpacity>
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={{ flex: 1 }}
          keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 0}
        >
          <ScrollView
            ref={scrollRef}
            contentContainerStyle={styles.scrollContent}
            keyboardDismissMode="interactive"
            keyboardShouldPersistTaps="handled"
            onLayout={(e) => setScrollViewHeight(e.nativeEvent.layout.height)}
          >
            <TextInput
              placeholder="Note Title"
              placeholderTextColor={colors.tabIconDefault + "80"}
              style={[styles.titleInput, { color: colors.text }]}
              value={title}
              onChangeText={setTitle}
            />

            <View style={styles.metaEditor}>
              <View style={styles.colorRow}>
                {PRESET_COLORS.map((c) => (
                  <TouchableOpacity
                    key={c}
                    onPress={() => setSelectedColor(c)}
                    style={[
                      styles.colorCircle,
                      { backgroundColor: c },
                      selectedColor === c && styles.colorCircleActive,
                    ]}
                  />
                ))}
              </View>

              <View style={styles.tagInputRow}>
                <Tag size={16} color={colors.tabIconDefault} />
                <TextInput
                  placeholder="Add tags..."
                  placeholderTextColor={colors.tabIconDefault + "80"}
                  style={[styles.tagInput, { color: colors.text }]}
                  value={tagInput}
                  onChangeText={setTagInput}
                  onSubmitEditing={handleAddTag}
                  blurOnSubmit={false}
                />
              </View>

              {tags.length > 0 && (
                <ScrollView
                  horizontal
                  showsHorizontalScrollIndicator={false}
                  style={styles.tagsScroll}
                >
                  {tags.map((tag) => (
                    <View
                      key={tag}
                      style={[
                        styles.tagBadge,
                        { backgroundColor: selectedColor + "15" },
                      ]}
                    >
                      <Text style={[styles.tagText, { color: selectedColor }]}>
                        {tag}
                      </Text>
                      <TouchableOpacity onPress={() => removeTag(tag)}>
                        <X size={12} color={selectedColor} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              )}
            </View>

            {STRATEGIES[strategyKey].sections.map((section) => (
              <StrategySection
                key={section.id}
                ref={(r) => (editorRefs.current[section.id] = r)}
                section={section}
                content={noteData[section.id] || ""}
                isActive={activeSection === section.id}
                colors={colors}
                onFocus={() => {
                  setActiveSection(section.id);
                  setTimeout(() => scrollToSection(section.id), 100);
                }}
                onLayout={(e) => {
                  sectionLayouts.current[section.id] = e.nativeEvent.layout;
                }}
                onChange={(html) => onEditorChange(section.id, html)}
              />
            ))}
          </ScrollView>

          <View
            style={[
              styles.quickSwitch,
              {
                backgroundColor: colors.card,
                borderTopColor: colors.border,
                paddingBottom: Math.max(insets.bottom, 10),
              },
            ]}
          >
            <Text
              style={[
                styles.quickSwitchLabel,
                { color: colors.tabIconDefault },
              ]}
            >
              Navigate:
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {STRATEGIES[strategyKey].sections.map((section) => (
                <TouchableOpacity
                  key={section.id}
                  onPress={() => {
                    setActiveSection(section.id);
                    editorRefs.current[section.id]?.focus();
                    scrollToSection(section.id);
                    Haptics.selectionAsync();
                  }}
                  style={[
                    styles.switchBtn,
                    {
                      backgroundColor:
                        activeSection === section.id
                          ? BrandColors.primary + "20"
                          : "transparent",
                    },
                  ]}
                >
                  <Text
                    style={[
                      styles.switchText,
                      {
                        color:
                          activeSection === section.id
                            ? BrandColors.primary
                            : colors.tabIconDefault,
                      },
                    ]}
                  >
                    {section.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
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
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  strategyPicker: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "rgba(0,0,0,0.05)",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 20,
  },
  strategyText: {
    fontSize: 14,
    fontWeight: "700",
  },
  saveBtn: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 200,
  },
  titleInput: {
    fontSize: 32,
    fontWeight: "900",
    marginBottom: 32,
    paddingVertical: 8,
  },
  sectionContainer: {
    marginBottom: 32,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 10,
    marginLeft: 4,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: 1.5,
  },
  activeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: BrandColors.primary,
  },
  editorWrapper: {
    borderRadius: 24,
    borderWidth: 2,
    overflow: "hidden",
    minHeight: 250,
  },
  editor: {
    flex: 1,
  },
  toolbar: {
    borderTopWidth: 1,
    height: 50,
  },
  metaEditor: {
    paddingHorizontal: 24,
    marginBottom: 20,
    gap: 16,
  },
  colorRow: {
    flexDirection: "row",
    gap: 12,
  },
  colorCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    borderWidth: 2,
    borderColor: "transparent",
  },
  colorCircleActive: {
    borderColor: "#fff",
    transform: [{ scale: 1.2 }],
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  tagInputRow: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.03)",
    paddingHorizontal: 12,
    borderRadius: 12,
    height: 44,
    gap: 8,
  },
  tagInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: "600",
  },
  tagsScroll: {
    marginTop: -4,
  },
  tagBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    marginRight: 8,
    gap: 6,
  },
  tagText: {
    fontSize: 12,
    fontWeight: "700",
  },
  quickSwitch: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderTopWidth: 1,
  },
  quickSwitchLabel: {
    fontSize: 12,
    fontWeight: "700",
    marginRight: 10,
  },
  switchBtn: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
    marginRight: 8,
  },
  switchText: {
    fontSize: 13,
    fontWeight: "700",
  },
});
