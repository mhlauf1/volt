'use client';

import { useState } from 'react';
import { Send, Menu } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ChatMessages } from '@/components/chat/chat-messages';
import { ChatInput, SuggestionChips } from '@/components/chat/chat-input';
import { useAppStore } from '@/lib/store/app-store';

export function ChatPanel() {
  const { messages, currentCode, toggleSidebar } = useAppStore();
  const [inputValue, setInputValue] = useState('');

  const handleSuggestionSelect = (suggestion: string) => {
    // This will be handled by the ChatInput component
    // Just trigger a re-render to show the suggestion in input
  };

  return (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex h-14 items-center justify-between border-b border-border px-4">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={toggleSidebar}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <h2 className="font-semibold">Chat</h2>
        </div>

        {currentCode && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <div className="h-2 w-2 rounded-full bg-success" />
            Component ready
          </div>
        )}
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <EmptyState onSuggestionSelect={handleSuggestionSelect} />
        ) : (
          <ChatMessages />
        )}
      </div>

      {/* Input area */}
      <ChatInput />
    </div>
  );
}

function EmptyState({ onSuggestionSelect }: { onSuggestionSelect: (s: string) => void }) {
  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <div className="gradient-empty-state rounded-2xl p-8 max-w-md">
        <div className="mb-4 rounded-full bg-background/80 p-4 shadow-bubble mx-auto w-fit animate-fade-in-up">
          <Send className="h-8 w-8 text-muted-foreground" />
        </div>
        <h3
          className="mb-2 text-lg font-semibold animate-fade-in-up"
          style={{ animationDelay: '100ms' }}
        >
          Start building
        </h3>
        <p
          className="max-w-sm text-sm text-muted-foreground mb-6 animate-fade-in-up"
          style={{ animationDelay: '200ms' }}
        >
          Describe the React component you want to create, and Volt will generate it for you.
        </p>
        <div className="animate-fade-in-up" style={{ animationDelay: '300ms' }}>
          <SuggestionChips onSelect={onSuggestionSelect} />
        </div>
      </div>
    </div>
  );
}
