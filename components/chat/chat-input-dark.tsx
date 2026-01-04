'use client';

import { useState, useRef, useCallback, useEffect } from 'react';
import { Send, Loader2, ImagePlus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SimpleTooltip } from '@/components/ui/tooltip';
import { useAppStore } from '@/lib/store/app-store';
import { useDesignStore } from '@/lib/store/design-store';
import { extractComponentCode } from './code-block';
import { cn } from '@/lib/utils/cn';

const MAX_SIZE_MB = 7;
const MAX_IMAGE_SIZE_BYTES = 4.5 * 1024 * 1024; // 4.5MB to stay under API limits
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];

// Compress image using canvas
async function compressImage(dataUrl: string, maxBytes: number): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const canvas = document.createElement('canvas');
      let { width, height } = img;

      // Start with original size and reduce if needed
      let quality = 0.9;
      let scale = 1;

      const tryCompress = () => {
        canvas.width = width * scale;
        canvas.height = height * scale;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Failed to get canvas context'));
          return;
        }

        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', quality);

        // Check size (base64 is ~33% larger than binary)
        const sizeEstimate = compressed.length * 0.75;

        if (sizeEstimate <= maxBytes || (quality <= 0.3 && scale <= 0.3)) {
          console.log(`[Volt] Image compressed: ${(sizeEstimate / 1024 / 1024).toFixed(2)}MB (quality: ${quality}, scale: ${scale})`);
          resolve(compressed);
        } else {
          // Reduce quality first, then scale
          if (quality > 0.3) {
            quality -= 0.1;
          } else {
            scale -= 0.1;
            quality = 0.7;
          }
          tryCompress();
        }
      };

      tryCompress();
    };
    img.onerror = () => reject(new Error('Failed to load image'));
    img.src = dataUrl;
  });
}

