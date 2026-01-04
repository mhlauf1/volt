# Phase 2: Core Layout & State

## Status: COMPLETE

## Overview
Build the three-panel layout, set up Zustand stores, and implement theme switching.

## Completed Tasks

### Files Created

| File | Purpose |
|------|---------|
| `lib/store/app-store.ts` | Main application state (model, messages, code, riff history, UI) |
| `lib/store/theme-store.ts` | Theme management with system preference support |
| `lib/store/design-store.ts` | Design tokens state with section-specific updaters |
| `components/ui/button.tsx` | Button component with variants and sizes |
| `components/ui/tooltip.tsx` | Radix tooltip wrapper with SimpleTooltip helper |
| `components/layout/app-shell.tsx` | Three-panel responsive layout container |
| `components/layout/sidebar.tsx` | Left sidebar with model selector and sections |
| `components/layout/chat-panel.tsx` | Center chat panel with message area and input |
| `components/layout/preview-panel.tsx` | Right preview panel with viewport switcher |

### Files Modified

| File | Changes |
|------|---------|
| `app/layout.tsx` | Added theme initialization script to prevent flash |
| `app/page.tsx` | Replaced boilerplate with AppShell |

## Files to Create

### Zustand Stores

#### `lib/store/app-store.ts`
Main application state:
```typescript
interface AppState {
  // Model selection
  selectedModel: AIModel;
  setModel: (model: AIModel) => void;

  // Chat messages
  messages: Message[];
  addMessage: (msg: Omit<Message, 'id' | 'timestamp'>) => void;
  updateLastMessage: (content: string) => void;
  clearChat: () => void;

  // Current component
  currentCode: string;
  setCurrentCode: (code: string) => void;

  // Riff history (undo stack)
  riffHistory: string[];
  addRiff: (code: string) => void;
  undoRiff: () => void;

  // UI state
  isGenerating: boolean;
  setIsGenerating: (val: boolean) => void;
}
```

#### `lib/store/theme-store.ts`
Theme management:
```typescript
interface ThemeState {
  theme: Theme; // 'light' | 'dark' | 'system'
  setTheme: (theme: Theme) => void;
  resolvedTheme: 'light' | 'dark';
}
```

#### `lib/store/design-store.ts`
Design tokens:
```typescript
interface DesignState {
  tokens: DesignTokens;
  updateTokens: (partial: Partial<DesignTokens>) => void;
  resetTokens: () => void;
}
```

### Layout Components

#### `components/layout/app-shell.tsx`
Three-panel responsive layout:
```
┌─────────────┬────────────────────┬─────────────────┐
│   SIDEBAR   │       CHAT         │     PREVIEW     │
│   (300px)   │    (flexible)      │   (flexible)    │
│             │                    │                 │
└─────────────┴────────────────────┴─────────────────┘
```

Key features:
- Fixed sidebar width (300px)
- Resizable center/right panels
- Collapsible sidebar on mobile
- Proper overflow handling

#### `components/layout/sidebar.tsx`
Left sidebar container with sections:
- Model selector
- Design panel
- Templates
- Saved components

#### `components/layout/chat-panel.tsx`
Center panel container:
- Chat messages area (scrollable)
- Riff panel (when code exists)
- Input area (fixed bottom)

#### `components/layout/preview-panel.tsx`
Right panel container:
- Toolbar (viewport, theme, copy)
- Preview/Code tabs
- Content area

### UI Primitives

#### `components/ui/button.tsx`
Button with variants:
- default, destructive, outline, ghost, link
- Sizes: sm, default, lg, icon

#### `components/ui/tooltip.tsx`
Radix tooltip wrapper for icon buttons

## Files to Modify

### `app/page.tsx`
Replace boilerplate with AppShell:
```typescript
import { AppShell } from '@/components/layout/app-shell';

export default function Home() {
  return <AppShell />;
}
```

### `app/layout.tsx`
Add theme script to prevent flash:
```typescript
<script dangerouslySetInnerHTML={{
  __html: `(function(){
    const theme = localStorage.getItem('volt-theme') || 'system';
    // Apply theme class immediately
  })();`
}} />
```

## Implementation Order

1. Create Zustand stores (app, theme, design)
2. Create UI primitives (button, tooltip)
3. Build AppShell layout
4. Build individual panels (sidebar, chat, preview containers)
5. Wire up theme switching
6. Update page.tsx

## Key Patterns

### Zustand with Persistence
```typescript
import { persist } from 'zustand/middleware';

export const useAppStore = create<AppState>()(
  persist(
    (set, get) => ({ ... }),
    {
      name: 'volt-app-store',
      partialize: (state) => ({ /* only persist these */ })
    }
  )
);
```

### Theme Toggle
```typescript
const { theme, setTheme } = useThemeStore();
const toggleTheme = () => setTheme(theme === 'light' ? 'dark' : 'light');
```

## Next Phase
→ Phase 3: Chat & AI Integration
