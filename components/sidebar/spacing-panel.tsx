'use client';

import * as Slider from '@radix-ui/react-slider';
import { useDesignStore } from '@/lib/store/design-store';
import { cn } from '@/lib/utils/cn';
import type { DesignTokens } from '@/types';

type BorderRadius = DesignTokens['borders']['radius'];

const RADIUS_OPTIONS: Array<{ value: BorderRadius; label: string }> = [
  { value: 'none', label: 'None' },
  { value: 'sm', label: 'SM' },
  { value: 'md', label: 'MD' },
  { value: 'lg', label: 'LG' },
  { value: 'xl', label: 'XL' },
  { value: 'full', label: 'Full' },
];

interface SpacingPanelProps {
  className?: string;
}

export function SpacingPanel({ className }: SpacingPanelProps) {
  const { tokens, updateSpacing, updateBorders } = useDesignStore();

  return (
    <div className={cn('space-y-4', className)}>
      {/* Base Spacing Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-muted-foreground">Base Spacing</label>
          <span className="text-xs font-mono text-muted-foreground">
            {tokens.spacing.base}px
          </span>
        </div>
        <Slider.Root
          className="relative flex h-5 w-full touch-none select-none items-center"
          value={[tokens.spacing.base]}
          onValueChange={([value]) => updateSpacing({ base: value })}
          min={2}
          max={8}
          step={1}
        >
          <Slider.Track className="relative h-1.5 w-full grow rounded-full bg-muted">
            <Slider.Range className="absolute h-full rounded-full bg-primary" />
          </Slider.Track>
          <Slider.Thumb
            className={cn(
              'block h-4 w-4 rounded-full bg-background border-2 border-primary shadow-sm',
              'hover:bg-muted transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2'
            )}
          />
        </Slider.Root>
      </div>

      {/* Scale Factor Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-muted-foreground">Scale Factor</label>
          <span className="text-xs font-mono text-muted-foreground">
            {tokens.spacing.scale.toFixed(1)}x
          </span>
        </div>
        <Slider.Root
          className="relative flex h-5 w-full touch-none select-none items-center"
          value={[tokens.spacing.scale]}
          onValueChange={([value]) => updateSpacing({ scale: value })}
          min={1.5}
          max={3}
          step={0.25}
        >
          <Slider.Track className="relative h-1.5 w-full grow rounded-full bg-muted">
            <Slider.Range className="absolute h-full rounded-full bg-primary" />
          </Slider.Track>
          <Slider.Thumb
            className={cn(
              'block h-4 w-4 rounded-full bg-background border-2 border-primary shadow-sm',
              'hover:bg-muted transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2'
            )}
          />
        </Slider.Root>
      </div>

      {/* Border Radius Toggle Group */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Border Radius</label>
        <div className="flex flex-wrap gap-1">
          {RADIUS_OPTIONS.map((option) => (
            <button
              key={option.value}
              type="button"
              onClick={() => updateBorders({ radius: option.value })}
              className={cn(
                'rounded-md px-2.5 py-1.5 text-xs font-medium transition-colors',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                tokens.borders.radius === option.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted hover:bg-muted/80 text-muted-foreground'
              )}
            >
              {option.label}
            </button>
          ))}
        </div>
      </div>

      {/* Border Width Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-muted-foreground">Border Width</label>
          <span className="text-xs font-mono text-muted-foreground">
            {tokens.borders.width}px
          </span>
        </div>
        <Slider.Root
          className="relative flex h-5 w-full touch-none select-none items-center"
          value={[tokens.borders.width]}
          onValueChange={([value]) => updateBorders({ width: value })}
          min={0}
          max={4}
          step={1}
        >
          <Slider.Track className="relative h-1.5 w-full grow rounded-full bg-muted">
            <Slider.Range className="absolute h-full rounded-full bg-primary" />
          </Slider.Track>
          <Slider.Thumb
            className={cn(
              'block h-4 w-4 rounded-full bg-background border-2 border-primary shadow-sm',
              'hover:bg-muted transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2'
            )}
          />
        </Slider.Root>
      </div>
    </div>
  );
}
