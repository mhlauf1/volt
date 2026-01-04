'use client';

import {
  SandpackProvider,
  SandpackPreview,
  SandpackLayout,
} from '@codesandbox/sandpack-react';
import type { Viewport } from '@/types';
import { viewportWidths } from '@/types';
import { cn } from '@/lib/utils/cn';

interface LivePreviewProps {
  code: string;
  viewport: Viewport;
}

function wrapWithApp(componentCode: string): string {
  return `import Component from './Component';

export default function App() {
  return (
    <div className="min-h-screen">
      <Component />
    </div>
  );
}`;
}

export function LivePreview({ code, viewport }: LivePreviewProps) {
  const files = {
    '/App.tsx': wrapWithApp(code),
    '/Component.tsx': code,
  };

  const isDesktop = viewport === 'desktop';

  return (
    <div className={cn('h-full w-full', !isDesktop && 'flex justify-center items-start p-4 overflow-auto')}>
      <div
        className={cn(
          'transition-all duration-300 overflow-hidden',
          isDesktop ? 'h-full w-full' : 'rounded-lg border border-border shadow-lg',
        )}
        style={!isDesktop ? {
          width: viewportWidths[viewport],
          height: '100%',
          maxHeight: 'calc(100vh - 200px)',
        } : undefined}
      >
        <SandpackProvider
          template="react-ts"
          files={files}
          options={{
            externalResources: ['https://cdn.tailwindcss.com'],
          }}
          customSetup={{
            dependencies: {
              'lucide-react': 'latest',
            },
          }}
          style={{ height: '100%' }}
        >
          <SandpackLayout style={{ height: '100%', border: 'none', borderRadius: 0 }}>
            <SandpackPreview
              showNavigator={false}
              showRefreshButton={false}
              showOpenInCodeSandbox={false}
              style={{ height: '100%' }}
            />
          </SandpackLayout>
        </SandpackProvider>
      </div>
    </div>
  );
}
