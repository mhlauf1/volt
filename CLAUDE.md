# Volt - AI Component Builder

## Project Summary

Volt is an AI-powered React component builder that allows users to generate, preview, and iterate on UI components using Claude, GPT-4, or Gemini. Users describe components in natural language, and the AI generates production-ready React/TypeScript code with Tailwind CSS styling.

## Current Status

| Phase | Status | Description |
|-------|--------|-------------|
| Phase 1 | COMPLETE | Foundation - Dependencies, types, security, Supabase |
| Phase 2 | COMPLETE | Layout & State - Three-panel UI, Zustand stores, theming |
| Phase 3 | COMPLETE | Chat & AI - API routes, streaming, chat components |
| Phase 4 | COMPLETE | Preview & Riff - Sandpack, Monaco, iteration panel |
| Phase 5 | COMPLETE | Sidebar & Polish - Design tokens UI, templates, persistence |
| Phase 6 | COMPLETE | UI Modernization - Lovable/v0 style layout, neutral colors |

## Last Session Work

**Completed Phase 6: UI Modernization**
- Redesigned layout from 3-column to toolbar + sidebar + main preview
- Created `TopToolbar` with Preview/Code tabs, Fonts/Colors popovers, viewport controls
- Created `ChatSidebar` with dark neutral background, model select, chat input
- Created `MainPreview` simplified preview area
- Created toolbar components: `ToolbarButton`, `ModelSelect`, `ColorsPopover`, `FontsPopover`
- Created `Popover` component (Radix UI wrapper)
- Created `ChatInputDark` for dark-themed sidebar
- Updated entire color scheme from Tailwind slate to neutral (no blue tints)
- Light mode: neutral grays with dark primary buttons
- Dark mode: neutral blacks/grays with light primary buttons
- Chat sidebar slightly darker (#141414) than main preview (#171717) for visual hierarchy
- All builds passing

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         app-shell.tsx                           │
├─────────────┬────────────────────────┬─────────────────────────┤
│   SIDEBAR   │      CHAT PANEL        │     PREVIEW PANEL       │
│   (300px)   │     (flexible)         │      (flexible)         │
│             │                        │                         │
│ ┌─────────┐ │ ┌────────────────────┐ │ ┌─────────────────────┐ │
│ │ Model   │ │ │ ChatMessages       │ │ │ Toolbar (viewport)  │ │
│ │ Select  │ │ │ (auto-scroll)      │ │ │ Preview/Code tabs   │ │
│ ├─────────┤ │ │                    │ │ ├─────────────────────┤ │
│ │ Design  │ │ │ MessageBubble      │ │ │                     │ │
│ │ Tokens  │ │ │ └─ CodeBlock       │ │ │ Sandpack Preview    │ │
│ ├─────────┤ │ ├────────────────────┤ │ │ or Monaco Editor    │ │
│ │Templates│ │ │ ChatInput          │ │ │                     │ │
│ ├─────────┤ │ │ └─ ImageUpload     │ │ │                     │ │
│ │ Saved   │ │ └────────────────────┘ │ └─────────────────────┘ │
│ └─────────┘ │                        │                         │
└─────────────┴────────────────────────┴─────────────────────────┘
```

## Folder Structure

```
volt/
├── app/
│   ├── api/
│   │   ├── generate/route.ts    # AI generation endpoint
│   │   └── riff/route.ts        # Iteration endpoint
│   ├── globals.css              # Design tokens, theme variables
│   ├── layout.tsx               # Root layout with fonts, theme script
│   └── page.tsx                 # AppShell entry point
├── components/
│   ├── layout/
│   │   ├── app-shell.tsx        # Three-panel container
│   │   ├── sidebar.tsx          # Left sidebar
│   │   ├── chat-panel.tsx       # Center chat
│   │   └── preview-panel.tsx    # Right preview
│   ├── chat/
│   │   ├── chat-messages.tsx    # Message container with auto-scroll
│   │   ├── chat-input.tsx       # Input with streaming
│   │   ├── message-bubble.tsx   # User/assistant messages
│   │   ├── code-block.tsx       # Syntax highlighting + copy/apply
│   │   └── image-upload.tsx     # Vision image upload
│   ├── preview/
│   │   ├── live-preview.tsx     # Sandpack live preview
│   │   └── code-view.tsx        # Monaco code editor
│   ├── riff/
│   │   ├── riff-panel.tsx       # Collapsible riff drawer
│   │   └── riff-chip.tsx        # Suggestion chip button
│   ├── sidebar/
│   │   ├── color-picker.tsx     # Figma-style color picker with presets
│   │   ├── typography-panel.tsx # Font family, size, scale controls
│   │   ├── spacing-panel.tsx    # Spacing, border radius, border width
│   │   ├── design-panel.tsx     # Collapsible accordion container
│   │   ├── prompt-templates.tsx # Template gallery with search/filter
│   │   └── saved-components.tsx # CRUD for saved components
│   └── ui/
│       ├── button.tsx           # Button variants
│       └── tooltip.tsx          # Radix tooltip wrapper
├── lib/
│   ├── ai/
│   │   ├── providers.ts         # AI provider configs
│   │   ├── prompts.ts           # System prompts
│   │   ├── templates.ts         # 20+ prompt templates
│   │   └── riff-suggestions.ts  # Context-aware riff suggestions
│   ├── store/
│   │   ├── app-store.ts         # Main app state
│   │   ├── theme-store.ts       # Theme management
│   │   └── design-store.ts      # Design tokens
│   ├── security/
│   │   ├── env.ts               # Env validation (Zod)
│   │   ├── validators.ts        # Request schemas
│   │   ├── sanitize.ts          # DOMPurify
│   │   └── rate-limit.ts        # Client-side limiter
│   ├── supabase/
│   │   ├── client.ts            # Browser client
│   │   ├── server.ts            # Server client
│   │   └── components.ts        # Saved components CRUD
│   └── utils/
│       └── cn.ts                # Tailwind class merge
├── types/
│   └── index.ts                 # Core TypeScript interfaces
├── claude/
│   ├── phase-1-foundation.md
│   ├── phase-2-layout-state.md
│   ├── phase-3-chat-ai.md
│   ├── phase-4-preview-riff.md
│   └── phase-5-sidebar-polish.md
└── middleware.ts                # Security headers
```

## Data Flow

### Generation Flow
```
User Input → ChatInput → /api/generate → AI Provider
                                              ↓
Code Block ← MessageBubble ← ChatMessages ← Stream
     ↓
Apply to Preview → app-store.currentCode → PreviewPanel
```

### Riff Flow
```
Riff Instruction → /api/riff → AI Provider
                                    ↓
Updated Code ← Stream ← Modified Component
     ↓
Push to riffHistory → Update currentCode → Update Preview
```

## State Management

### app-store.ts
- `selectedModel`: Current AI model (claude | gpt4 | gemini)
- `messages`: Chat message history
- `currentCode`: Generated component code
- `riffHistory`: Undo stack for iterations
- `isGenerating`: Loading state
- `isSidebarOpen`: Mobile sidebar visibility

### theme-store.ts
- `theme`: User preference (light | dark | system)
- `resolvedTheme`: Actual applied theme
- `initTheme()`: Initialize theme on mount
- Persisted to localStorage

### design-store.ts
- `tokens`: Design token configuration
- Colors, typography, spacing, borders, shadows
- Persisted to localStorage

## API Routes

### POST /api/generate
Generates a new component from a prompt.

Request:
```typescript
{
  messages: [{ role: 'user' | 'assistant', content: string }],
  model: 'claude' | 'gpt4' | 'gemini',
  designTokens?: DesignTokens,
  image?: string // base64 for vision
}
```

Response: Text stream of AI response

### POST /api/riff
Iterates on an existing component.

Request:
```typescript
{
  currentCode: string,
  riffInstruction: string,
  model: 'claude' | 'gpt4' | 'gemini',
  designTokens?: DesignTokens
}
```

Response: Text stream of modified component

## Security

### Request Validation
- Zod schemas for all API inputs
- Type-safe request parsing
- Field-level validation errors

### Input Sanitization
- DOMPurify for user content
- XSS prevention

### Rate Limits
- Generate: 20 req/min
- Riff: 30 req/min
- Image upload: 10 req/min

### Security Headers (middleware.ts)
- Content-Security-Policy
- X-Frame-Options
- X-Content-Type-Options
- Referrer-Policy

## Key Patterns

### Streaming Response Handling
```typescript
const reader = response.body?.getReader();
const decoder = new TextDecoder();
let fullContent = '';

while (true) {
  const { done, value } = await reader.read();
  if (done) break;
  const chunk = decoder.decode(value, { stream: true });
  fullContent += chunk;
  updateLastMessage(fullContent);
}
```

### Code Block Extraction
```typescript
const codeBlockRegex = /```(?:tsx?|jsx?)\s*\n([\s\S]*?)```/;
const match = content.match(codeBlockRegex);
const code = match ? match[1].trim() : null;
```

### Zustand Store Usage
```typescript
const { selectedModel, setModel } = useAppStore();
// Or subscribe to specific slice
const isGenerating = useAppStore((state) => state.isGenerating);
```

## Prompt Templates

20+ templates across categories:
- **Hero**: Simple, Split, Centered
- **Cards**: Product, Profile, Feature
- **Navigation**: Header, Sidebar, Tabs
- **Forms**: Login, Contact, Newsletter
- **Pricing**: Cards, Toggle
- **Features**: Grid, Alternating
- **Other**: Testimonials, Stats, Footer

## Dependencies

### Core
- Next.js 16 (App Router)
- React 19
- TypeScript

### AI
- `ai` (Vercel AI SDK)
- `@ai-sdk/anthropic`
- `@ai-sdk/openai`
- `@ai-sdk/google`

### UI
- `@radix-ui/*` (Dialog, Dropdown, Select, Slider, Tabs, Tooltip)
- `lucide-react` (Icons)
- `tailwind-merge` + `clsx` (Class utilities)

### Preview
- `@codesandbox/sandpack-react` (Live preview)
- `@monaco-editor/react` (Code editor)

### State
- `zustand` (State management)

### Database
- `@supabase/supabase-js`

### Security
- `zod` (Validation)
- `isomorphic-dompurify` (Sanitization)

## Next Steps

**Phase 6: UI Polish & Improvements**

Priority focus for next session:
1. Visual polish to match OpenAI/Gemini/Perplexity quality
2. Add subtle shadows to chat bubbles and code blocks for depth
3. Implement message slide-in animations (from side based on role)
4. Add gradient accents on primary button hover states
5. Add micro-interactions on suggestion chips (scale, highlight)
6. Enhance empty states with gradient backgrounds
7. Add smooth page transitions between sections
8. Implement skeleton loaders for preview panel while generating
9. Improve code syntax highlighting in chat
10. Polish scrollbar design with themed colors

**Future Enhancements:**
- Supabase authentication for per-user saved components
- Export options (download code, copy as image)
- Component versioning/history
- Collaborative editing
- Custom theme presets
- Keyboard shortcuts throughout

## Environment Variables

Required:
```
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
GOOGLE_GENERATIVE_AI_API_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
```

## Notes

- Build passes with no TypeScript errors
- Mobile-responsive with collapsible sidebar
- Theme persists across sessions with no flash
- Streaming works with plain text response
- Code blocks auto-extract from AI responses
- Image upload supports PNG, JPEG, GIF, WebP (max 7MB)
