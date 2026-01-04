'use client';

import * as Select from '@radix-ui/react-select';
import { ChevronDown, Check, Sparkles } from 'lucide-react';
import { useAppStore } from '@/lib/store/app-store';
import { modelInfo } from '@/lib/ai/providers';
import { cn } from '@/lib/utils/cn';
import type { AIModel } from '@/types';

const MODEL_GROUPS = [
  {
    label: 'Anthropic',
    models: ['claude-opus-4.5', 'claude-sonnet-4'] as AIModel[],
  },
  {
    label: 'OpenAI',
    models: ['gpt-4o', 'gpt-o1', 'gpt-o1-mini'] as AIModel[],
  },
  {
    label: 'Google',
    models: ['gemini-2.0-flash', 'gemini-1.5-pro'] as AIModel[],
  },
];

export function ModelSelect() {
  const { selectedModel, setModel } = useAppStore();
  const currentModel = modelInfo[selectedModel];

  return (
    <Select.Root value={selectedModel} onValueChange={(v) => setModel(v as AIModel)}>
      <Select.Trigger
        className={cn(
          'flex items-center gap-2 rounded-lg px-3 py-2 text-sm w-full',
          'bg-chat-sidebar-input-bg border border-chat-sidebar-input-border',
          'text-chat-sidebar-fg hover:bg-chat-sidebar-muted transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-primary'
        )}
      >
        <Sparkles className="h-4 w-4 text-primary" />
        <Select.Value>
          <span className="flex items-center gap-2">
            <span className="font-medium">{currentModel?.name}</span>
            <span className="text-chat-sidebar-muted-fg text-xs">{currentModel?.description}</span>
          </span>
        </Select.Value>
        <Select.Icon className="ml-auto">
          <ChevronDown className="h-4 w-4 text-chat-sidebar-muted-fg" />
        </Select.Icon>
      </Select.Trigger>

      <Select.Portal>
        <Select.Content
          className={cn(
            'overflow-hidden rounded-lg border border-border bg-background shadow-lg min-w-[220px]',
            'animate-in fade-in-0 zoom-in-95'
          )}
          position="popper"
          sideOffset={4}
        >
          <Select.Viewport className="p-1">
            {MODEL_GROUPS.map((group, groupIndex) => (
              <Select.Group key={group.label}>
                <Select.Label className="px-3 py-1.5 text-xs font-medium text-muted-foreground">
                  {group.label}
                </Select.Label>
                {group.models.map((modelKey) => {
                  const model = modelInfo[modelKey];
                  return (
                    <Select.Item
                      key={modelKey}
                      value={modelKey}
                      className={cn(
                        'relative flex cursor-pointer select-none items-center rounded px-3 py-2 text-sm outline-none',
                        'hover:bg-muted focus:bg-muted'
                      )}
                    >
                      <Select.ItemText>
                        <span className="font-medium">{model.name}</span>
                        <span className="ml-2 text-muted-foreground text-xs">{model.description}</span>
                      </Select.ItemText>
                      <Select.ItemIndicator className="absolute right-2">
                        <Check className="h-4 w-4" />
                      </Select.ItemIndicator>
                    </Select.Item>
                  );
                })}
                {groupIndex < MODEL_GROUPS.length - 1 && (
                  <Select.Separator className="my-1 h-px bg-border" />
                )}
              </Select.Group>
            ))}
          </Select.Viewport>
        </Select.Content>
      </Select.Portal>
    </Select.Root>
  );
}
