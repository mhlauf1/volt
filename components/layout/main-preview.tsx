'use client';

import { Eye } from 'lucide-react';
import { LivePreview } from '@/components/preview/live-preview';
import { CodeView } from '@/components/preview/code-view';
import { RiffToolbar } from '@/components/riff/riff-toolbar';
import { PreviewSkeleton } from '@/components/ui/skeleton';
import { useAppStore } from '@/lib/store/app-store';
import type { Viewport, PreviewMode } from '@/types';

interface MainPreviewProps {
  viewport: Viewport;
  previewMode: PreviewMode;
}

export function MainPreview({ viewport, previewMode }: MainPreviewProps) {
  const { currentCode, isGenerating } = useAppStore();

  return (
    <div className="relative flex h-full flex-col">
      {/* Riff Toolbar - only shows when there's code */}
      <RiffToolbar />

      {/* Content area - full viewport */}
      <div className="flex-1 min-h-0">
        {isGenerating && !currentCode ? (
          <div className="p-6">
            <PreviewSkeleton />
          </div>
        ) : currentCode ? (
          previewMode === 'preview' ? (
            <LivePreview code={currentCode} viewport={viewport} />
          ) : (
            <div className="h-full overflow-auto">
              <CodeView code={currentCode} />
            </div>
          )
        ) : (
          <EmptyPreview />
        )}
      </div>
    </div>
  );
}

function EmptyPreview() {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <div className="gradient-empty-state rounded-2xl p-8 max-w-md">
        <div className="mb-4 rounded-full bg-background/80 p-4 shadow-bubble mx-auto w-fit animate-fade-in-up">
          <Eye className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3
          className="mb-2 text-lg font-semibold animate-fade-in-up"
          style={{ animationDelay: '100ms' }}
        >
          No component yet
        </h3>
        <p
          className="max-w-sm text-sm text-muted-foreground animate-fade-in-up"
          style={{ animationDelay: '200ms' }}
        >
          Use the chat to describe a component, and it will appear here for preview.
        </p>
      </div>
    </div>
  );
}
