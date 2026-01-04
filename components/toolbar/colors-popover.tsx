'use client';

import { Palette } from 'lucide-react';
import { Popover, PopoverTrigger, PopoverContent } from '@/components/ui/popover';
import { ToolbarButton } from './toolbar-button';
import { SimpleTooltip } from '@/components/ui/tooltip';
import { ColorPicker } from '@/components/sidebar/color-picker';
import { useDesignStore } from '@/lib/store/design-store';

export function ColorsPopover() {
  const { tokens, updateColors } = useDesignStore();

  return (
    <Popover>
      <SimpleTooltip content="Colors">
        <PopoverTrigger asChild>
          <ToolbarButton>
            <Palette className="h-4 w-4" />
          </ToolbarButton>
        </PopoverTrigger>
      </SimpleTooltip>
      <PopoverContent className="w-80" align="end" sideOffset={8}>
        <div className="space-y-1">
          <h4 className="font-medium text-sm mb-3">Colors</h4>
          <div className="space-y-2 max-h-[350px] overflow-y-auto pr-1">
            <ColorPicker
              label="Primary"
              value={tokens.colors.primary}
              onChange={(c) => updateColors({ primary: c })}
            />
            <ColorPicker
              label="Secondary"
              value={tokens.colors.secondary}
              onChange={(c) => updateColors({ secondary: c })}
            />
            <ColorPicker
              label="Background"
              value={tokens.colors.background}
              onChange={(c) => updateColors({ background: c })}
            />
            <ColorPicker
              label="Foreground"
              value={tokens.colors.foreground}
              onChange={(c) => updateColors({ foreground: c })}
            />
            <ColorPicker
              label="Muted"
              value={tokens.colors.muted}
              onChange={(c) => updateColors({ muted: c })}
            />
            <ColorPicker
              label="Accent"
              value={tokens.colors.accent}
              onChange={(c) => updateColors({ accent: c })}
            />
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
