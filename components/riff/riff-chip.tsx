'use client';

import type { RiffSuggestion } from '@/types';
import { cn } from '@/lib/utils/cn';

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
        'px-3 py-1.5 text-sm rounded-full border border-border',
        'bg-background shadow-sm',
        'transition-all duration-150',
        'hover:bg-muted hover:border-muted-foreground/30 hover:shadow-md hover:scale-[1.02]',
        'active:scale-[0.98]',
        'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100',
        'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2'
      )}
    >
      {suggestion.label}
    </button>
  );
}
