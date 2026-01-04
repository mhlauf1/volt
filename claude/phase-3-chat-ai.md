# Phase 3: Chat & AI Integration

## Status: COMPLETE

## Overview
Build chat UI, API routes for AI generation, streaming integration, and image upload for vision.

## Completed Tasks

### Files Created

| File | Purpose |
|------|---------|
| `lib/ai/providers.ts` | AI provider configurations (Claude, GPT-4, Gemini) |
| `lib/ai/prompts.ts` | System prompts for generation and riff |
| `lib/ai/templates.ts` | 20+ pre-built prompt templates |
| `app/api/generate/route.ts` | Generation endpoint with text streaming |
| `app/api/riff/route.ts` | Riff iteration endpoint |
| `components/chat/chat-messages.tsx` | Auto-scrolling message container |
| `components/chat/chat-input.tsx` | Input with streaming submission |
| `components/chat/message-bubble.tsx` | User/assistant message display |
| `components/chat/code-block.tsx` | Syntax-highlighted code with copy/apply |
| `components/chat/image-upload.tsx` | Image upload for vision features |

### Files Modified

| File | Changes |
|------|---------|
| `components/layout/chat-panel.tsx` | Integrated new chat components |
| `lib/store/app-store.ts` | Added 'use client' directive |
| `lib/store/design-store.ts` | Added 'use client' directive |
| `lib/store/theme-store.ts` | Refactored for safer initialization |

## Files to Create

### AI Configuration

#### `lib/ai/providers.ts`
AI provider setup:
```typescript
import { anthropic } from '@ai-sdk/anthropic';
import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';

export const providers = {
  claude: anthropic('claude-sonnet-4-20250514'),
  gpt4: openai('gpt-4o'),
  gemini: google('gemini-1.5-pro'),
};
```

#### `lib/ai/prompts.ts`
System prompts for generation and riff:
```typescript
export function buildSystemPrompt(tokens?: DesignTokens): string {
  return `You are Volt, an expert React component builder.

## Output Requirements
1. Single self-contained component
2. TypeScript with proper types
3. Tailwind CSS for styling
4. Accessible (semantic HTML, ARIA)
5. Responsive by default

## Design Tokens
${tokens ? formatTokens(tokens) : 'Use sensible defaults'}

## Code Format
- Use \`export default function ComponentName()\`
- Include imports at top
- Wrap code in \`\`\`tsx block`;
}

export function buildRiffPrompt(code: string, instruction: string): string {
  // Prompt for iterating on existing component
}
```

#### `lib/ai/templates.ts`
Pre-built prompt templates:
```typescript
export const promptTemplates: PromptTemplate[] = [
  {
    id: 'hero',
    name: 'Hero Section',
    category: 'hero',
    prompt: 'Create a modern hero section with...',
  },
  // ... more templates
];
```

### API Routes

#### `app/api/generate/route.ts`
Main generation endpoint with streaming:
```typescript
import { streamText } from 'ai';
import { generateRequestSchema } from '@/lib/security/validators';

export async function POST(req: Request) {
  // 1. Validate input
  const body = await req.json();
  const validated = generateRequestSchema.parse(body);

  // 2. Select provider
  const model = providers[validated.model];

  // 3. Build messages with image if present
  const messages = validated.image
    ? addImageToMessages(validated.messages, validated.image)
    : validated.messages;

  // 4. Stream response
  const result = await streamText({
    model,
    system: buildSystemPrompt(validated.designTokens),
    messages,
  });

  return result.toDataStreamResponse();
}
```

#### `app/api/riff/route.ts`
Riff iteration endpoint:
```typescript
export async function POST(req: Request) {
  const validated = riffRequestSchema.parse(await req.json());

  const result = await streamText({
    model: providers[validated.model],
    system: buildRiffPrompt(validated.currentCode, validated.riffInstruction),
    messages: [{ role: 'user', content: validated.riffInstruction }],
  });

  return result.toDataStreamResponse();
}
```

### Chat Components

#### `components/chat/chat-messages.tsx`
Scrollable message history:
- Auto-scroll on new messages
- Virtualized list for performance
- Loading state during generation

#### `components/chat/chat-input.tsx`
Prompt input with features:
- Textarea with auto-resize
- Image upload button
- Send button
- Keyboard shortcuts (Cmd+Enter)

#### `components/chat/message-bubble.tsx`
Individual message display:
- User messages (right-aligned)
- Assistant messages (left-aligned)
- Code block extraction
- "Apply to Preview" button

#### `components/chat/code-block.tsx`
Syntax-highlighted code display:
- Copy button
- Language indicator
- Line numbers (optional)

#### `components/chat/image-upload.tsx`
Screenshot upload component:
- Drag & drop
- Click to upload
- Preview thumbnail
- Remove button

## Implementation Order

1. Create AI providers and prompts
2. Build API routes (generate, riff)
3. Create ChatInput component
4. Create MessageBubble and CodeBlock
5. Build ChatMessages container
6. Add image upload support
7. Wire up streaming to store

## Key Patterns

### Streaming Response Parsing
```typescript
// Parse SSE format from AI SDK
const lines = chunk.split('\n');
for (const line of lines) {
  if (line.startsWith('0:')) {
    const text = line.slice(2).replace(/^"|"$/g, '');
    const decoded = text.replace(/\\n/g, '\n');
    // Append to message
  }
}
```

### Code Block Extraction
```typescript
const codeBlockRegex = /```(?:tsx?|jsx?)?\s*\n([\s\S]*?)```/;
const match = content.match(codeBlockRegex);
const code = match ? match[1].trim() : null;
```

### Image to Base64
```typescript
const reader = new FileReader();
reader.onload = (e) => {
  const base64 = e.target?.result as string;
  // Use in API request
};
reader.readAsDataURL(file);
```

## Rate Limits
- Generate: 20 requests/minute
- Riff: 30 requests/minute
- Image upload: 10 requests/minute

## Next Phase
→ Phase 4: Preview & Riff
