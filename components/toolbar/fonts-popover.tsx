'use client';

import { Type } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { ToolbarButton } from './toolbar-button';
import { SimpleTooltip } from '@/components/ui/tooltip';
import { TypographyPanel } from '@/components/sidebar/typography-panel';
import { SpacingPanel } from '@/components/sidebar/spacing-panel';

export function FontsPopover() {
  return (
    <Popover>
      <SimpleTooltip content="Typography & Spacing">
        <PopoverTrigger asChild>
          <ToolbarButton>
            <Type className="h-4 w-4" />
          </ToolbarButton>
        </PopoverTrigger>
      </SimpleTooltip>
      <PopoverContent className="w-80" align="end" sideOffset={8}>
        <div className="space-y-4 max-h-[400px] overflow-y-auto pr-1">
          <div>
            <h4 className="font-medium text-sm mb-3">Typography</h4>
            <TypographyPanel />
          </div>
          <div className="border-t border-border pt-4">
            <h4 className="font-medium text-sm mb-3">Spacing & Borders</h4>
            <SpacingPanel />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
