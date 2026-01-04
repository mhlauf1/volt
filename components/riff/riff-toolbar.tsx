'use client';

import { useState, useCallback } from 'react';
import { Wand2, Undo2, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SimpleTooltip } from '@/components/ui/tooltip';
import { RiffChip } from './riff-chip';
import { useAppStore } from '@/lib/store/app-store';
import { useDesignStore } from '@/lib/store/design-store';
import { getRiffSuggestions } from '@/lib/ai/riff-suggestions';
import { extractComponentCode } from '@/components/chat/code-block';
import { cn } from '@/lib/utils/cn';

export function RiffToolbar() {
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

  const suggestions = currentCode ? getRiffSuggestions(currentCode).slice(0, 4) : [];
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

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            fullContent += decoder.decode(value, { stream: true });
          }
        }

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
    <div className="flex items-center gap-3 px-4 py-2 bg-background/80 backdrop-blur-sm border-b border-border">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Wand2 className="h-4 w-4" />
        <span className="font-medium hidden sm:inline">Riff:</span>
      </div>

      {/* Suggestion chips */}
      <div className="flex items-center gap-2 flex-wrap">
        {suggestions.map((suggestion) => (
          <RiffChip
            key={suggestion.id}
            suggestion={suggestion}
            onClick={() => handleRiff(suggestion.instruction)}
            disabled={isRiffing}
          />
        ))}
      </div>

      {/* Custom input */}
      <form onSubmit={handleSubmitCustom} className="flex items-center gap-2 flex-1 max-w-md ml-auto">
        <input
          type="text"
          value={customInstruction}
          onChange={(e) => setCustomInstruction(e.target.value)}
          placeholder="Or describe changes..."
          disabled={isRiffing}
          className={cn(
            'flex-1 min-w-0 rounded-md border border-input bg-background px-3 py-1.5',
            'text-sm placeholder:text-muted-foreground',
            'focus:outline-none focus:ring-1 focus:ring-ring',
            'disabled:cursor-not-allowed disabled:opacity-50'
          )}
        />

        {canUndo && (
          <SimpleTooltip content="Undo">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={undoRiff}
              disabled={isRiffing}
            >
              <Undo2 className="h-4 w-4" />
            </Button>
          </SimpleTooltip>
        )}

        <SimpleTooltip content="Apply">
          <Button
            type="submit"
            size="icon"
            className="h-8 w-8"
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
  );
}
