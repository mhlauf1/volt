'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils/cn';

const COLOR_PRESETS = [
  // Row 1: Blues & Purples
  '#3b82f6', '#6366f1', '#8b5cf6', '#a855f7', '#d946ef', '#ec4899', '#f43f5e', '#ef4444',
  // Row 2: Oranges, Yellows, Greens
  '#f97316', '#f59e0b', '#eab308', '#84cc16', '#22c55e', '#10b981', '#14b8a6', '#06b6d4',
  // Row 3: Cyans, Neutrals
  '#0ea5e9', '#0284c7', '#64748b', '#475569', '#1e293b', '#0f172a', '#ffffff', '#000000',
];

const HEX_REGEX = /^#[0-9A-Fa-f]{6}$/;

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (color: string) => void;
  className?: string;
}

export function ColorPicker({ label, value, onChange, className }: ColorPickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputValue, setInputValue] = useState(value);
  const [isValid, setIsValid] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  // Sync input value when external value changes
  useEffect(() => {
    setInputValue(value);
    setIsValid(true);
  }, [value]);

  // Close on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  // Close on escape
  useEffect(() => {
    function handleEscape(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    }

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
      return () => document.removeEventListener('keydown', handleEscape);
    }
  }, [isOpen]);

  const handlePresetClick = useCallback((color: string) => {
    onChange(color);
    setInputValue(color);
    setIsValid(true);
  }, [onChange]);

  const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    let newValue = e.target.value;

    // Auto-add # if missing
    if (newValue && !newValue.startsWith('#')) {
      newValue = '#' + newValue;
    }

    setInputValue(newValue);

    if (HEX_REGEX.test(newValue)) {
      setIsValid(true);
      onChange(newValue);
    } else {
      setIsValid(false);
    }
  }, [onChange]);

  const handleInputBlur = useCallback(() => {
    // Reset to valid value on blur if invalid
    if (!isValid) {
      setInputValue(value);
      setIsValid(true);
    }
  }, [isValid, value]);

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      {/* Trigger button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className={cn(
          'flex w-full items-center justify-between gap-2 rounded-md border border-input px-3 py-2',
          'hover:bg-muted/50 transition-colors',
          'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2'
        )}
      >
        <div className="flex items-center gap-2">
          <div
            className="h-5 w-5 rounded border border-border shadow-sm"
            style={{ backgroundColor: value }}
          />
          <span className="text-sm">{label}</span>
        </div>
        <span className="text-xs font-mono text-muted-foreground">{value}</span>
      </button>

      {/* Dropdown */}
      {isOpen && (
        <div
          className={cn(
            'absolute left-0 right-0 top-full z-50 mt-2',
            'rounded-lg border border-border bg-background p-3 shadow-lg',
            'animate-in fade-in-0 zoom-in-95 duration-100'
          )}
        >
          {/* Preset swatches grid */}
          <div className="mb-3 grid grid-cols-8 gap-1.5">
            {COLOR_PRESETS.map((color) => (
              <button
                key={color}
                type="button"
                onClick={() => handlePresetClick(color)}
                className={cn(
                  'group relative h-6 w-6 rounded border transition-transform duration-100',
                  'hover:scale-110 hover:shadow-md',
                  'focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-1',
                  color === value ? 'ring-2 ring-primary ring-offset-1' : 'border-border'
                )}
                style={{ backgroundColor: color }}
                aria-label={`Select color ${color}`}
              >
                {color === value && (
                  <Check
                    className={cn(
                      'absolute inset-0 m-auto h-3 w-3',
                      // Use contrasting color for check mark
                      ['#ffffff', '#f1f5f9', '#f59e0b', '#eab308', '#84cc16'].includes(color)
                        ? 'text-black'
                        : 'text-white'
                    )}
                  />
                )}
              </button>
            ))}
          </div>

          {/* Hex input */}
          <div className="flex items-center gap-2">
            <div
              className="h-8 w-8 shrink-0 rounded border border-border shadow-sm"
              style={{ backgroundColor: isValid ? inputValue : value }}
            />
            <input
              type="text"
              value={inputValue}
              onChange={handleInputChange}
              onBlur={handleInputBlur}
              placeholder="#000000"
              maxLength={7}
              className={cn(
                'flex-1 rounded-md border px-2 py-1.5 text-sm font-mono',
                'focus:outline-none focus:ring-2 focus:ring-ring',
                isValid ? 'border-input' : 'border-destructive'
              )}
            />
          </div>
        </div>
      )}
    </div>
  );
}
