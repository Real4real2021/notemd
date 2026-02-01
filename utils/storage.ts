import AsyncStorage from "@react-native-async-storage/async-storage";
import { Directory, File, Paths } from "expo-file-system";
import { Platform } from "react-native";

const ONBOARDING_COMPLETE_KEY = "@notemd_onboarding_complete";
const USER_DATA_KEY = "@notemd_user_data";
const NOTES_INDEX_KEY = "@notemd_notes_index";

// Helper to get notes directory safely
const getNotesDir = () => {
  if (Platform.OS === "web") return null;
  return new Directory(Paths.document, "notes");
};

export interface UserOnboardingData {
  interest: string;
  strategy: string;
  pastApps: string[];
}

export interface NoteMetadata {
  id: string;
  title: string;
  summary: string;
  category: string;
  strategy: string;
  tags: string[]; // New
  color: string; // New (Hex code)
  createdAt: number;
}

export interface Note extends NoteMetadata {
  content: string; // Markdown
}

export const Storage = {
  // Initialization
  async init(): Promise<boolean> {
    try {
      if (Platform.OS === "web") {
        console.warn("Storage.init: FileSystem API is not supported on Web.");
        return false;
      }

      const notesDir = getNotesDir();
      if (!notesDir) return false;

      if (!notesDir.exists) {
        notesDir.create({ intermediates: true });
      }
      return true;
    } catch (e) {
      console.error(`Storage.init error (${Platform.OS}):`, e);
      return false;
    }
  },

  // Onboarding
  async setOnboardingComplete(complete: boolean) {
    try {
      await AsyncStorage.setItem(
        ONBOARDING_COMPLETE_KEY,
        JSON.stringify(complete),
      );
    } catch (e) {
      console.error("Error saving onboarding state", e);
    }
  },

  async getOnboardingComplete(): Promise<boolean> {
    try {
      const value = await AsyncStorage.getItem(ONBOARDING_COMPLETE_KEY);
      return value ? JSON.parse(value) : false;
    } catch (e) {
      console.error("Error reading onboarding state", e);
      return false;
    }
  },

  // User Data
  async saveUserData(data: UserOnboardingData) {
    try {
      await AsyncStorage.setItem(USER_DATA_KEY, JSON.stringify(data));
      console.log("User data saved to local storage:", data);
    } catch (e) {
      console.error("Error saving user data", e);
    }
  },

  async getUserData(): Promise<UserOnboardingData | null> {
    try {
      const value = await AsyncStorage.getItem(USER_DATA_KEY);
      return value ? JSON.parse(value) : null;
    } catch (e) {
      console.error("Error reading user data", e);
      return null;
    }
  },

  // Notes Management
  async saveNote(note: Note) {
    try {
      const initialized = await this.init();
      if (!initialized) {
        console.error("Storage.saveNote: Storage initialization failed.");
        return;
      }

      const notesDir = getNotesDir();
      if (!notesDir) return;

      const noteFile = new File(notesDir, `${note.id}.md`);

      // Save content to file system using the new class-based write
      noteFile.write(note.content);

      // Save metadata to index
      const index = await this.getNotesIndex();
      const existingIndex = index.findIndex((n) => n.id === note.id);

      const metadata: NoteMetadata = {
        id: note.id,
        title: note.title,
        summary: note.summary,
        category: note.category,
        strategy: note.strategy,
        tags: note.tags || [],
        color: note.color || "#6366f1",
        createdAt: note.createdAt,
      };

      if (existingIndex >= 0) {
        index[existingIndex] = metadata;
      } else {
        index.unshift(metadata);
      }

      await AsyncStorage.setItem(NOTES_INDEX_KEY, JSON.stringify(index));
      console.log("Note saved successfully:", noteFile.uri);
    } catch (e) {
      console.error(`Storage.saveNote error (${Platform.OS}):`, e);
    }
  },

  async getNotesIndex(): Promise<NoteMetadata[]> {
    try {
      const value = await AsyncStorage.getItem(NOTES_INDEX_KEY);
      return value ? JSON.parse(value) : [];
    } catch (e) {
      console.error("Error reading notes index", e);
      return [];
    }
  },

  async getNote(id: string): Promise<Note | null> {
    try {
      const index = await this.getNotesIndex();
      const metadata = index.find((n) => n.id === id);
      if (!metadata) return null;

      const notesDir = getNotesDir();
      if (!notesDir) return null;

      const noteFile = new File(notesDir, `${id}.md`);
      if (!noteFile.exists) return null;

      const content = await noteFile.text();

      return { ...metadata, content };
    } catch (e) {
      console.error("Error reading note file", e);
      return null;
    }
  },

  // Helpers
  async clearAll() {
    try {
      await AsyncStorage.multiRemove([
        ONBOARDING_COMPLETE_KEY,
        USER_DATA_KEY,
        NOTES_INDEX_KEY,
      ]);
      const notesDir = getNotesDir();
      if (notesDir && notesDir.exists) {
        notesDir.delete();
      }
    } catch (e) {
      console.error("Error clearing storage", e);
    }
  },
};
