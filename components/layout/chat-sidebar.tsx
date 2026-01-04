'use client';

import { useEffect, useRef, useState } from 'react';
import { Send, Loader2, RotateCcw, Sparkles, Code2, Palette, CheckCircle2 } from 'lucide-react';
import { ChatInputDark, SuggestionChipsDark } from '@/components/chat/chat-input-dark';
import { ModelSelect } from '@/components/toolbar/model-select';
import { SimpleTooltip } from '@/components/ui/tooltip';
import { useAppStore } from '@/lib/store/app-store';
import { cn } from '@/lib/utils/cn';

export function ChatSidebar() {
  const { messages, currentCode, isGenerating, clearChat, setCurrentCode, clearRiffHistory } = useAppStore();

  const hasContent = messages.length > 0 || currentCode;

  const handleReset = () => {
    clearChat();
    setCurrentCode('');
    clearRiffHistory();
  };

  return (
    <div className="flex h-full flex-col text-chat-sidebar-fg">
      {/* Header */}
      <div className="flex h-14 items-center justify-between border-b border-chat-sidebar-border px-4">
        <h2 className="font-semibold">Chat</h2>
        <div className="flex items-center gap-2">
          {hasContent && (
            <SimpleTooltip content="Reset conversation">
              <button
                onClick={handleReset}
                disabled={isGenerating}
                className={cn(
                  'p-1.5 rounded-md transition-colors',
                  'text-chat-sidebar-muted-fg hover:text-chat-sidebar-fg hover:bg-chat-sidebar-muted',
                  'disabled:opacity-50 disabled:cursor-not-allowed'
                )}
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </SimpleTooltip>
          )}
          {currentCode && (
            <div className="flex items-center gap-2 text-sm text-chat-sidebar-muted-fg">
              <div className="h-2 w-2 rounded-full bg-success" />
              Ready
            </div>
          )}
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 overflow-y-auto p-4">
        {messages.length === 0 ? (
          <EmptyStateDark />
        ) : (
          <ChatMessagesDark />
        )}
      </div>

      {/* Footer with model select + input */}
      <div className="border-t border-chat-sidebar-border p-4 space-y-3">
        <ModelSelect />
        <ChatInputDark />
      </div>
    </div>
  );
}

function EmptyStateDark() {
  const { setPendingPrompt } = useAppStore();

  const handleSuggestionSelect = (suggestion: string) => {
    setPendingPrompt(suggestion);
  };

  return (
    <div className="flex h-full flex-col items-center justify-center text-center">
      <div className="rounded-2xl bg-chat-sidebar-muted/30 p-8 max-w-sm">
        <div className="mb-4 rounded-full bg-chat-sidebar-muted p-4 mx-auto w-fit">
          <Send className="h-8 w-8 text-chat-sidebar-muted-fg" />
        </div>
        <h3 className="mb-2 text-lg font-semibold text-chat-sidebar-fg">Start building</h3>
        <p className="text-sm text-chat-sidebar-muted-fg mb-6">
          Describe the React component you want to create.
        </p>
        <SuggestionChipsDark onSelect={handleSuggestionSelect} />
      </div>
    </div>
  );
}

function ChatMessagesDark() {
  const { messages, isGenerating } = useAppStore();
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Auto-scroll on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  return (
    <div className="space-y-4">
      {messages.map((message, index) => (
        <MessageBubbleDark
          key={index}
          message={message}
          isLastMessage={index === messages.length - 1}
        />
      ))}

      <div ref={messagesEndRef} />
    </div>
  );
}

interface MessageBubbleDarkProps {
  message: {
    role: 'user' | 'assistant';
    content: string;
    image?: string;
  };
  isLastMessage?: boolean;
}

function MessageBubbleDark({ message, isLastMessage }: MessageBubbleDarkProps) {
  const isUser = message.role === 'user';
  const isGenerating = useAppStore((state) => state.isGenerating);

  // Extract code block if present
  const codeBlockRegex = /```(?:tsx?|jsx?)\s*\n([\s\S]*?)```/;
  const hasCode = codeBlockRegex.test(message.content);
  const textContent = message.content.replace(/```[\s\S]*?```/g, '').trim();

  // Check if this is a generating message (assistant, last message, currently generating)
  const isBuilding = !isUser && isLastMessage && isGenerating;

  // Detect building phase based on content
  const getBuildPhase = () => {
    const content = message.content.toLowerCase();
    const length = message.content.length;

    if (length < 50) return 0; // Analyzing
    if (content.includes('import') && length < 200) return 1; // Setting up imports
    if (content.includes('const') || content.includes('function')) return 2; // Writing logic
    if (content.includes('classname') || content.includes('tailwind')) return 3; // Styling
    if (length > 500) return 4; // Finalizing
    return 2; // Default to writing
  };

  return (
    <div
      className={cn(
        'flex',
        isUser ? 'justify-end' : 'justify-start',
        isUser ? 'animate-slide-in-right' : 'animate-slide-in-left'
      )}
    >
      <div
        className={cn(
          'max-w-[90%] rounded-lg px-4 py-3',
          isUser
            ? 'bg-primary text-primary-foreground'
            : 'bg-chat-sidebar-muted text-chat-sidebar-fg'
        )}
      >
        {isUser ? (
          <>
            <p className="text-sm whitespace-pre-wrap">{message.content}</p>
            {message.image && (
              <div className="mt-2">
                <img
                  src={message.image}
                  alt="Uploaded"
                  className="max-w-[200px] rounded border border-primary-foreground/20"
                />
              </div>
            )}
          </>
        ) : isBuilding ? (
          <BuildingIndicator phase={getBuildPhase()} />
        ) : (
          <div className="space-y-2">
            {textContent && (
              <p className="text-sm whitespace-pre-wrap leading-relaxed">{textContent}</p>
            )}
            {hasCode && (
              <div className="mt-2 rounded bg-chat-sidebar-input-bg border border-chat-sidebar-border p-2 flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                <p className="text-xs text-chat-sidebar-muted-fg">
                  Component ready - view in preview panel
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

const BUILD_STEPS = [
  { icon: Sparkles, label: 'Analyzing your request...' },
  { icon: Code2, label: 'Setting up component...' },
  { icon: Code2, label: 'Writing React code...' },
  { icon: Palette, label: 'Adding styles...' },
  { icon: CheckCircle2, label: 'Finalizing component...' },
];

function BuildingIndicator({ phase }: { phase: number }) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    const interval = setInterval(() => {
      setDots((d) => (d.length >= 3 ? '' : d + '.'));
    }, 400);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-3 py-1">
      {BUILD_STEPS.map((step, index) => {
        const isActive = index === phase;
        const isComplete = index < phase;
        const isPending = index > phase;
        const Icon = step.icon;

        return (
          <div
            key={index}
            className={cn(
              'flex items-center gap-2 transition-all duration-300',
              isActive && 'text-chat-sidebar-fg',
              isComplete && 'text-emerald-500',
              isPending && 'text-chat-sidebar-muted-fg/50'
            )}
          >
            {isActive ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isComplete ? (
              <CheckCircle2 className="h-4 w-4" />
            ) : (
              <Icon className="h-4 w-4" />
            )}
            <span className={cn('text-sm', isActive && 'font-medium')}>
              {step.label}
              {isActive && dots}
            </span>
          </div>
        );
      })}
    </div>
  );
}
