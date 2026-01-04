'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SimpleTooltip } from '@/components/ui/tooltip';
import { ImageUpload } from './image-upload';
import { useAppStore } from '@/lib/store/app-store';
import { useDesignStore } from '@/lib/store/design-store';
import { extractComponentCode } from './code-block';
import { cn } from '@/lib/utils/cn';

interface ChatInputProps {
  onSuggestionClick?: (suggestion: string) => void;
}

export function ChatInput({ onSuggestionClick }: ChatInputProps) {
  const [input, setInput] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const {
    messages,
    addMessage,
    updateLastMessage,
    setCurrentCode,
    selectedModel,
    isGenerating,
    setIsGenerating,
    pendingPrompt,
    clearPendingPrompt,
  } = useAppStore();

  const { tokens } = useDesignStore();

  // Listen for pending prompt from template selection
  useEffect(() => {
    if (pendingPrompt) {
      setInput(pendingPrompt);
      clearPendingPrompt();
      textareaRef.current?.focus();
      // Auto-resize for the new content
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 200)}px`;
      }
    }
  }, [pendingPrompt, clearPendingPrompt]);

  // Auto-resize textarea
  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);

    // Auto-resize
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 200)}px`;
  };

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();

      if (!input.trim() || isGenerating) return;

      const userMessage = input.trim();
      setInput('');
      setImage(null);

      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }

      // Add user message
      addMessage({
        role: 'user',
        content: userMessage,
        image: image || undefined,
      });

      // Add placeholder assistant message
      addMessage({
        role: 'assistant',
        content: '',
      });

      setIsGenerating(true);

      try {
        // Build messages for API
        const apiMessages = [
          ...messages.map((m) => ({ role: m.role, content: m.content })),
          { role: 'user' as const, content: userMessage },
        ];

        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: apiMessages,
            model: selectedModel,
            designTokens: tokens,
            image: image || undefined,
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || 'Failed to generate component');
        }

        // Stream the response (plain text stream)
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            fullContent += chunk;
            updateLastMessage(fullContent);
          }
        }

        // Extract and set component code
        const code = extractComponentCode(fullContent);
        if (code) {
          setCurrentCode(code);
          updateLastMessage(fullContent, code);
        }
      } catch (error) {
        console.error('Generation error:', error);
        updateLastMessage(
          `Error: ${error instanceof Error ? error.message : 'Failed to generate component'}`
        );
      } finally {
        setIsGenerating(false);
      }
    },
    [
      input,
      image,
      messages,
      selectedModel,
      tokens,
      isGenerating,
      addMessage,
      updateLastMessage,
      setCurrentCode,
      setIsGenerating,
    ]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInput(suggestion);
    textareaRef.current?.focus();
    onSuggestionClick?.(suggestion);
  };

  return (
    <form onSubmit={handleSubmit} className="border-t border-border p-4">
      <div className="flex items-end gap-2">
        <div className="relative flex-1">
          <textarea
            ref={textareaRef}
            value={input}
            onChange={handleInputChange}
            onKeyDown={handleKeyDown}
            placeholder="Describe the component you want to build..."
            disabled={isGenerating}
            className={cn(
              'min-h-[80px] w-full resize-none rounded-lg border border-input bg-background p-3',
              'text-sm placeholder:text-muted-foreground',
              'focus:outline-none focus:ring-2 focus:ring-ring',
              'disabled:cursor-not-allowed disabled:opacity-50'
            )}
          />

          {/* Image preview */}
          {image && (
            <div className="absolute bottom-2 left-2">
              <ImageUpload onImageSelect={setImage} disabled={isGenerating} />
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          {!image && (
            <ImageUpload onImageSelect={setImage} disabled={isGenerating} />
          )}

          <SimpleTooltip content="Send (Cmd+Enter)">
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isGenerating}
              className="h-10 w-10"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </SimpleTooltip>
        </div>
      </div>

      <p className="mt-2 text-xs text-muted-foreground">
        Press Cmd+Enter to send
      </p>
    </form>
  );
}

// Export suggestion chips for use in empty state
export function SuggestionChips({
  onSelect,
}: {
  onSelect: (suggestion: string) => void;
}) {
  const suggestions = [
    'Hero section with CTA',
    'Pricing cards',
    'Navigation menu',
    'Contact form',
    'Feature grid',
    'Testimonial carousel',
  ];

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {suggestions.map((suggestion, index) => (
        <button
          key={suggestion}
          type="button"
          onClick={() => onSelect(suggestion)}
          className={cn(
            'rounded-full border border-border px-3 py-1.5 text-sm',
            'bg-background shadow-sm',
            'transition-all duration-150',
            'hover:bg-muted hover:border-muted-foreground/30 hover:shadow-md hover:scale-[1.02]',
            'active:scale-[0.98]',
            'animate-fade-in-up'
          )}
          style={{ animationDelay: `${index * 50}ms` }}
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
}
