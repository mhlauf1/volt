'use client';

import { useState } from 'react';
import { Copy, Check, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SimpleTooltip } from '@/components/ui/tooltip';
import { useAppStore } from '@/lib/store/app-store';
import { cn } from '@/lib/utils/cn';

interface CodeBlockProps {
  code: string;
  language?: string;
  showLineNumbers?: boolean;
}

export function CodeBlock({ code, language = 'tsx', showLineNumbers = false }: CodeBlockProps) {
  const [copied, setCopied] = useState(false);
  const { setCurrentCode, addRiff } = useAppStore();

  const handleCopy = async () => {
    await navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleApply = () => {
    // Add to riff history if there's existing code
    const currentCode = useAppStore.getState().currentCode;
    if (currentCode) {
      addRiff(code);
    } else {
      setCurrentCode(code);
    }
  };

  const lines = code.split('\n');

  return (
    <div className="group relative mt-2 rounded-lg border border-border bg-muted overflow-hidden shadow-code animate-fade-in-up">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-border bg-background/50 px-3 py-1.5">
        <span className="text-xs font-medium text-muted-foreground">{language}</span>
        <div className="flex items-center gap-1 opacity-0 transition-all duration-200 group-hover:opacity-100">
          <SimpleTooltip content="Apply to preview">
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={handleApply}
            >
              <Play className="h-3 w-3" />
            </Button>
          </SimpleTooltip>
          <SimpleTooltip content={copied ? 'Copied!' : 'Copy code'}>
            <Button
              variant="ghost"
              size="icon"
              className="h-6 w-6"
              onClick={handleCopy}
            >
              {copied ? (
                <Check className="h-3 w-3 text-success" />
              ) : (
                <Copy className="h-3 w-3" />
              )}
            </Button>
          </SimpleTooltip>
        </div>
      </div>

      {/* Code content */}
      <pre className="overflow-x-auto p-3 text-sm">
        <code className="font-mono">
          {showLineNumbers ? (
            lines.map((line, i) => (
              <div key={i} className="flex">
                <span className="mr-4 select-none text-right text-muted-foreground w-8">
                  {i + 1}
                </span>
                <span>{line}</span>
              </div>
            ))
          ) : (
            code
          )}
        </code>
      </pre>
    </div>
  );
}

/**
 * Extract code blocks from markdown content
 */
export function extractCodeBlocks(content: string): { code: string; language: string }[] {
  const codeBlockRegex = /```(\w+)?\s*\n([\s\S]*?)```/g;
  const blocks: { code: string; language: string }[] = [];

  let match;
  while ((match = codeBlockRegex.exec(content)) !== null) {
    blocks.push({
      language: match[1] || 'text',
      code: match[2].trim(),
    });
  }

  return blocks;
}

/**
 * Extract the first TSX/JSX code block (the component code)
 */
export function extractComponentCode(content: string): string | null {
  const codeBlockRegex = /```(?:tsx?|jsx?)\s*\n([\s\S]*?)```/;
  const match = content.match(codeBlockRegex);
  return match ? match[1].trim() : null;
}
