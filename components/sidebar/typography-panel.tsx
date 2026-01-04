'use client';

import * as Select from '@radix-ui/react-select';
import * as Slider from '@radix-ui/react-slider';
import { ChevronDown, Check } from 'lucide-react';
import { useDesignStore } from '@/lib/store/design-store';
import { cn } from '@/lib/utils/cn';

const FONT_OPTIONS = [
  { value: 'Inter', label: 'Inter', category: 'sans' },
  { value: 'system-ui', label: 'System UI', category: 'sans' },
  { value: 'Roboto', label: 'Roboto', category: 'sans' },
  { value: 'Poppins', label: 'Poppins', category: 'sans' },
  { value: 'Georgia', label: 'Georgia', category: 'serif' },
  { value: 'Merriweather', label: 'Merriweather', category: 'serif' },
  { value: 'JetBrains Mono', label: 'JetBrains Mono', category: 'mono' },
];

interface TypographyPanelProps {
  className?: string;
}

export function TypographyPanel({ className }: TypographyPanelProps) {
  const { tokens, updateTypography } = useDesignStore();

  return (
    <div className={cn('space-y-4', className)}>
      {/* Font Family Select */}
      <div className="space-y-2">
        <label className="text-xs font-medium text-muted-foreground">Font Family</label>
        <Select.Root
          value={tokens.typography.fontFamily}
          onValueChange={(value) => updateTypography({ fontFamily: value })}
        >
          <Select.Trigger
            className={cn(
              'flex w-full items-center justify-between rounded-md border border-input px-3 py-2 text-sm',
              'hover:bg-muted/50 transition-colors',
              'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
              'data-[placeholder]:text-muted-foreground'
            )}
          >
            <Select.Value placeholder="Select font..." />
            <Select.Icon>
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            </Select.Icon>
          </Select.Trigger>

          <Select.Portal>
            <Select.Content
              className={cn(
                'overflow-hidden rounded-md border border-border bg-background shadow-lg',
                'animate-in fade-in-0 zoom-in-95 duration-100'
              )}
              position="popper"
              sideOffset={4}
            >
              <Select.Viewport className="p-1">
                <Select.Group>
                  <Select.Label className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                    Sans Serif
                  </Select.Label>
                  {FONT_OPTIONS.filter((f) => f.category === 'sans').map((font) => (
                    <SelectItem key={font.value} value={font.value}>
                      {font.label}
                    </SelectItem>
                  ))}
                </Select.Group>

                <Select.Separator className="my-1 h-px bg-border" />

                <Select.Group>
                  <Select.Label className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                    Serif
                  </Select.Label>
                  {FONT_OPTIONS.filter((f) => f.category === 'serif').map((font) => (
                    <SelectItem key={font.value} value={font.value}>
                      {font.label}
                    </SelectItem>
                  ))}
                </Select.Group>

                <Select.Separator className="my-1 h-px bg-border" />

                <Select.Group>
                  <Select.Label className="px-2 py-1.5 text-xs font-semibold text-muted-foreground">
                    Monospace
                  </Select.Label>
                  {FONT_OPTIONS.filter((f) => f.category === 'mono').map((font) => (
                    <SelectItem key={font.value} value={font.value}>
                      {font.label}
                    </SelectItem>
                  ))}
                </Select.Group>
              </Select.Viewport>
            </Select.Content>
          </Select.Portal>
        </Select.Root>
      </div>

      {/* Base Size Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-medium text-muted-foreground">Base Size</label>
          <span className="text-xs font-mono text-muted-foreground">
            {tokens.typography.fontSizeBase}px
          </span>
        </div>
        <Slider.Root
          className="relative flex h-5 w-full touch-none select-none items-center"
          value={[tokens.typography.fontSizeBase]}
          onValueChange={([value]) => updateTypography({ fontSizeBase: value })}
          min={12}
          max={24}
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
            {tokens.typography.fontSizeScale.toFixed(2)}
          </span>
        </div>
        <Slider.Root
          className="relative flex h-5 w-full touch-none select-none items-center"
          value={[tokens.typography.fontSizeScale]}
          onValueChange={([value]) => updateTypography({ fontSizeScale: value })}
          min={1.1}
          max={1.5}
          step={0.05}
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

interface SelectItemProps {
  value: string;
  children: React.ReactNode;
}

function SelectItem({ value, children }: SelectItemProps) {
  return (
    <Select.Item
      value={value}
      className={cn(
        'relative flex cursor-pointer select-none items-center rounded px-2 py-1.5 text-sm outline-none',
        'hover:bg-muted focus:bg-muted',
        'data-[disabled]:pointer-events-none data-[disabled]:opacity-50'
      )}
    >
      <Select.ItemText>{children}</Select.ItemText>
      <Select.ItemIndicator className="absolute right-2">
        <Check className="h-4 w-4" />
      </Select.ItemIndicator>
    </Select.Item>
  );
}
