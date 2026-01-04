# Phase 4: Preview & Riff

## Status: COMPLETE

## Overview
Implement Sandpack live preview, Monaco code editor, viewport switcher, and the Riff iteration panel.

## Files to Create

### Preview Components

#### `components/preview/live-preview.tsx`
Sandpack wrapper with Tailwind support:
```typescript
import { SandpackProvider, SandpackPreview } from '@codesandbox/sandpack-react';

interface LivePreviewProps {
  code: string;
  viewport: Viewport;
}

export function LivePreview({ code, viewport }: LivePreviewProps) {
  const files = {
    '/App.tsx': wrapWithApp(code),
    '/styles.css': `@tailwind base; @tailwind components; @tailwind utilities;`,
  };

  return (
    <SandpackProvider
      template="react-ts"
      files={files}
      options={{
        externalResources: ['https://cdn.tailwindcss.com'],
      }}
      customSetup={{
        dependencies: {
          'lucide-react': 'latest',
        },
      }}
    >
      <div style={{ width: viewportWidths[viewport] }}>
        <SandpackPreview showNavigator={false} />
      </div>
    </SandpackProvider>
  );
}
```

#### `components/preview/code-view.tsx`
Monaco editor for code display:
```typescript
import Editor from '@monaco-editor/react';

interface CodeViewProps {
  code: string;
  onChange?: (code: string) => void;
  readOnly?: boolean;
}

export function CodeView({ code, onChange, readOnly = true }: CodeViewProps) {
  return (
    <Editor
      height="100%"
      language="typescript"
      theme="vs-dark"
      value={code}
      onChange={(value) => onChange?.(value || '')}
      options={{
        readOnly,
        minimap: { enabled: false },
        fontSize: 14,
        fontFamily: 'var(--font-mono)',
      }}
    />
  );
}
```

#### `components/preview/preview-toolbar.tsx`
Toolbar with controls:
```typescript
interface PreviewToolbarProps {
  viewport: Viewport;
  setViewport: (vp: Viewport) => void;
  previewMode: PreviewMode;
  setPreviewMode: (mode: PreviewMode) => void;
  onCopy: () => void;
}

// Viewport buttons: desktop, tablet, mobile
// Theme toggle (preview theme, not app theme)
// Copy button
// Mode tabs: Preview | Code
```

#### `components/preview/copy-button.tsx`
Copy to clipboard with feedback:
```typescript
export function CopyButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Button onClick={handleCopy} variant="ghost" size="icon">
      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
    </Button>
  );
}
```

### Riff Components

#### `components/riff/riff-panel.tsx`
Main riff interface:
```typescript
interface RiffPanelProps {
  currentCode: string;
  onRiff: (instruction: string) => void;
  isLoading: boolean;
}

// Shows suggested riffs (chips)
// Custom riff input
// Undo button (if history exists)
```

#### `components/riff/riff-chip.tsx`
Individual riff suggestion button:
```typescript
interface RiffChipProps {
  suggestion: RiffSuggestion;
  onClick: () => void;
  disabled?: boolean;
}

export function RiffChip({ suggestion, onClick, disabled }: RiffChipProps) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        'px-3 py-1.5 text-sm rounded-full border',
        'hover:bg-muted transition-colors',
        'disabled:opacity-50 disabled:cursor-not-allowed'
      )}
    >
      {suggestion.label}
    </button>
  );
}
```

#### `lib/ai/riff-suggestions.ts`
Context-aware suggestion generator:
```typescript
export function getRiffSuggestions(code: string): RiffSuggestion[] {
  const suggestions: RiffSuggestion[] = [];

  // Analyze code to suggest relevant riffs
  if (!code.includes('hover:')) {
    suggestions.push({
      id: 'hover',
      label: 'Add hover effects',
      instruction: 'Add subtle hover animations to interactive elements',
    });
  }

  if (!code.includes('motion') && !code.includes('animate')) {
    suggestions.push({
      id: 'animation',
      label: 'Add animations',
      instruction: 'Add smooth entrance animations',
    });
  }

  // Always include common suggestions
  suggestions.push(
    { id: 'responsive', label: 'Make responsive', instruction: '...' },
    { id: 'simplify', label: 'Simplify', instruction: '...' },
    { id: 'dark-mode', label: 'Add dark mode', instruction: '...' },
  );

  return suggestions.slice(0, 6); // Max 6 suggestions
}
```

## Implementation Order

1. Create LivePreview with Sandpack
2. Create CodeView with Monaco
3. Build PreviewToolbar with viewport switcher
4. Create CopyButton component
5. Build RiffChip and RiffPanel
6. Implement riff suggestions logic
7. Wire up to stores and API

## Key Patterns

### Sandpack File Wrapping
```typescript
function wrapWithApp(componentCode: string): string {
  return `
import Component from './Component';

export default function App() {
  return (
    <div className="p-4">
      <Component />
    </div>
  );
}
`;
}
```

### Viewport Transition
```typescript
<div
  className="transition-all duration-300"
  style={{ width: viewportWidths[viewport] }}
>
  {/* Preview content */}
</div>
```

### Riff Undo
```typescript
const { riffHistory, currentCode, undoRiff } = useAppStore();

const handleUndo = () => {
  if (riffHistory.length > 0) {
    undoRiff(); // Pops last code from history
  }
};
```

## Viewport Sizes
| Viewport | Width |
|----------|-------|
| Desktop | 100% |
| Tablet | 768px |
| Mobile | 375px |

## Next Phase
→ Phase 5: Sidebar & Polish
