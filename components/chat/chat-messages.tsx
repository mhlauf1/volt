'use client';

import { useEffect, useRef } from 'react';
import { Loader2 } from 'lucide-react';
import { MessageBubble } from './message-bubble';
import { useAppStore } from '@/lib/store/app-store';

export function ChatMessages() {
  const { messages, isGenerating } = useAppStore();
  const bottomRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isGenerating]);

  if (messages.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 pb-4">
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} />
      ))}

      {isGenerating && (
        <div className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span className="text-sm">Generating component...</span>
        </div>
      )}

      <div ref={bottomRef} />
    </div>
  );
}
