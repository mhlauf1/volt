'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { DesignTokens } from '@/types';
import { defaultDesignTokens } from '@/types';

interface DesignState {
  tokens: DesignTokens;
  updateTokens: (partial: Partial<DesignTokens>) => void;
  updateColors: (colors: Partial<DesignTokens['colors']>) => void;
  updateTypography: (typography: Partial<DesignTokens['typography']>) => void;
  updateSpacing: (spacing: Partial<DesignTokens['spacing']>) => void;
  updateBorders: (borders: Partial<DesignTokens['borders']>) => void;
  updateShadows: (shadows: Partial<DesignTokens['shadows']>) => void;
  resetTokens: () => void;
}

export const useDesignStore = create<DesignState>()(
  persist(
    (set) => ({
      tokens: defaultDesignTokens,

      updateTokens: (partial) =>
        set((state) => ({
          tokens: {
            ...state.tokens,
            ...partial,
          },
        })),

      updateColors: (colors) =>
        set((state) => ({
          tokens: {
            ...state.tokens,
            colors: {
              ...state.tokens.colors,
              ...colors,
            },
          },
        })),

      updateTypography: (typography) =>
        set((state) => ({
          tokens: {
            ...state.tokens,
            typography: {
              ...state.tokens.typography,
              ...typography,
            },
          },
        })),

      updateSpacing: (spacing) =>
        set((state) => ({
          tokens: {
            ...state.tokens,
            spacing: {
              ...state.tokens.spacing,
              ...spacing,
            },
          },
        })),

      updateBorders: (borders) =>
        set((state) => ({
          tokens: {
            ...state.tokens,
            borders: {
              ...state.tokens.borders,
              ...borders,
            },
          },
        })),

      updateShadows: (shadows) =>
        set((state) => ({
          tokens: {
            ...state.tokens,
            shadows: {
              ...state.tokens.shadows,
              ...shadows,
            },
          },
        })),

      resetTokens: () => set({ tokens: defaultDesignTokens }),
    }),
    {
      name: 'volt-design-tokens',
    }
  )
);
