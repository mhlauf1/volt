'use client';

import { useState, useRef, useCallback } from 'react';
import { Image as ImageIcon, X, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { SimpleTooltip } from '@/components/ui/tooltip';
import { cn } from '@/lib/utils/cn';

interface ImageUploadProps {
  onImageSelect: (base64: string | null) => void;
  disabled?: boolean;
}

const MAX_SIZE_MB = 7;
const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp'];

export function ImageUpload({ onImageSelect, disabled }: ImageUploadProps) {
  const [preview, setPreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const processFile = useCallback(
    (file: File) => {
      setError(null);

      // Validate type
      if (!ACCEPTED_TYPES.includes(file.type)) {
        setError('Please upload a PNG, JPEG, GIF, or WebP image');
        return;
      }

      // Validate size
      if (file.size > MAX_SIZE_MB * 1024 * 1024) {
        setError(`Image must be smaller than ${MAX_SIZE_MB}MB`);
        return;
      }

      // Convert to base64
      const reader = new FileReader();
      reader.onload = (e) => {
        const base64 = e.target?.result as string;
        setPreview(base64);
        onImageSelect(base64);
      };
      reader.onerror = () => {
        setError('Failed to read image file');
      };
      reader.readAsDataURL(file);
    },
    [onImageSelect]
  );

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const file = e.dataTransfer.files[0];
      if (file) {
        processFile(file);
      }
    },
    [processFile]
  );

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleRemove = () => {
    setPreview(null);
    setError(null);
    onImageSelect(null);
    if (inputRef.current) {
      inputRef.current.value = '';
    }
  };

  // If we have a preview, show the thumbnail
  if (preview) {
    return (
      <div className="relative inline-block">
        <img
          src={preview}
          alt="Upload preview"
          className="h-12 w-12 rounded-lg object-cover border border-border"
        />
        <button
          type="button"
          onClick={handleRemove}
          className={cn(
            'absolute -right-1.5 -top-1.5 rounded-full bg-destructive p-0.5',
            'text-destructive-foreground hover:bg-destructive/90',
            'transition-colors'
          )}
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    );
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPTED_TYPES.join(',')}
        onChange={handleFileSelect}
        className="hidden"
        disabled={disabled}
      />

      {/* Drag & drop zone (shown on hover/drag) */}
      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        className={cn(
          'absolute inset-0 z-10 hidden',
          isDragging && 'flex'
        )}
      >
        <div
          className={cn(
            'flex-1 flex items-center justify-center',
            'rounded-lg border-2 border-dashed',
            'bg-primary/10 border-primary'
          )}
        >
          <div className="text-center">
            <Upload className="mx-auto h-6 w-6 text-primary" />
            <p className="mt-1 text-xs text-primary">Drop image here</p>
          </div>
        </div>
      </div>

      {/* Upload button */}
      <SimpleTooltip content="Upload screenshot (for vision)">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => inputRef.current?.click()}
          disabled={disabled}
        >
          <ImageIcon className="h-4 w-4" />
        </Button>
      </SimpleTooltip>

      {/* Error message */}
      {error && (
        <div className="absolute bottom-full left-0 mb-2 whitespace-nowrap">
          <p className="text-xs text-destructive">{error}</p>
        </div>
      )}
    </div>
  );
}
