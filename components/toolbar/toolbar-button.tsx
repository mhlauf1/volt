'use client';

import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils/cn';

interface ToolbarButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
}

export const ToolbarButton = forwardRef<HTMLButtonElement, ToolbarButtonProps>(
  ({ className, active, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          'inline-flex h-8 w-8 items-center justify-center rounded-md',
          'text-muted-foreground transition-all duration-150',
          'hover:bg-muted hover:text-foreground',
          'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
          'disabled:pointer-events-none disabled:opacity-50',
          active && 'bg-primary text-primary-foreground hover:bg-primary/90 hover:text-primary-foreground',
          className
        )}
        {...props}
      >
        {children}
      </button>
    );
  }
);
ToolbarButton.displayName = 'ToolbarButton';
