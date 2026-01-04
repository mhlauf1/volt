'use client';

import { useState } from 'react';
import { ChevronDown, RotateCcw } from 'lucide-react';
import { ColorPicker } from './color-picker';
import { TypographyPanel } from './typography-panel';
import { SpacingPanel } from './spacing-panel';
import { useDesignStore } from '@/lib/store/design-store';
import { Button } from '@/components/ui/button';
import { SimpleTooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/cn';
import type { DesignTokens } from '@/types';

type ShadowIntensity = DesignTokens['shadows']['intensity'];

const SHADOW_OPTIONS: Array<{ value: ShadowIntensity; label: string }> = [
  { value: 'subtle', label: 'Subtle' },
  { value: 'medium', label: 'Medium' },
  { value: 'strong', label: 'Strong' },
];

interface DesignPanelProps {
  className?: string;
}

export function DesignPanel({ className }: DesignPanelProps) {
  const [openSections, setOpenSections] = useState<Set<string>>(new Set(['colors']));
  const { tokens, updateColors, updateShadows, resetTokens } = useDesignStore();

  const toggleSection = (section: string) => {
    setOpenSections((prev) => {
      const next = new Set(prev);
      if (next.has(section)) {
        next.delete(section);
      } else {
        next.add(section);
      }
      return next;
    });
  };

  return (
    <div className={cn('space-y-1', className)}>
      {/* Colors Section */}
      <CollapsibleSection
        title="Colors"
        isOpen={openSections.has('colors')}
        onToggle={() => toggleSection('colors')}
      >
        <div className="space-y-2 pt-2">
          <ColorPicker
            label="Primary"
            value={tokens.colors.primary}
            onChange={(color) => updateColors({ primary: color })}
          />
          <ColorPicker
            label="Secondary"
            value={tokens.colors.secondary}
            onChange={(color) => updateColors({ secondary: color })}
          />
          <ColorPicker
            label="Background"
            value={tokens.colors.background}
            onChange={(color) => updateColors({ background: color })}
          />
          <ColorPicker
            label="Foreground"
            value={tokens.colors.foreground}
            onChange={(color) => updateColors({ foreground: color })}
          />
          <ColorPicker
            label="Muted"
            value={tokens.colors.muted}
            onChange={(color) => updateColors({ muted: color })}
          />
          <ColorPicker
            label="Accent"
            value={tokens.colors.accent}
            onChange={(color) => updateColors({ accent: color })}
          />
        </div>
      </CollapsibleSection>

      {/* Typography Section */}
      <CollapsibleSection
        title="Typography"
        isOpen={openSections.has('typography')}
        onToggle={() => toggleSection('typography')}
      >
        <TypographyPanel className="pt-2" />
      </CollapsibleSection>

      {/* Spacing & Borders Section */}
      <CollapsibleSection
        title="Spacing & Borders"
        isOpen={openSections.has('spacing')}
        onToggle={() => toggleSection('spacing')}
      >
        <SpacingPanel className="pt-2" />
      </CollapsibleSection>

      {/* Shadows Section */}
      <CollapsibleSection
        title="Shadows"
        isOpen={openSections.has('shadows')}
        onToggle={() => toggleSection('shadows')}
      >
        <div className="space-y-3 pt-2">
          {/* Enable/Disable Toggle */}
          <label className="flex items-center justify-between">
            <span className="text-xs font-medium text-muted-foreground">Enable Shadows</span>
            <button
              type="button"
              role="switch"
              aria-checked={tokens.shadows.enabled}
              onClick={() => updateShadows({ enabled: !tokens.shadows.enabled })}
              className={cn(
                'relative h-5 w-9 rounded-full transition-colors',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                tokens.shadows.enabled ? 'bg-primary' : 'bg-muted'
              )}
            >
              <span
                className={cn(
                  'absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-background shadow-sm transition-transform',
                  tokens.shadows.enabled && 'translate-x-4'
                )}
              />
            </button>
          </label>

          {/* Intensity Options */}
          {tokens.shadows.enabled && (
            <div className="space-y-2">
              <label className="text-xs font-medium text-muted-foreground">Intensity</label>
              <div className="flex gap-1">
                {SHADOW_OPTIONS.map((option) => (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => updateShadows({ intensity: option.value })}
                    className={cn(
                      'flex-1 rounded-md px-2 py-1.5 text-xs font-medium transition-colors',
                      'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                      tokens.shadows.intensity === option.value
                        ? 'bg-primary text-primary-foreground'
                        : 'bg-muted hover:bg-muted/80 text-muted-foreground'
                    )}
                  >
                    {option.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </CollapsibleSection>

      {/* Reset Button */}
      <div className="pt-3">
        <SimpleTooltip content="Reset all design tokens to defaults">
          <Button
            variant="outline"
            size="sm"
            onClick={resetTokens}
            className="w-full"
          >
            <RotateCcw className="mr-2 h-3.5 w-3.5" />
            Reset to Defaults
          </Button>
        </SimpleTooltip>
      </div>
    </div>
  );
}

interface CollapsibleSectionProps {
  title: string;
  isOpen: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}

function CollapsibleSection({ title, isOpen, onToggle, children }: CollapsibleSectionProps) {
  return (
    <div className="rounded-lg border border-border">
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          'flex w-full items-center justify-between px-3 py-2.5 text-left',
          'hover:bg-muted/50 transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-inset focus:ring-ring',
          isOpen && 'border-b border-border'
        )}
      >
        <span className="text-sm font-medium">{title}</span>
        <ChevronDown
          className={cn(
            'h-4 w-4 text-muted-foreground transition-transform duration-200',
            isOpen && 'rotate-180'
          )}
        />
      </button>
      <div
        className={cn(
          'overflow-hidden transition-all duration-200 ease-out',
          isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'
        )}
      >
        <div className="p-3">{children}</div>
      </div>
    </div>
  );
}
