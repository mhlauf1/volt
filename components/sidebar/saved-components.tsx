'use client';

import { useState, useEffect, useCallback } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { Plus, Package, MoreVertical, Upload, Pencil, Trash2, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SimpleTooltip } from '@/components/ui/tooltip';
import {
  getComponents,
  createComponent,
  updateComponent,
  deleteComponent,
} from '@/lib/supabase/components';
import { useAppStore } from '@/lib/store/app-store';
import { useDesignStore } from '@/lib/store/design-store';
import { cn } from '@/lib/utils/cn';
import type { SavedComponent } from '@/types';

interface SavedComponentsProps {
  onLoad: (component: SavedComponent) => void;
  className?: string;
}

export function SavedComponents({ onLoad, className }: SavedComponentsProps) {
  const [components, setComponents] = useState<SavedComponent[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [saveDialogOpen, setSaveDialogOpen] = useState(false);
  const [editingComponent, setEditingComponent] = useState<SavedComponent | null>(null);

  const currentCode = useAppStore((state) => state.currentCode);
  const tokens = useDesignStore((state) => state.tokens);

  // Fetch components on mount
  useEffect(() => {
    async function fetchComponents() {
      try {
        setIsLoading(true);
        setError(null);
        const data = await getComponents();
        setComponents(data);
      } catch (err) {
        console.error('Failed to fetch components:', err);
        setError('Failed to load saved components');
      } finally {
        setIsLoading(false);
      }
    }

    fetchComponents();
  }, []);

  const handleSave = useCallback(
    async (name: string, tags: string[]) => {
      if (!currentCode) return;

      try {
        const newComponent = await createComponent({
          name,
          code: currentCode,
          tags,
          designTokens: tokens,
        });
        setComponents((prev) => [newComponent, ...prev]);
        setSaveDialogOpen(false);
      } catch (err) {
        console.error('Failed to save component:', err);
        throw err;
      }
    },
    [currentCode, tokens]
  );

  const handleRename = useCallback(async (id: string, name: string) => {
    try {
      const updated = await updateComponent(id, { name });
      setComponents((prev) =>
        prev.map((c) => (c.id === id ? updated : c))
      );
      setEditingComponent(null);
    } catch (err) {
      console.error('Failed to rename component:', err);
      throw err;
    }
  }, []);

  const handleDelete = useCallback(async (id: string) => {
    try {
      await deleteComponent(id);
      setComponents((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      console.error('Failed to delete component:', err);
    }
  }, []);

  const canSave = !!currentCode;

  return (
    <div className={cn('flex flex-col', className)}>
      {/* Header with Save Button */}
      <div className="mb-3 flex items-center justify-between">
        <span className="text-xs font-medium text-muted-foreground">
          {components.length} saved
        </span>
        <SimpleTooltip content={canSave ? 'Save current component' : 'Generate a component first'}>
          <Button
            variant="outline"
            size="sm"
            disabled={!canSave}
            onClick={() => setSaveDialogOpen(true)}
            className="h-7 px-2"
          >
            <Plus className="mr-1 h-3.5 w-3.5" />
            Save
          </Button>
        </SimpleTooltip>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="h-16 animate-pulse rounded-lg bg-muted"
            />
          ))}
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="rounded-lg border border-destructive/50 bg-destructive/10 p-3 text-center text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && !error && components.length === 0 && (
        <div className="flex flex-col items-center justify-center py-8 text-center">
          <Package className="mb-2 h-8 w-8 text-muted-foreground/50" />
          <p className="text-sm font-medium text-muted-foreground">
            No saved components
          </p>
          <p className="mt-1 text-xs text-muted-foreground/70">
            Save your first component to access it here
          </p>
        </div>
      )}

      {/* Components List */}
      {!isLoading && !error && components.length > 0 && (
        <div className="max-h-[250px] space-y-1.5 overflow-y-auto">
          {components.map((component) => (
            <ComponentCard
              key={component.id}
              component={component}
              onLoad={() => onLoad(component)}
              onRename={() => setEditingComponent(component)}
              onDelete={() => handleDelete(component.id)}
            />
          ))}
        </div>
      )}

      {/* Save Dialog */}
      <SaveDialog
        open={saveDialogOpen}
        onOpenChange={setSaveDialogOpen}
        onSave={handleSave}
      />

      {/* Rename Dialog */}
      {editingComponent && (
        <RenameDialog
          open={!!editingComponent}
          onOpenChange={(open) => !open && setEditingComponent(null)}
          component={editingComponent}
          onRename={handleRename}
        />
      )}
    </div>
  );
}

interface ComponentCardProps {
  component: SavedComponent;
  onLoad: () => void;
  onRename: () => void;
  onDelete: () => void;
}

