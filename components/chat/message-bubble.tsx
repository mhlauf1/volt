'use client';

import { CodeBlock, extractCodeBlocks } from './code-block';
import type { Message } from '@/types';
import { cn } from '@/lib/utils/cn';

interface MessageBubbleProps {
  message: Message;
}

export function MessageBubble({ message }: MessageBubbleProps) {
  const isUser = message.role === 'user';

  // Parse content to separate text and code blocks
  const { textParts, codeBlocks } = parseMessageContent(message.content);

  return (
    <div
      className={cn(
        'flex',
        isUser ? 'justify-end' : 'justify-start',
        isUser ? 'animate-slide-in-right' : 'animate-slide-in-left'
      )}
    >
      <div
        className={cn(
          'max-w-[85%] rounded-lg shadow-bubble',
          isUser
            ? 'bg-primary text-primary-foreground px-4 py-2'
            : 'bg-muted/50 px-4 py-3'
        )}
      >
        {isUser ? (
          // User messages - simple text
          <>
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            {message.image && (
              <div className="mt-2">
                <img
                  src={message.image}
                  alt="Uploaded"
                  className="max-w-[200px] rounded border border-primary-foreground/20"
                />
              </div>
            )}
          </>
        ) : (
          // Assistant messages - can have text and code blocks
          <div className="space-y-3">
            {textParts.map((text, i) => (
              <div key={`text-${i}`}>
                {text && (
                  <p className="text-sm text-foreground whitespace-pre-wrap leading-relaxed">
                    {text}
                  </p>
                )}
                {codeBlocks[i] && (
                  <CodeBlock
                    code={codeBlocks[i].code}
                    language={codeBlocks[i].language}
                  />
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/**
 * Parse message content to separate text and code blocks
 */
function parseMessageContent(content: string): {
  textParts: string[];
  codeBlocks: { code: string; language: string }[];
} {
  const codeBlockRegex = /```(\w+)?\s*\n([\s\S]*?)```/g;
  const codeBlocks: { code: string; language: string }[] = [];
  const textParts: string[] = [];

  let lastIndex = 0;
  let match;

  while ((match = codeBlockRegex.exec(content)) !== null) {
    // Get text before this code block
    const textBefore = content.slice(lastIndex, match.index).trim();
    textParts.push(textBefore);

    // Get the code block
    codeBlocks.push({
      language: match[1] || 'text',
      code: match[2].trim(),
    });

    lastIndex = match.index + match[0].length;
  }

  // Get any remaining text after the last code block
  const remainingText = content.slice(lastIndex).trim();
  if (remainingText || textParts.length === 0) {
    textParts.push(remainingText);
  }

  // Ensure arrays are the same length for rendering
  while (codeBlocks.length < textParts.length - 1) {
    codeBlocks.push({ code: '', language: '' });
  }

  return { textParts, codeBlocks };
}
