'use client';

import { useCallback } from 'react';
import { Zap, Settings, Sun, Moon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SimpleTooltip } from '@/components/ui/tooltip';
import { DesignPanel } from '@/components/sidebar/design-panel';
import { PromptTemplates } from '@/components/sidebar/prompt-templates';
import { SavedComponents } from '@/components/sidebar/saved-components';
import { useThemeStore } from '@/lib/store/theme-store';
import { useAppStore } from '@/lib/store/app-store';
import { modelInfo } from '@/lib/ai/providers';
import { cn } from '@/lib/utils/cn';
import type { SavedComponent, AIModel } from '@/types';

export function Sidebar() {
  const { resolvedTheme, setTheme } = useThemeStore();
  const { selectedModel, setPendingPrompt, setCurrentCode } = useAppStore();

  const toggleTheme = () => {
    setTheme(resolvedTheme === 'light' ? 'dark' : 'light');
  };

  const handleTemplateSelect = useCallback((prompt: string) => {
    setPendingPrompt(prompt);
  }, [setPendingPrompt]);

  const handleLoadComponent = useCallback((component: SavedComponent) => {
    setCurrentCode(component.code);
  }, [setCurrentCode]);

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex h-14 items-center justify-between border-b border-sidebar-border px-4">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
            <Zap className="h-4 w-4 text-primary-foreground" />
          </div>
          <span className="text-lg font-semibold">Volt</span>
        </div>

        <div className="flex items-center gap-1">
          <SimpleTooltip content={resolvedTheme === 'light' ? 'Dark mode' : 'Light mode'}>
            <Button variant="ghost" size="icon" onClick={toggleTheme}>
              {resolvedTheme === 'light' ? (
                <Moon className="h-4 w-4" />
              ) : (
                <Sun className="h-4 w-4" />
              )}
            </Button>
          </SimpleTooltip>

          <SimpleTooltip content="Settings">
            <Button variant="ghost" size="icon">
              <Settings className="h-4 w-4" />
            </Button>
          </SimpleTooltip>
        </div>
      </div>

      {/* Content sections */}
      <div className="flex-1 overflow-y-auto p-4">
        {/* Model Selector Section */}
        <SidebarSection title="Model">
          <div className="flex flex-col gap-2">
            {(Object.keys(modelInfo) as AIModel[]).map((modelKey) => {
              const model = modelInfo[modelKey];
              return (
                <ModelOption
                  key={modelKey}
                  id={modelKey}
                  name={model.name}
                  description={model.description}
                  selected={selectedModel === modelKey}
                />
              );
            })}
          </div>
        </SidebarSection>

        {/* Design Panel Section */}
        <SidebarSection title="Design">
          <DesignPanel />
        </SidebarSection>

        {/* Templates Section */}
        <SidebarSection title="Templates">
          <PromptTemplates onSelect={handleTemplateSelect} />
        </SidebarSection>

        {/* Saved Components Section */}
        <SidebarSection title="Saved">
          <SavedComponents onLoad={handleLoadComponent} />
        </SidebarSection>
      </div>
    </div>
  );
}

interface SidebarSectionProps {
  title: string;
  children: React.ReactNode;
}

function SidebarSection({ title, children }: SidebarSectionProps) {
  return (
    <div className="mb-6">
      <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
        {title}
      </h3>
      {children}
    </div>
  );
}

interface ModelOptionProps {
  id: string;
  name: string;
  description: string;
  selected: boolean;
}

function ModelOption({ id, name, description, selected }: ModelOptionProps) {
  const setModel = useAppStore((state) => state.setModel);

  return (
    <button
      onClick={() => setModel(id as AIModel)}
      className={cn(
        'flex w-full items-center gap-3 rounded-lg p-3 text-left transition-colors',
        'hover:bg-muted',
        selected && 'bg-muted ring-1 ring-primary'
      )}
    >
      <div
        className={cn(
          'flex h-8 w-8 items-center justify-center rounded-md text-xs font-semibold',
          selected ? 'bg-primary text-primary-foreground' : 'bg-muted-foreground/20'
        )}
      >
        {name.charAt(0)}
      </div>
      <div>
        <div className="text-sm font-medium">{name}</div>
        <div className="text-xs text-muted-foreground">{description}</div>
      </div>
    </button>
  );
}
