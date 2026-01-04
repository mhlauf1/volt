'use client';

import { useState, useMemo, useCallback } from 'react';
import { Search, Sparkles, Layout, CreditCard, Navigation, FileText, DollarSign, Grid, MoreHorizontal } from 'lucide-react';
import { promptTemplates, getTemplatesByCategory, searchTemplates } from '@/lib/ai/templates';
import { cn } from '@/lib/utils/cn';
import type { PromptTemplate } from '@/types';

type Category = PromptTemplate['category'] | 'all';

const CATEGORY_CONFIG: Array<{ value: Category; label: string; icon: React.ElementType }> = [
  { value: 'all', label: 'All', icon: Grid },
  { value: 'hero', label: 'Hero', icon: Sparkles },
  { value: 'cards', label: 'Cards', icon: CreditCard },
  { value: 'navigation', label: 'Nav', icon: Navigation },
  { value: 'forms', label: 'Forms', icon: FileText },
  { value: 'pricing', label: 'Pricing', icon: DollarSign },
  { value: 'features', label: 'Features', icon: Layout },
  { value: 'other', label: 'Other', icon: MoreHorizontal },
];

interface PromptTemplatesProps {
  onSelect: (prompt: string) => void;
  className?: string;
}

export function PromptTemplates({ onSelect, className }: PromptTemplatesProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<Category>('all');

  const filteredTemplates = useMemo(() => {
    let templates: PromptTemplate[];

    if (searchQuery.trim()) {
      templates = searchTemplates(searchQuery);
    } else if (selectedCategory === 'all') {
      templates = promptTemplates;
    } else {
      templates = getTemplatesByCategory(selectedCategory);
    }

    return templates;
  }, [searchQuery, selectedCategory]);

  const handleTemplateClick = useCallback((template: PromptTemplate) => {
    onSelect(template.prompt);
  }, [onSelect]);

  return (
    <div className={cn('flex flex-col gap-3', className)}>
      {/* Search Input */}
      <div className="relative">
        <Search className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search templates..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className={cn(
            'w-full rounded-md border border-input bg-background py-2 pl-9 pr-3 text-sm',
            'placeholder:text-muted-foreground',
            'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2'
          )}
        />
      </div>

      {/* Category Pills */}
      <div className="flex flex-wrap gap-1">
        {CATEGORY_CONFIG.map((cat) => {
          const Icon = cat.icon;
          return (
            <button
              key={cat.value}
              type="button"
              onClick={() => {
                setSelectedCategory(cat.value);
                setSearchQuery('');
              }}
              className={cn(
                'inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2',
                selectedCategory === cat.value
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted hover:bg-muted/80 text-muted-foreground'
              )}
            >
              <Icon className="h-3 w-3" />
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Templates List */}
      <div className="max-h-[300px] overflow-y-auto space-y-1.5">
        {filteredTemplates.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted-foreground">
            No templates found
          </div>
        ) : (
          filteredTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onClick={() => handleTemplateClick(template)}
            />
          ))
        )}
      </div>
    </div>
  );
}

interface TemplateCardProps {
  template: PromptTemplate;
  onClick: () => void;
}

function TemplateCard({ template, onClick }: TemplateCardProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'w-full rounded-lg border border-border p-3 text-left transition-all duration-150',
        'hover:border-primary hover:bg-muted/50',
        'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2'
      )}
    >
      <div className="flex items-start gap-2">
        <span className="mt-0.5 text-base">
          {getCategoryEmoji(template.category)}
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-medium truncate">{template.name}</div>
          <div className="text-xs text-muted-foreground line-clamp-2">
            {template.description}
          </div>
        </div>
      </div>
    </button>
  );
}

function getCategoryEmoji(category: PromptTemplate['category']): string {
  switch (category) {
    case 'hero':
      return '🚀';
    case 'cards':
      return '🃏';
    case 'navigation':
      return '🧭';
    case 'forms':
      return '📝';
    case 'pricing':
      return '💰';
    case 'features':
      return '✨';
    case 'other':
      return '📦';
    default:
      return '📄';
  }
}
