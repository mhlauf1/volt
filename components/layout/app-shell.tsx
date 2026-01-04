"use client";

import { useEffect, useState } from "react";
import { TopToolbar } from "./top-toolbar";
import { ChatSidebar } from "./chat-sidebar";
import { MainPreview } from "./main-preview";
import { useAppStore } from "@/lib/store/app-store";
import { useThemeStore } from "@/lib/store/theme-store";
import { TooltipProvider } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils/cn";
import type { Viewport, PreviewMode } from "@/types";

export function AppShell() {
  const { isSidebarOpen } = useAppStore();
  const { initTheme } = useThemeStore();
  const [viewport, setViewport] = useState<Viewport>("desktop");
  const [previewMode, setPreviewMode] = useState<PreviewMode>("preview");

  // Initialize theme on mount
  useEffect(() => {
    initTheme();
  }, [initTheme]);

  return (
    <TooltipProvider>
      <div className="flex h-screen w-full flex-col overflow-hidden bg-background">
        {/* Top Toolbar */}
        <TopToolbar
          viewport={viewport}
          onViewportChange={setViewport}
          previewMode={previewMode}
          onPreviewModeChange={setPreviewMode}
        />

        {/* Main content area */}
        <div className="flex flex-1 min-h-0">
          {/* Chat Sidebar (dark slate) */}
          <aside
            className={cn(
              "h-full w-[380px] flex-shrink-0 bg-chat-sidebar-bg",
              "transition-all duration-300 ease-in-out",
              "max-lg:absolute max-lg:left-0 max-lg:top-[52px] max-lg:z-40 max-lg:h-[calc(100%-52px)]",
              !isSidebarOpen && "max-lg:-translate-x-full"
            )}
          >
            <ChatSidebar />
          </aside>

          {/* Mobile overlay */}
          {isSidebarOpen && (
            <div
              className="fixed inset-0 top-[52px] z-30 bg-black/50 lg:hidden"
              onClick={() => useAppStore.getState().setSidebarOpen(false)}
            />
          )}

          {/* Main Preview Area */}
          <main className="flex-1 min-w-0 bg-muted/80">
            <MainPreview viewport={viewport} previewMode={previewMode} />
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
