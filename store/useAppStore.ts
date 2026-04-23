import { create } from 'zustand';

export type Theme = 'dark' | 'light';
export type Language = 'EN' | 'HI';
export type ChatRole = 'user' | 'assistant' | 'system';
export type NotificationType = 'success' | 'error' | 'warning' | 'info';

export interface ChatMessage {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: string;
}

export interface NotificationItem {
  id: string;
  type: NotificationType;
  title: string;
  message: string;
  duration?: number;
}

export interface ChatMessageInput {
  role: ChatRole;
  content: string;
  timestamp?: string;
}

export interface NotificationInput {
  type: NotificationType;
  title: string;
  message: string;
  duration?: number;
}

export interface AppStoreState {
  theme: Theme;
  language: Language;
  isChatOpen: boolean;
  chatHistory: ChatMessage[];
  notifications: NotificationItem[];
  isOffline: boolean;
  selectedRoadId: string | null;
  selectedComplaintId: string | null;
  searchQuery: string;
  favorites: string[];
  sidebarOpen: boolean;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  setChatOpen: (isChatOpen: boolean) => void;
  toggleChat: () => void;
  setChatHistory: (chatHistory: ChatMessage[]) => void;
  addChatMessage: (message: ChatMessageInput) => void;
  clearChat: () => void;
  setNotifications: (notifications: NotificationItem[]) => void;
  pushNotification: (notification: NotificationInput) => void;
  dismissNotification: (id: string) => void;
  setOffline: (value: boolean) => void;
  setSelectedRoadId: (id: string | null) => void;
  setSelectedComplaintId: (id: string | null) => void;
  setSearchQuery: (value: string) => void;
  setFavorites: (favorites: string[]) => void;
  toggleFavorite: (roadId: string) => void;
  setSidebarOpen: (value: boolean) => void;
}

const createId = (): string => {
  const randomPart = Math.random().toString(36).slice(2, 10);
  return `rw-${Date.now()}-${randomPart}`;
};

const createTimestamp = (): string => new Date().toISOString();

const useAppStore = create<AppStoreState>((set) => ({
  theme: 'dark',
  language: 'EN',
  isChatOpen: false,
  chatHistory: [],
  notifications: [],
  isOffline: false,
  selectedRoadId: null,
  selectedComplaintId: null,
  searchQuery: '',
  favorites: [],
  sidebarOpen: false,
  setTheme: (theme) => set({ theme }),
  toggleTheme: () =>
    set((state) => ({
      theme: state.theme === 'dark' ? 'light' : 'dark',
    })),
  setLanguage: (language) => set({ language }),
  toggleLanguage: () =>
    set((state) => ({
      language: state.language === 'EN' ? 'HI' : 'EN',
    })),
  setChatOpen: (isChatOpen) => set({ isChatOpen }),
  toggleChat: () =>
    set((state) => ({
      isChatOpen: !state.isChatOpen,
    })),
  setChatHistory: (chatHistory) => set({ chatHistory }),
  addChatMessage: (message) =>
    set((state) => ({
      chatHistory: [
        ...state.chatHistory,
        {
          id: createId(),
          role: message.role,
          content: message.content,
          timestamp: message.timestamp ?? createTimestamp(),
        },
      ],
    })),
  clearChat: () => set({ chatHistory: [] }),
  setNotifications: (notifications) => set({ notifications }),
  pushNotification: (notification) =>
    set((state) => ({
      notifications: [
        ...state.notifications,
        {
          id: createId(),
          type: notification.type,
          title: notification.title,
          message: notification.message,
          duration: notification.duration ?? 4000,
        },
      ],
    })),
  dismissNotification: (id) =>
    set((state) => ({
      notifications: state.notifications.filter((notification) => notification.id !== id),
    })),
  setOffline: (value) => set({ isOffline: value }),
  setSelectedRoadId: (id) => set({ selectedRoadId: id }),
  setSelectedComplaintId: (id) => set({ selectedComplaintId: id }),
  setSearchQuery: (value) => set({ searchQuery: value }),
  setFavorites: (favorites) => set({ favorites }),
  toggleFavorite: (roadId) =>
    set((state) => ({
      favorites: state.favorites.includes(roadId)
        ? state.favorites.filter((id) => id !== roadId)
        : [...state.favorites, roadId],
    })),
  setSidebarOpen: (value) => set({ sidebarOpen: value }),
}));

export default useAppStore;