function ComponentCard({ component, onLoad, onRename, onDelete }: ComponentCardProps) {
  const timeAgo = formatTimeAgo(new Date(component.createdAt));

  return (
    <div
      className={cn(
        'group rounded-lg border border-border p-3 transition-colors',
        'hover:border-primary/50 hover:bg-muted/30'
      )}
    >
      <div className="flex items-start justify-between gap-2">
        <button
          type="button"
          onClick={onLoad}
          className="flex-1 text-left focus:outline-none"
        >
          <div className="text-sm font-medium truncate">{component.name}</div>
          <div className="text-xs text-muted-foreground">{timeAgo}</div>
        </button>

        <DropdownMenu.Root>
          <DropdownMenu.Trigger asChild>
            <button
              type="button"
              className={cn(
                'rounded p-1 opacity-0 transition-opacity',
                'hover:bg-muted group-hover:opacity-100',
                'focus:outline-none focus:ring-2 focus:ring-ring'
              )}
            >
              <MoreVertical className="h-4 w-4 text-muted-foreground" />
            </button>
          </DropdownMenu.Trigger>

          <DropdownMenu.Portal>
            <DropdownMenu.Content
              className={cn(
                'min-w-[120px] rounded-md border border-border bg-background p-1 shadow-lg',
                'animate-in fade-in-0 zoom-in-95'
              )}
              align="end"
              sideOffset={4}
            >
              <DropdownMenu.Item
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm outline-none',
                  'hover:bg-muted focus:bg-muted'
                )}
                onSelect={onLoad}
              >
                <Upload className="h-3.5 w-3.5" />
                Load
              </DropdownMenu.Item>
              <DropdownMenu.Item
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm outline-none',
                  'hover:bg-muted focus:bg-muted'
                )}
                onSelect={onRename}
              >
                <Pencil className="h-3.5 w-3.5" />
                Rename
              </DropdownMenu.Item>
              <DropdownMenu.Separator className="my-1 h-px bg-border" />
              <DropdownMenu.Item
                className={cn(
                  'flex cursor-pointer items-center gap-2 rounded px-2 py-1.5 text-sm outline-none',
                  'text-destructive hover:bg-destructive/10 focus:bg-destructive/10'
                )}
                onSelect={onDelete}
              >
                <Trash2 className="h-3.5 w-3.5" />
                Delete
              </DropdownMenu.Item>
            </DropdownMenu.Content>
          </DropdownMenu.Portal>
        </DropdownMenu.Root>
      </div>

      {/* Tags */}
      {component.tags.length > 0 && (
        <div className="mt-2 flex flex-wrap gap-1">
          {component.tags.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground"
            >
              {tag}
            </span>
          ))}
          {component.tags.length > 3 && (
            <span className="text-[10px] text-muted-foreground">
              +{component.tags.length - 3}
            </span>
          )}
        </div>
      )}
    </div>
  );
}

interface SaveDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (name: string, tags: string[]) => Promise<void>;
}

function SaveDialog({ open, onOpenChange, onSave }: SaveDialogProps) {
  const [name, setName] = useState('');
  const [tagsInput, setTagsInput] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    const tags = tagsInput
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    try {
      setIsSaving(true);
      setError(null);
      await onSave(name.trim(), tags);
      setName('');
      setTagsInput('');
    } catch {
      setError('Failed to save component');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 animate-in fade-in-0" />
        <Dialog.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-full max-w-md -translate-x-1/2 -translate-y-1/2',
            'rounded-lg border border-border bg-background p-6 shadow-xl',
            'animate-in fade-in-0 zoom-in-95'
          )}
        >
          <Dialog.Title className="text-lg font-semibold">
            Save Component
          </Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">
            Save the current component for later use
          </Dialog.Description>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Hero Section"
                maxLength={100}
                className={cn(
                  'w-full rounded-md border border-input px-3 py-2 text-sm',
                  'focus:outline-none focus:ring-2 focus:ring-ring',
                  error && !name.trim() && 'border-destructive'
                )}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">
                Tags <span className="text-muted-foreground">(comma-separated)</span>
              </label>
              <input
                type="text"
                value={tagsInput}
                onChange={(e) => setTagsInput(e.target.value)}
                placeholder="hero, CTA, landing"
                className={cn(
                  'w-full rounded-md border border-input px-3 py-2 text-sm',
                  'focus:outline-none focus:ring-2 focus:ring-ring'
                )}
              />
            </div>

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <div className="flex justify-end gap-2 pt-2">
              <Dialog.Close asChild>
                <Button type="button" variant="outline" disabled={isSaving}>
                  Cancel
                </Button>
              </Dialog.Close>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Component'
                )}
              </Button>
            </div>
          </form>

          <Dialog.Close asChild>
            <button
              type="button"
              className={cn(
                'absolute right-4 top-4 rounded-sm opacity-70 transition-opacity',
                'hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring'
              )}
            >
              <X className="h-4 w-4" />
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

interface RenameDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  component: SavedComponent;
  onRename: (id: string, name: string) => Promise<void>;
}

function RenameDialog({ open, onOpenChange, component, onRename }: RenameDialogProps) {
  const [name, setName] = useState(component.name);
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setError('Name is required');
      return;
    }

    try {
      setIsSaving(true);
      setError(null);
      await onRename(component.id, name.trim());
    } catch {
      setError('Failed to rename component');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/50 animate-in fade-in-0" />
        <Dialog.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2',
            'rounded-lg border border-border bg-background p-6 shadow-xl',
            'animate-in fade-in-0 zoom-in-95'
          )}
        >
          <Dialog.Title className="text-lg font-semibold">
            Rename Component
          </Dialog.Title>

          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Component name"
              maxLength={100}
              className={cn(
                'w-full rounded-md border border-input px-3 py-2 text-sm',
                'focus:outline-none focus:ring-2 focus:ring-ring',
                error && 'border-destructive'
              )}
            />

            {error && (
              <p className="text-sm text-destructive">{error}</p>
            )}

            <div className="flex justify-end gap-2">
              <Dialog.Close asChild>
                <Button type="button" variant="outline" disabled={isSaving}>
                  Cancel
                </Button>
              </Dialog.Close>
              <Button type="submit" disabled={isSaving}>
                {isSaving ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  'Rename'
                )}
              </Button>
            </div>
          </form>

          <Dialog.Close asChild>
            <button
              type="button"
              className={cn(
                'absolute right-4 top-4 rounded-sm opacity-70 transition-opacity',
                'hover:opacity-100 focus:outline-none focus:ring-2 focus:ring-ring'
              )}
            >
              <X className="h-4 w-4" />
            </button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

function formatTimeAgo(date: Date): string {
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMins / 60);
  const diffDays = Math.floor(diffHours / 24);

  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} min${diffMins > 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;

  return date.toLocaleDateString();
}
