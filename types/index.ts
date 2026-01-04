// Core types for Volt AI Component Builder

// AI Models
export type AIModel =
  | 'claude-opus-4.5'
  | 'claude-sonnet-4'
  | 'gpt-4o'
  | 'gpt-o1'
  | 'gpt-o1-mini'
  | 'gemini-2.0-flash'
  | 'gemini-1.5-pro';

// Message types
export interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  code?: string; // Extracted code block
  image?: string; // Base64 image for vision
  timestamp: number;
}

// Design tokens
export interface DesignTokens {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    foreground: string;
    muted: string;
    accent: string;
  };
  typography: {
    fontFamily: string;
    fontSizeBase: number;
    fontSizeScale: number;
  };
  spacing: {
    base: number;
    scale: number;
  };
  borders: {
    radius: 'none' | 'sm' | 'md' | 'lg' | 'xl' | 'full';
    width: number;
  };
  shadows: {
    enabled: boolean;
    intensity: 'subtle' | 'medium' | 'strong';
  };
}

// Default design tokens
export const defaultDesignTokens: DesignTokens = {
  colors: {
    primary: '#3b82f6',
    secondary: '#6366f1',
    background: '#ffffff',
    foreground: '#0f172a',
    muted: '#f1f5f9',
    accent: '#f59e0b',
  },
  typography: {
    fontFamily: 'Inter',
    fontSizeBase: 16,
    fontSizeScale: 1.25,
  },
  spacing: {
    base: 4,
    scale: 2,
  },
  borders: {
    radius: 'md',
    width: 1,
  },
  shadows: {
    enabled: true,
    intensity: 'medium',
  },
};

// Saved component
export interface SavedComponent {
  id: string;
  name: string;
  code: string;
  tags: string[];
  designTokens?: DesignTokens;
  createdAt: string;
  updatedAt: string;
}

// Prompt template
export interface PromptTemplate {
  id: string;
  name: string;
  description: string;
  prompt: string;
  category: 'hero' | 'cards' | 'navigation' | 'forms' | 'pricing' | 'features' | 'other';
}

// Viewport sizes
export type Viewport = 'desktop' | 'tablet' | 'mobile';

export const viewportWidths: Record<Viewport, string> = {
  desktop: '100%',
  tablet: '768px',
  mobile: '375px',
};

// Theme
export type Theme = 'light' | 'dark' | 'system';

// Preview mode
export type PreviewMode = 'preview' | 'code';

// API request/response types
export interface GenerateRequest {
  messages: Array<{ role: 'user' | 'assistant'; content: string }>;
  model: AIModel;
  designTokens?: DesignTokens;
  image?: string;
}

export interface RiffRequest {
  currentCode: string;
  riffInstruction: string;
  model: AIModel;
  designTokens?: DesignTokens;
}

// Riff suggestion
export interface RiffSuggestion {
  id: string;
  label: string;
  instruction: string;
}

// Rate limit result
export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfter?: number;
}

// API error response
export interface APIError {
  code: string;
  message: string;
  details?: Array<{ field: string; message: string }>;
}
