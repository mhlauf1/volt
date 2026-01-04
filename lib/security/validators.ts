import { z } from 'zod';
import { sanitizeInput } from './sanitize';

/**
 * Message schema for chat messages
 */
const messageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z
    .string()
    .min(1, 'Message cannot be empty')
    .max(10000, 'Message too long (max 10,000 characters)')
    .transform(sanitizeInput),
});

/**
 * Design tokens schema
 */
const designTokensSchema = z
  .object({
    colors: z
      .object({
        primary: z.string().max(50).optional(),
        secondary: z.string().max(50).optional(),
        background: z.string().max(50).optional(),
        foreground: z.string().max(50).optional(),
        muted: z.string().max(50).optional(),
        accent: z.string().max(50).optional(),
      })
      .optional(),
    typography: z
      .object({
        fontFamily: z.string().max(100).optional(),
        fontSizeBase: z.number().min(10).max(32).optional(),
        fontSizeScale: z.number().min(1).max(2).optional(),
      })
      .optional(),
    spacing: z
      .object({
        base: z.number().min(1).max(16).optional(),
        scale: z.number().min(1).max(4).optional(),
      })
      .optional(),
    borders: z
      .object({
        radius: z.enum(['none', 'sm', 'md', 'lg', 'xl', 'full']).optional(),
        width: z.number().min(0).max(10).optional(),
      })
      .optional(),
    shadows: z
      .object({
        enabled: z.boolean().optional(),
        intensity: z.enum(['subtle', 'medium', 'strong']).optional(),
      })
      .optional(),
  })
  .optional();

/**
 * Generate request validation schema
 */
export const generateRequestSchema = z
  .object({
    messages: z.array(messageSchema).min(1, 'At least one message required').max(50, 'Too many messages'),
    model: z.enum(['claude-opus-4.5', 'claude-sonnet-4', 'gpt-4o', 'gpt-o1', 'gpt-o1-mini', 'gemini-2.0-flash', 'gemini-1.5-pro']),
    designTokens: designTokensSchema,
    image: z
      .string()
      .max(10_000_000, 'Image too large (max ~7MB)')
      .regex(/^data:image\/(png|jpeg|jpg|gif|webp);base64,/, 'Invalid image format')
      .optional(),
  })
  .strict();

/**
 * Riff request validation schema
 */
export const riffRequestSchema = z
  .object({
    currentCode: z.string().min(1, 'Current code is required').max(100000, 'Code too large'),
    riffInstruction: z
      .string()
      .min(1, 'Riff instruction is required')
      .max(500, 'Riff instruction too long')
      .transform(sanitizeInput),
    model: z.enum(['claude-opus-4.5', 'claude-sonnet-4', 'gpt-4o', 'gpt-o1', 'gpt-o1-mini', 'gemini-2.0-flash', 'gemini-1.5-pro']),
    designTokens: designTokensSchema,
  })
  .strict();

/**
 * Save component validation schema
 */
export const saveComponentSchema = z
  .object({
    id: z
      .string()
      .regex(/^[a-z0-9-]+$/, 'ID must be lowercase alphanumeric with hyphens')
      .min(1)
      .max(100)
      .optional(),
    name: z
      .string()
      .min(1, 'Name is required')
      .max(100, 'Name too long')
      .transform(sanitizeInput),
    code: z.string().min(1, 'Code is required').max(100000, 'Code too large'),
    tags: z
      .array(z.string().min(1).max(50).transform(sanitizeInput))
      .max(10, 'Too many tags')
      .optional(),
    designTokens: designTokensSchema,
  })
  .strict();

// Export types
export type GenerateRequest = z.infer<typeof generateRequestSchema>;
export type RiffRequest = z.infer<typeof riffRequestSchema>;
export type SaveComponentRequest = z.infer<typeof saveComponentSchema>;
