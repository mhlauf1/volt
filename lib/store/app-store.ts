'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Message, AIModel } from '@/types';

interface AppState {
  // Model selection
  selectedModel: AIModel;
  setModel: (model: AIModel) => void;

  // Chat messages
  messages: Message[];
  addMessage: (msg: Omit<Message, 'id' | 'timestamp'>) => void;
  updateLastMessage: (content: string, code?: string) => void;
  clearChat: () => void;

  // Current component
  currentCode: string;
  setCurrentCode: (code: string) => void;

  // Riff history (undo stack)
  riffHistory: string[];
  addRiff: (code: string) => void;
  undoRiff: () => void;
  clearRiffHistory: () => void;

  // UI state
  isGenerating: boolean;
  setIsGenerating: (val: boolean) => void;

  // Sidebar visibility (for mobile)
  isSidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
  toggleSidebar: () => void;

  // Pending prompt (for template selection)
  pendingPrompt: string;
  setPendingPrompt: (prompt: string) => void;
  clearPendingPrompt: () => void;
}

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Model selection
      selectedModel: 'claude-sonnet-4',
      setModel: (model) => set({ selectedModel: model }),

      // Chat messages
      messages: [],
      addMessage: (msg) =>
        set((state) => ({
          messages: [
            ...state.messages,
            {
              ...msg,
              id: generateId(),
              timestamp: Date.now(),
            },
          ],
        })),
      updateLastMessage: (content, code) =>
        set((state) => {
          const messages = [...state.messages];
          const lastIndex = messages.length - 1;
          if (lastIndex >= 0 && messages[lastIndex].role === 'assistant') {
            messages[lastIndex] = {
              ...messages[lastIndex],
              content,
              ...(code !== undefined && { code }),
            };
          }
          return { messages };
        }),
      clearChat: () => set({ messages: [] }),

      // Current component
      currentCode: '',
      setCurrentCode: (code) => set({ currentCode: code }),

      // Riff history
      riffHistory: [],
      addRiff: (code) =>
        set((state) => {
          const currentCode = get().currentCode;
          return {
            riffHistory: currentCode
              ? [...state.riffHistory, currentCode]
              : state.riffHistory,
            currentCode: code,
          };
        }),
      undoRiff: () =>
        set((state) => {
          if (state.riffHistory.length === 0) return state;
          const history = [...state.riffHistory];
          const previousCode = history.pop()!;
          return {
            riffHistory: history,
            currentCode: previousCode,
          };
        }),
      clearRiffHistory: () => set({ riffHistory: [] }),

      // UI state
      isGenerating: false,
      setIsGenerating: (val) => set({ isGenerating: val }),

      // Sidebar
      isSidebarOpen: true,
      setSidebarOpen: (open) => set({ isSidebarOpen: open }),
      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen })),

      // Pending prompt
      pendingPrompt: '',
      setPendingPrompt: (prompt) => set({ pendingPrompt: prompt }),
      clearPendingPrompt: () => set({ pendingPrompt: '' }),
    }),
    {
      name: 'volt-app-store',
      partialize: (state) => ({
        selectedModel: state.selectedModel,
        // Strip images from messages to avoid localStorage quota issues
        messages: state.messages.map(({ image, ...rest }) => rest),
        currentCode: state.currentCode,
      }),
      // Migrate old model values to new format
      migrate: (persistedState: unknown) => {
        const state = persistedState as { selectedModel?: string };
        const oldToNew: Record<string, string> = {
          'claude': 'claude-sonnet-4',
          'gpt4': 'gpt-4o',
          'gemini': 'gemini-2.0-flash',
        };
        if (state?.selectedModel && oldToNew[state.selectedModel]) {
          state.selectedModel = oldToNew[state.selectedModel];
        }
        return state;
      },
      version: 1,
    }
  )
);
