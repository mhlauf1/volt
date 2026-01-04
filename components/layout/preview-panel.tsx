'use client';

import { useState, useEffect } from 'react';
import { Monitor, Tablet, Smartphone, Copy, Check, Code, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SimpleTooltip } from '@/components/ui/tooltip';
import { LivePreview } from '@/components/preview/live-preview';
import { CodeView } from '@/components/preview/code-view';
import { RiffPanel } from '@/components/riff/riff-panel';
import { PreviewSkeleton } from '@/components/ui/skeleton';
import { useAppStore } from '@/lib/store/app-store';
import type { Viewport, PreviewMode } from '@/types';

export function PreviewPanel() {
  const { currentCode, isGenerating } = useAppStore();
  const [viewport, setViewport] = useState<Viewport>('desktop');
  const [previewMode, setPreviewMode] = useState<PreviewMode>('preview');
  const [copied, setCopied] = useState(false);
  const [isRiffOpen, setRiffOpen] = useState(false);

  // Auto-open riff panel when code is generated
  useEffect(() => {
    if (currentCode && !isRiffOpen) {
      setRiffOpen(true);
    }
  }, [currentCode, isRiffOpen]);

  const handleCopy = async () => {
    if (!currentCode) return;
    await navigator.clipboard.writeText(currentCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative flex h-full flex-col">
      {/* Toolbar */}
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-1">
          {/* Mode switcher */}
          <div className="flex rounded-lg border border-border p-1">
            <Button
              variant={previewMode === 'preview' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 gap-1.5"
              onClick={() => setPreviewMode('preview')}
            >
              <Eye className="h-3.5 w-3.5" />
              Preview
            </Button>
            <Button
              variant={previewMode === 'code' ? 'default' : 'ghost'}
              size="sm"
              className="h-7 gap-1.5"
              onClick={() => setPreviewMode('code')}
            >
              <Code className="h-3.5 w-3.5" />
              Code
            </Button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Viewport switcher */}
          <div className="flex items-center gap-1 rounded-lg border border-border p-1">
            <SimpleTooltip content="Desktop">
              <Button
                variant={viewport === 'desktop' ? 'default' : 'ghost'}
                size="icon"
                className="h-7 w-7"
                onClick={() => setViewport('desktop')}
              >
                <Monitor className="h-3.5 w-3.5" />
              </Button>
            </SimpleTooltip>
            <SimpleTooltip content="Tablet">
              <Button
                variant={viewport === 'tablet' ? 'default' : 'ghost'}
                size="icon"
                className="h-7 w-7"
                onClick={() => setViewport('tablet')}
              >
                <Tablet className="h-3.5 w-3.5" />
              </Button>
            </SimpleTooltip>
            <SimpleTooltip content="Mobile">
              <Button
                variant={viewport === 'mobile' ? 'default' : 'ghost'}
                size="icon"
                className="h-7 w-7"
                onClick={() => setViewport('mobile')}
              >
                <Smartphone className="h-3.5 w-3.5" />
              </Button>
            </SimpleTooltip>
          </div>

          {/* Copy button */}
          <SimpleTooltip content={copied ? 'Copied!' : 'Copy code'}>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8"
              onClick={handleCopy}
              disabled={!currentCode}
            >
              {copied ? (
                <Check className="h-4 w-4 text-success" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </SimpleTooltip>
        </div>
      </div>

      {/* Content area - with padding for riff panel */}
      <div className="flex-1 overflow-auto bg-muted p-4 pb-[200px]">
        {isGenerating && !currentCode ? (
          <PreviewSkeleton />
        ) : currentCode ? (
          previewMode === 'preview' ? (
            <LivePreview code={currentCode} viewport={viewport} />
          ) : (
            <CodeView code={currentCode} />
          )
        ) : (
          <EmptyPreview />
        )}
      </div>

      {/* Riff Panel (collapsible drawer) */}
      <RiffPanel isOpen={isRiffOpen} onToggle={() => setRiffOpen(!isRiffOpen)} />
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
          Use the chat to generate a component, and it will appear here for preview.
        </p>
      </div>
    </div>
  );
}
