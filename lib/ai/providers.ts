import { anthropic } from '@ai-sdk/anthropic';
import { openai } from '@ai-sdk/openai';
import { google } from '@ai-sdk/google';
import type { AIModel } from '@/types';

/**
 * AI provider configurations
 * Each provider is configured with the appropriate model
 */
export const providers = {
  'claude-opus-4.5': anthropic('claude-opus-4-5-20251101'),
  'claude-sonnet-4': anthropic('claude-sonnet-4-20250514'),
  'gpt-4o': openai('gpt-4o'),
  'gpt-o1': openai('o1'),
  'gpt-o1-mini': openai('o1-mini'),
  'gemini-2.0-flash': google('gemini-2.0-flash-exp'),
  'gemini-1.5-pro': google('gemini-1.5-pro'),
} as const;

/**
 * Get the provider for a given model
 */
export function getProvider(model: AIModel) {
  return providers[model];
}

/**
 * Model display names and metadata
 */
export const modelInfo: Record<AIModel, { name: string; description: string; provider: string }> = {
  'claude-opus-4.5': {
    name: 'Claude Opus 4.5',
    description: 'Most capable',
    provider: 'Anthropic',
  },
  'claude-sonnet-4': {
    name: 'Claude Sonnet 4',
    description: 'Fast & capable',
    provider: 'Anthropic',
  },
  'gpt-4o': {
    name: 'GPT-4o',
    description: 'Latest GPT-4',
    provider: 'OpenAI',
  },
  'gpt-o1': {
    name: 'o1',
    description: 'Reasoning model',
    provider: 'OpenAI',
  },
  'gpt-o1-mini': {
    name: 'o1-mini',
    description: 'Fast reasoning',
    provider: 'OpenAI',
  },
  'gemini-2.0-flash': {
    name: 'Gemini 2.0 Flash',
    description: 'Latest & fastest',
    provider: 'Google',
  },
  'gemini-1.5-pro': {
    name: 'Gemini 1.5 Pro',
    description: 'Most capable',
    provider: 'Google',
  },
};
