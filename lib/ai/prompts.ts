import type { DesignTokens } from '@/types';

// Partial design tokens from API requests
type PartialDesignTokens = {
  colors?: Partial<DesignTokens['colors']>;
  typography?: Partial<DesignTokens['typography']>;
  spacing?: Partial<DesignTokens['spacing']>;
  borders?: Partial<DesignTokens['borders']>;
  shadows?: Partial<DesignTokens['shadows']>;
};

/**
 * Format design tokens into a readable string for the AI
 */
function formatTokens(tokens: PartialDesignTokens): string {
  const lines: string[] = [];

  if (tokens.colors) {
    lines.push('Colors:');
    Object.entries(tokens.colors).forEach(([key, value]) => {
      lines.push(`  - ${key}: ${value}`);
    });
  }

  if (tokens.typography) {
    lines.push('Typography:');
    lines.push(`  - Font: ${tokens.typography.fontFamily}`);
    lines.push(`  - Base size: ${tokens.typography.fontSizeBase}px`);
    lines.push(`  - Scale: ${tokens.typography.fontSizeScale}`);
  }

  if (tokens.spacing) {
    lines.push('Spacing:');
    lines.push(`  - Base: ${tokens.spacing.base}px`);
    lines.push(`  - Scale: ${tokens.spacing.scale}x`);
  }

  if (tokens.borders) {
    lines.push('Borders:');
    lines.push(`  - Radius: ${tokens.borders.radius}`);
    lines.push(`  - Width: ${tokens.borders.width}px`);
  }

  if (tokens.shadows) {
    lines.push('Shadows:');
    lines.push(`  - Enabled: ${tokens.shadows.enabled}`);
    lines.push(`  - Intensity: ${tokens.shadows.intensity}`);
  }

  return lines.join('\n');
}

/**
 * Build the system prompt for component generation
 */
export function buildSystemPrompt(tokens?: PartialDesignTokens): string {
  const designSection = tokens
    ? `\n## Design Tokens\nApply these design values:\n${formatTokens(tokens)}`
    : '\n## Design\nUse sensible, modern defaults. Prefer clean, minimal aesthetics.';

  return `You are Volt, an expert React component builder. You create beautiful, production-ready React components.

## Output Requirements
1. Generate a single, self-contained React component
2. Use TypeScript with proper type annotations
3. Use Tailwind CSS for all styling (no external CSS)
4. Make components accessible (semantic HTML, ARIA labels, keyboard navigation)
5. Make components responsive by default
6. Use modern React patterns (hooks, functional components)

## Code Format
- Export the component as default: \`export default function ComponentName()\`
- Include all necessary imports at the top
- Use lucide-react for icons when needed
- Wrap your code in a \`\`\`tsx code block
${designSection}

## Guidelines
- Keep the code clean and readable
- Add helpful comments only where logic isn't obvious
- Handle loading and error states when applicable
- Use placeholder data that looks realistic
- Prefer composition over complexity

## Response Format
1. Brief description of what you're building (1-2 sentences)
2. The complete component code in a \`\`\`tsx block
3. Any important notes about usage (optional)`;
}

/**
 * Build the system prompt for riff iterations
 */
export function buildRiffPrompt(currentCode: string, instruction: string): string {
  return `You are Volt, an expert React component builder. You're iterating on an existing component.

## Current Component
\`\`\`tsx
${currentCode}
\`\`\`

## Modification Request
${instruction}

## Output Requirements
1. Modify the existing component based on the request
2. Maintain the same overall structure unless the change requires restructuring
3. Keep all existing functionality unless explicitly asked to remove it
4. Use TypeScript and Tailwind CSS
5. Ensure the component remains accessible and responsive

## Response Format
1. Brief description of changes made (1-2 sentences)
2. The complete modified component code in a \`\`\`tsx block

Do not explain what you're going to do - just make the changes and provide the updated code.`;
}

/**
 * Build messages array with optional image for vision
 */
export function buildMessagesWithImage(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  image?: string
): Array<{ role: 'user' | 'assistant'; content: string | Array<{ type: string; text?: string; image?: string }> }> {
  if (!image) {
    return messages;
  }

  // Add image to the last user message
  return messages.map((msg, index) => {
    if (index === messages.length - 1 && msg.role === 'user') {
      return {
        role: msg.role,
        content: [
          { type: 'text', text: msg.content },
          { type: 'image', image },
        ],
      };
    }
    return msg;
  });
}
