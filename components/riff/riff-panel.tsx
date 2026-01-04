'use client';

import { useState, useCallback } from 'react';
import { ChevronUp, ChevronDown, Undo2, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SimpleTooltip } from '@/components/ui/tooltip';
import { RiffChip } from './riff-chip';
import { useAppStore } from '@/lib/store/app-store';
import { useDesignStore } from '@/lib/store/design-store';
import { getRiffSuggestions } from '@/lib/ai/riff-suggestions';
import { extractComponentCode } from '@/components/chat/code-block';
import { cn } from '@/lib/utils/cn';

interface RiffPanelProps {
  isOpen: boolean;
  onToggle: () => void;
}

export function RiffPanel({ isOpen, onToggle }: RiffPanelProps) {
  const [customInstruction, setCustomInstruction] = useState('');
  const [isRiffing, setIsRiffing] = useState(false);

  const {
    currentCode,
    addRiff,
    riffHistory,
    undoRiff,
    selectedModel,
  } = useAppStore();

  const { tokens } = useDesignStore();

  const suggestions = currentCode ? getRiffSuggestions(currentCode) : [];
  const canUndo = riffHistory.length > 0;

  const handleRiff = useCallback(
    async (instruction: string) => {
      if (!currentCode || isRiffing) return;

      setIsRiffing(true);

      try {
        const response = await fetch('/api/riff', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            currentCode,
            riffInstruction: instruction,
            model: selectedModel,
            designTokens: tokens,
          }),
        });

        if (!response.ok) {
          const error = await response.json();
          throw new Error(error.message || 'Failed to riff component');
        }

        // Stream the response
        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;

            const chunk = decoder.decode(value, { stream: true });
            fullContent += chunk;
          }
        }

        // Extract and set new code
        const newCode = extractComponentCode(fullContent);
        if (newCode) {
          addRiff(newCode);
        }

        setCustomInstruction('');
      } catch (error) {
        console.error('Riff error:', error);
      } finally {
        setIsRiffing(false);
      }
    },
    [currentCode, selectedModel, tokens, isRiffing, addRiff]
  );

  const handleSubmitCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (customInstruction.trim()) {
      handleRiff(customInstruction.trim());
    }
  };

  if (!currentCode) return null;

  return (
    <div
      className={cn(
        'absolute bottom-0 left-0 right-0 bg-background border-t border-border',
        'transition-all duration-300 ease-in-out',
        isOpen ? 'translate-y-0' : 'translate-y-[calc(100%-48px)]'
      )}
    >
      {/* Toggle button */}
      <button
        onClick={onToggle}
        className={cn(
          'flex w-full items-center justify-between px-4 py-3',
          'hover:bg-muted transition-colors'
        )}
      >
        <span className="text-sm font-medium">Riff on this component</span>
        {isOpen ? (
          <ChevronDown className="h-4 w-4" />
        ) : (
          <ChevronUp className="h-4 w-4" />
        )}
      </button>

      {/* Panel content */}
      <div className="px-4 pb-4">
        {/* Suggestions */}
        <div className="mb-4">
          <p className="mb-2 text-xs text-muted-foreground">Suggestions</p>
          <div className="flex flex-wrap gap-2">
            {suggestions.map((suggestion) => (
              <RiffChip
                key={suggestion.id}
                suggestion={suggestion}
                onClick={() => handleRiff(suggestion.instruction)}
                disabled={isRiffing}
              />
            ))}
          </div>
        </div>

        {/* Custom instruction input */}
        <form onSubmit={handleSubmitCustom} className="flex gap-2">
          <input
            type="text"
            value={customInstruction}
            onChange={(e) => setCustomInstruction(e.target.value)}
            placeholder="Or describe what to change..."
            disabled={isRiffing}
            className={cn(
              'flex-1 rounded-lg border border-input bg-background px-3 py-2',
              'text-sm placeholder:text-muted-foreground',
              'focus:outline-none focus:ring-2 focus:ring-ring',
              'disabled:cursor-not-allowed disabled:opacity-50'
            )}
          />

          {/* Undo button */}
          {canUndo && (
            <SimpleTooltip content="Undo last riff">
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={undoRiff}
                disabled={isRiffing}
              >
                <Undo2 className="h-4 w-4" />
              </Button>
            </SimpleTooltip>
          )}

          {/* Submit button */}
          <SimpleTooltip content="Apply riff">
            <Button
              type="submit"
              size="icon"
              disabled={!customInstruction.trim() || isRiffing}
            >
              {isRiffing ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </SimpleTooltip>
        </form>
      </div>
    </div>
  );
}
