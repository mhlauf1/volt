'use client';

import { useState } from 'react';
import { Zap, Sun, Moon, Monitor, Tablet, Smartphone, Copy, Check, Download, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ToolbarButton } from '@/components/toolbar/toolbar-button';
import { ColorsPopover } from '@/components/toolbar/colors-popover';
import { FontsPopover } from '@/components/toolbar/fonts-popover';
import { SimpleTooltip } from '@/components/ui/tooltip';
import { useThemeStore } from '@/lib/store/theme-store';
import { useAppStore } from '@/lib/store/app-store';
import { cn } from '@/lib/utils/cn';
import type { Viewport, PreviewMode } from '@/types';

interface TopToolbarProps {
  viewport: Viewport;
  onViewportChange: (v: Viewport) => void;
  previewMode: PreviewMode;
  onPreviewModeChange: (m: PreviewMode) => void;
}

export function TopToolbar({
  viewport,
  onViewportChange,
  previewMode,
  onPreviewModeChange,
}: TopToolbarProps) {
  const { resolvedTheme, setTheme } = useThemeStore();
  const { currentCode, toggleSidebar } = useAppStore();
  const [copied, setCopied] = useState(false);

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'light' ? 'dark' : 'light');
  };

  const handleCopy = async () => {
    if (!currentCode) return;
    await navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <header className="flex h-[52px] items-center justify-between border-b border-toolbar-border bg-toolbar-bg px-4">
      {/* Left: Logo + Mobile menu */}
      <div className="flex items-center gap-3">
        <Button
          variant="ghost"
          size="icon"
          className="lg:hidden h-8 w-8"
          onClick={toggleSidebar}
        >
          <Menu className="h-4 w-4" />
        </Button>
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold hidden sm:block">Volt</span>
        </div>
      </div>

      {/* Center: Preview/Code tabs + Design tools */}
      <div className="flex items-center gap-4">
        {/* Mode switcher - segmented control style */}
        <div className="flex rounded-lg border border-border bg-muted p-1">
          <button
            onClick={() => onPreviewModeChange('preview')}
            className={cn(
              'px-3 py-1 text-sm font-medium rounded-md transition-all duration-150',
              previewMode === 'preview'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Preview
          </button>
          <button
            onClick={() => onPreviewModeChange('code')}
            className={cn(
              'px-3 py-1 text-sm font-medium rounded-md transition-all duration-150',
              previewMode === 'code'
                ? 'bg-background text-foreground shadow-sm'
                : 'text-muted-foreground hover:text-foreground'
            )}
          >
            Code
          </button>
        </div>

        {/* Design token buttons - hidden on mobile */}
        <div className="hidden md:flex items-center gap-1 border-l border-border pl-4">
          <FontsPopover />
          <ColorsPopover />
        </div>
      </div>

      {/* Right: Viewport, theme, actions */}
      <div className="flex items-center gap-2">
        {/* Viewport switcher - hidden on small screens */}
        <div className="hidden sm:flex items-center gap-0.5 rounded-lg border border-border p-0.5">
          <SimpleTooltip content="Desktop">
            <ToolbarButton active={viewport === 'desktop'} onClick={() => onViewportChange('desktop')}>
              <Monitor className="h-4 w-4" />
            </ToolbarButton>
          </SimpleTooltip>
          <SimpleTooltip content="Tablet">
            <ToolbarButton active={viewport === 'tablet'} onClick={() => onViewportChange('tablet')}>
              <Tablet className="h-4 w-4" />
            </ToolbarButton>
          </SimpleTooltip>
          <SimpleTooltip content="Mobile">
            <ToolbarButton active={viewport === 'mobile'} onClick={() => onViewportChange('mobile')}>
              <Smartphone className="h-4 w-4" />
            </ToolbarButton>
          </SimpleTooltip>
        </div>

        {/* Divider */}
        <div className="hidden sm:block h-6 w-px bg-border" />

        {/* Theme toggle */}
        <SimpleTooltip content={resolvedTheme === 'light' ? 'Dark mode' : 'Light mode'}>
          <ToolbarButton onClick={toggleTheme}>
            {resolvedTheme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </ToolbarButton>
        </SimpleTooltip>

        {/* Copy code */}
        <SimpleTooltip content={copied ? 'Copied!' : 'Copy code'}>
          <ToolbarButton onClick={handleCopy} disabled={!currentCode}>
            {copied ? <Check className="h-4 w-4 text-success" /> : <Copy className="h-4 w-4" />}
          </ToolbarButton>
        </SimpleTooltip>

        {/* Export button */}
        <Button variant="outline" size="sm" className="h-8 gap-1.5 hidden sm:flex" disabled={!currentCode}>
          <Download className="h-3.5 w-3.5" />
          Export
        </Button>
      </div>
    </header>
  );
}
