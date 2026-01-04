'use client';

import Editor from '@monaco-editor/react';
import { useThemeStore } from '@/lib/store/theme-store';

interface CodeViewProps {
  code: string;
}

export function CodeView({ code }: CodeViewProps) {
  const resolvedTheme = useThemeStore((state) => state.resolvedTheme);
  const monacoTheme = resolvedTheme === 'dark' ? 'vs-dark' : 'vs';

  return (
    <div className="h-full min-h-[400px] rounded-lg border border-border bg-background overflow-hidden">
      <Editor
        height="100%"
        defaultLanguage="typescript"
        theme={monacoTheme}
        value={code}
        options={{
          readOnly: true,
          minimap: { enabled: false },
          fontSize: 14,
          fontFamily: 'var(--font-mono), ui-monospace, monospace',
          lineNumbers: 'on',
          scrollBeyondLastLine: false,
          wordWrap: 'on',
          automaticLayout: true,
          padding: { top: 16, bottom: 16 },
        }}
      />
    </div>
  );
}