export function ChatInputDark() {
  const [input, setInput] = useState('');
  const [image, setImage] = useState<string | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    messages,
    addMessage,
    updateLastMessage,
    setCurrentCode,
    selectedModel,
    isGenerating,
    setIsGenerating,
    pendingPrompt,
    clearPendingPrompt,
  } = useAppStore();

  const { tokens } = useDesignStore();

  useEffect(() => {
    if (pendingPrompt) {
      setInput(pendingPrompt);
      clearPendingPrompt();
      textareaRef.current?.focus();
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
        textareaRef.current.style.height = `${Math.min(textareaRef.current.scrollHeight, 150)}px`;
      }
    }
  }, [pendingPrompt, clearPendingPrompt]);

  const handleInputChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setInput(e.target.value);
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = `${Math.min(textarea.scrollHeight, 150)}px`;
  };

  const handleSubmit = useCallback(
    async (e?: React.FormEvent) => {
      e?.preventDefault();
      if (!input.trim() || isGenerating) return;

      const userMessage = input.trim();
      const currentImage = image; // Capture before clearing

      // Check if using a model that doesn't support vision
      const noVisionModels = ['gpt-o1', 'gpt-o1-mini'];
      if (currentImage && noVisionModels.includes(selectedModel)) {
        alert(`${selectedModel} doesn't support image analysis. Please use GPT-4o, Claude, or Gemini.`);
        return;
      }

      setInput('');
      setImage(null);
      if (textareaRef.current) textareaRef.current.style.height = 'auto';
      if (fileInputRef.current) fileInputRef.current.value = '';

      addMessage({ role: 'user', content: userMessage, image: currentImage || undefined });
      addMessage({ role: 'assistant', content: 'Generating...' });
      setIsGenerating(true);

      try {
        const apiMessages = [
          ...messages.map((m) => ({ role: m.role, content: m.content })),
          { role: 'user' as const, content: userMessage },
        ];

        console.log('[Volt] Sending request with image:', !!currentImage);

        const response = await fetch('/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            messages: apiMessages,
            model: selectedModel,
            designTokens: tokens,
            image: currentImage || undefined,
          }),
        });

        console.log('[Volt] Response status:', response.status);

        if (!response.ok) {
          let errorMessage = 'Failed to generate';
          try {
            const error = await response.json();
            console.error('[Volt] API error:', error);
            errorMessage = error.message || JSON.stringify(error);
          } catch {
            errorMessage = `Server error: ${response.status}`;
          }
          throw new Error(errorMessage);
        }

        const reader = response.body?.getReader();
        const decoder = new TextDecoder();
        let fullContent = '';

        if (reader) {
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            fullContent += decoder.decode(value, { stream: true });
            updateLastMessage(fullContent);
          }
        }

        if (!fullContent) {
          throw new Error('Empty response from AI');
        }

        const code = extractComponentCode(fullContent);
        if (code) {
          setCurrentCode(code);
          updateLastMessage(fullContent, code);
        }
      } catch (error) {
        console.error('[Volt] Generation error:', error);
        updateLastMessage(
          `Error: ${error instanceof Error ? error.message : 'Failed to generate. Check browser console for details.'}`
        );
      } finally {
        setIsGenerating(false);
      }
    },
    [
      input,
      image,
      messages,
      selectedModel,
      tokens,
      isGenerating,
      addMessage,
      updateLastMessage,
      setCurrentCode,
      setIsGenerating,
    ]
  );

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && (e.metaKey || e.ctrlKey)) {
      handleSubmit();
    }
  };

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!ACCEPTED_TYPES.includes(file.type)) {
      alert('Please upload a PNG, JPEG, GIF, or WebP image');
      return;
    }

    if (file.size > MAX_SIZE_MB * 1024 * 1024) {
      alert(`Image must be smaller than ${MAX_SIZE_MB}MB`);
      return;
    }

    const reader = new FileReader();
    reader.onload = async (ev) => {
      let base64 = ev.target?.result as string;

      // Check if image needs compression (base64 is ~33% larger than binary)
      const estimatedSize = base64.length * 0.75;
      if (estimatedSize > MAX_IMAGE_SIZE_BYTES) {
        console.log(`[Volt] Image too large (${(estimatedSize / 1024 / 1024).toFixed(2)}MB), compressing...`);
        try {
          base64 = await compressImage(base64, MAX_IMAGE_SIZE_BYTES);
        } catch (err) {
          console.error('[Volt] Compression failed:', err);
          alert('Failed to compress image. Please try a smaller image.');
          return;
        }
      }

      setImage(base64);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImage(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-2">
      {/* Hidden file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        onChange={handleFileSelect}
        className="hidden"
        disabled={isGenerating}
      />

      {/* Image preview */}
      {image && (
        <div className="flex items-center gap-2 p-2 rounded-lg bg-chat-sidebar-muted border border-chat-sidebar-border">
          <img
            src={image}
            alt="Upload preview"
            className="h-12 w-12 rounded object-cover"
          />
          <span className="text-xs text-chat-sidebar-muted-fg flex-1">Image attached</span>
          <button
            type="button"
            onClick={handleRemoveImage}
            className="p-1 rounded hover:bg-chat-sidebar-muted text-chat-sidebar-muted-fg hover:text-chat-sidebar-fg"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="relative">
        <textarea
          ref={textareaRef}
          value={input}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          placeholder="Describe your component..."
          disabled={isGenerating}
          className={cn(
            'min-h-[60px] w-full resize-none rounded-lg p-3 pr-20',
            'bg-chat-sidebar-input-bg border border-chat-sidebar-input-border',
            'text-sm text-chat-sidebar-fg placeholder:text-chat-sidebar-muted-fg',
            'focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary',
            'disabled:cursor-not-allowed disabled:opacity-50'
          )}
        />

        <div className="absolute bottom-2 right-2 flex items-center gap-1">
          <SimpleTooltip content="Attach image">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-chat-sidebar-muted-fg hover:text-chat-sidebar-fg hover:bg-chat-sidebar-muted"
              disabled={isGenerating}
              onClick={() => fileInputRef.current?.click()}
            >
              <ImagePlus className="h-4 w-4" />
            </Button>
          </SimpleTooltip>

          <SimpleTooltip content="Send (Cmd+Enter)">
            <Button
              type="submit"
              size="icon"
              disabled={!input.trim() || isGenerating}
              className="h-8 w-8"
            >
              {isGenerating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </Button>
          </SimpleTooltip>
        </div>
      </div>

      <p className="text-xs text-chat-sidebar-muted-fg">Press Cmd+Enter to send</p>
    </form>
  );
}

export function SuggestionChipsDark({ onSelect }: { onSelect: (s: string) => void }) {
  const suggestions = [
    'Hero section with CTA',
    'Pricing cards',
    'Navigation menu',
    'Contact form',
  ];

  return (
    <div className="flex flex-wrap justify-center gap-2">
      {suggestions.map((suggestion) => (
        <button
          key={suggestion}
          type="button"
          onClick={() => onSelect(suggestion)}
          className={cn(
            'rounded-full px-3 py-1.5 text-xs',
            'bg-chat-sidebar-muted border border-chat-sidebar-border',
            'text-chat-sidebar-muted-fg hover:text-chat-sidebar-fg',
            'hover:bg-chat-sidebar-muted/80 transition-colors'
          )}
        >
          {suggestion}
        </button>
      ))}
    </div>
  );
}
