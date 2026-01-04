# Phase 5: Sidebar & Polish

## Status: PENDING

## Overview
Build sidebar panels (model selector, design tokens, templates, saved components), Supabase persistence, and final polish.

## Files to Create

### Sidebar Components

#### `components/sidebar/model-selector.tsx`
AI model selection:
```typescript
interface ModelSelectorProps {
  model: AIModel;
  onChange: (model: AIModel) => void;
}

const models = [
  { id: 'claude', name: 'Claude', icon: Sparkles },
  { id: 'gpt4', name: 'GPT-4', icon: Bot },
  { id: 'gemini', name: 'Gemini', icon: Gem },
];

// Radio group with model icons
```

#### `components/sidebar/design-panel.tsx`
Collapsible design token controls:
```typescript
// Collapsible sections:
// - Colors (primary, secondary, background, etc.)
// - Typography (font family, size)
// - Spacing (base, scale)
// - Borders (radius, width)
// - Shadows (enabled, intensity)
```

#### `components/sidebar/color-picker.tsx`
Color input with presets:
```typescript
interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (color: string) => void;
}

// Color input with preset swatches
// Hex input field
// Reset to default button
```

#### `components/sidebar/typography-panel.tsx`
Typography controls:
```typescript
// Font family select (Inter, System, etc.)
// Font size slider (12-24px)
// Font scale slider (1.0-1.5)
```

#### `components/sidebar/spacing-panel.tsx`
Spacing and radius controls:
```typescript
// Base spacing slider (2-8px)
// Border radius select (none, sm, md, lg, xl, full)
// Border width slider (0-4px)
```

#### `components/sidebar/prompt-templates.tsx`
Pre-built prompt library:
```typescript
// Categories: Hero, Cards, Navigation, Forms, Pricing, Features
// Click to insert into chat input
// Search/filter functionality
```

#### `components/sidebar/saved-components.tsx`
Supabase-synced component list:
```typescript
// List of saved components
// Click to load into preview
// Delete button
// Export to file (future)
```

### Supabase Integration

#### `lib/supabase/components.ts`
CRUD operations:
```typescript
export async function saveComponent(component: Omit<SavedComponent, 'id' | 'createdAt' | 'updatedAt'>) {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from('components')
    .insert(component)
    .select()
    .single();

  if (error) throw error;
  return data;
}

export async function getComponents() {
  const supabase = getSupabaseBrowserClient();
  const { data, error } = await supabase
    .from('components')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data;
}

export async function deleteComponent(id: string) {
  // ...
}

export async function updateComponent(id: string, updates: Partial<SavedComponent>) {
  // ...
}
```

### Supabase Schema
Create this table in Supabase dashboard:
```sql
create table components (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text not null,
  tags text[] default '{}',
  design_tokens jsonb,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- RLS policies (optional, for future auth)
alter table components enable row level security;

create policy "Allow all access for now" on components
  for all using (true);
```

## Implementation Order

1. Create ModelSelector component
2. Build design panel with color/typography/spacing controls
3. Create PromptTemplates component
4. Implement Supabase component CRUD
5. Build SavedComponents with sync
6. Add save/load functionality to preview
7. Final polish and bug fixes

## Key Patterns

### Design Token Updates
```typescript
const { tokens, updateTokens } = useDesignStore();

// Partial updates
updateTokens({
  colors: {
    ...tokens.colors,
    primary: newColor,
  },
});
```

### Save Component Flow
```typescript
const handleSave = async () => {
  const name = await promptForName();
  if (!name) return;

  try {
    await saveComponent({
      name,
      code: currentCode,
      tags: [],
      designTokens: tokens,
    });
    toast.success('Component saved!');
    refreshComponents();
  } catch (error) {
    toast.error('Failed to save component');
  }
};
```

### Load Component Flow
```typescript
const handleLoad = (component: SavedComponent) => {
  setCurrentCode(component.code);
  if (component.designTokens) {
    updateTokens(component.designTokens);
  }
};
```

## Polish Tasks

### Error Handling
- API error toasts
- Network offline detection
- Retry mechanisms

### Loading States
- Skeleton loaders
- Spinner overlays
- Disabled states during generation

### Accessibility
- Keyboard navigation
- Focus management
- Screen reader labels
- Reduced motion support

### Performance
- Code splitting
- Lazy load Monaco editor
- Debounce design token updates
- Memoize expensive renders

## Security Checklist
- [ ] All API inputs validated
- [ ] User content sanitized
- [ ] Rate limits enforced
- [ ] Security headers active
- [ ] No secrets in client code

## Final Testing
- [ ] Generate components with each AI model
- [ ] Riff iterations work correctly
- [ ] Preview renders accurately
- [ ] Copy to clipboard works
- [ ] Viewport switching smooth
- [ ] Theme toggle works
- [ ] Save/load from Supabase
- [ ] Design tokens apply correctly
- [ ] Mobile responsive
- [ ] Keyboard accessible
