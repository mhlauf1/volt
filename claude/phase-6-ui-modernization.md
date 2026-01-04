# Phase 6: UI Modernization

## Overview

Transformed Volt from a 3-column layout to a modern 2-column layout with a full-width top toolbar, inspired by professional tools like Lovable/v0. Implemented a dark neutral color scheme throughout.

## New Layout Structure

```
┌─────────────────────────────────────────────────────────────┐
│  [Menu] [Logo]  │  Preview | Code  │  Fonts Colors │ 🖥️📱  │  ← Top Toolbar (52px)
├──────────────────┼──────────────────────────────────────────┤
│                  │                                          │
│   CHAT SIDEBAR   │           MAIN PREVIEW                   │
│   (dark #141414) │           (muted #171717)                │
│     380px        │                                          │
│                  │           [Sandpack/Monaco]              │
│   [Model Select] │                                          │
│   [Chat Input]   │           [Riff Panel]                   │
└──────────────────┴──────────────────────────────────────────┘
```

## Files Created

### Toolbar Components (`components/toolbar/`)
| File | Purpose |
|------|---------|
| `toolbar-button.tsx` | Compact 32x32 icon button with active/hover states |
| `model-select.tsx` | Dark-themed model dropdown for chat sidebar |
| `colors-popover.tsx` | Color picker wrapped in popover for toolbar |
| `fonts-popover.tsx` | Typography/spacing controls in popover |

### Layout Components (`components/layout/`)
| File | Purpose |
|------|---------|
| `top-toolbar.tsx` | Full-width toolbar with logo, tabs, design tools, viewport controls |
| `chat-sidebar.tsx` | Dark neutral chat sidebar with messages, model select, input |
| `main-preview.tsx` | Simplified preview area with skeleton loader support |

### UI Components (`components/ui/`)
| File | Purpose |
|------|---------|
| `popover.tsx` | Radix UI Popover wrapper with animations |

### Chat Components (`components/chat/`)
| File | Purpose |
|------|---------|
| `chat-input-dark.tsx` | Dark-themed chat input with suggestion chips |

## Files Modified

### `app/globals.css`
- Added chat sidebar CSS variables (`--chat-sidebar-*`)
- Added toolbar CSS variables (`--toolbar-*`)
- Updated entire color scheme from Tailwind **slate** to **neutral**
- Removed all blue tints from light and dark modes

### `components/layout/app-shell.tsx`
- Restructured from 3-column to toolbar + sidebar + main layout
- Integrated new TopToolbar, ChatSidebar, and MainPreview components

## Color Scheme

### Light Mode (Neutral)
```css
--background: #ffffff;
--foreground: #171717;      /* neutral-900 */
--muted: #f5f5f5;           /* neutral-100 */
--muted-foreground: #737373; /* neutral-500 */
--primary: #171717;          /* dark buttons */
--border: #e5e5e5;          /* neutral-200 */
```

### Dark Mode (Neutral)
```css
--background: #0a0a0a;       /* neutral-950 */
--foreground: #fafafa;       /* neutral-50 */
--muted: #171717;            /* neutral-900 */
--muted-foreground: #a3a3a3; /* neutral-400 */
--primary: #fafafa;          /* light buttons */
--border: #262626;           /* neutral-800 */
```

### Chat Sidebar (Always Dark)
```css
--chat-sidebar-bg: #141414;        /* slightly darker than muted */
--chat-sidebar-fg: #fafafa;
--chat-sidebar-muted: #1f1f1f;
--chat-sidebar-muted-fg: #a3a3a3;
--chat-sidebar-border: #2a2a2a;
--chat-sidebar-input-bg: #0a0a0a;
```

## Dependencies Added

```bash
npm install @radix-ui/react-popover
```

## Deprecated Files

The following files are no longer used (replaced by new components):
- `components/layout/sidebar.tsx` → replaced by toolbar popovers
- `components/layout/chat-panel.tsx` → replaced by `chat-sidebar.tsx`
- `components/layout/preview-panel.tsx` → replaced by `main-preview.tsx`

## Key Features

### Top Toolbar
- **Left**: Mobile menu toggle, Volt logo
- **Center**: Preview/Code segmented control, Fonts popover, Colors popover
- **Right**: Viewport switcher (Desktop/Tablet/Mobile), theme toggle, copy code, export button

### Chat Sidebar
- Dark neutral background (#141414) - slightly darker than main content
- Model selector dropdown at bottom
- Dark-themed chat input with send button
- Suggestion chips for quick prompts
- Slide-in animations for messages

### Main Preview
- Clean muted background (#171717 in dark mode)
- Skeleton loader during generation
- Viewport-responsive preview
- Riff panel at bottom

### Design Token Popovers
- Colors popover: 6 color pickers (Primary, Secondary, Background, Foreground, Muted, Accent)
- Fonts popover: Typography panel + Spacing panel combined

## Responsive Behavior

- **Desktop (lg+)**: Chat sidebar visible at 380px, main preview fills remaining space
- **Mobile (<lg)**: Chat sidebar overlays with hamburger menu toggle in toolbar
- Mobile overlay with semi-transparent backdrop

## Visual Hierarchy

| Element | Background | Purpose |
|---------|------------|---------|
| Toolbar | `#0a0a0a` (background) | Navigation, controls |
| Chat Sidebar | `#141414` | Secondary - recedes visually |
| Main Preview | `#171717` (muted) | Primary focus area |
| Input fields | `#0a0a0a` | Darkest - clear input areas |

## Animation Updates

All animations from Phase 6 Polish remain:
- Message slide-in (left/right based on role)
- Fade-in-up for content reveals
- Shimmer for skeleton loaders
- Scale transitions on buttons
- Respects `prefers-reduced-motion`

## Recent Updates

### Full Viewport Preview
- Preview now takes 100% width/height in desktop mode (no borders/padding)
- Tablet/mobile viewports remain centered with device frame
- Added Sandpack CSS overrides in `globals.css` for full height

### Riff Toolbar
- Moved riff controls from bottom drawer to compact horizontal toolbar
- New `components/riff/riff-toolbar.tsx` with inline suggestion chips
- Appears above preview when component exists

### Chat Improvements
- **Building Indicator**: Shows animated step progress instead of raw code during generation
  - Steps: Analyzing → Setting up → Writing code → Adding styles → Finalizing
- **Reset Button**: Added to chat header to clear conversation and component
- **Image Upload**: Fixed and working with auto-compression for images >4.5MB

### Model Selector Expansion
7 models now available, grouped by provider:
- **Anthropic**: Claude Opus 4.5, Claude Sonnet 4
- **OpenAI**: GPT-4o, o1, o1-mini
- **Google**: Gemini 2.0 Flash, Gemini 1.5 Pro

### Files Modified
- `components/layout/main-preview.tsx` - Removed RiffPanel, added RiffToolbar
- `components/preview/live-preview.tsx` - Full viewport sizing
- `components/layout/chat-sidebar.tsx` - Building indicator, reset button
- `components/chat/chat-input-dark.tsx` - Image compression, better error handling
- `components/riff/riff-toolbar.tsx` - New compact riff controls
- `lib/ai/providers.ts` - 7 model configurations
- `app/globals.css` - Sandpack full height overrides
