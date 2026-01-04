import { getSupabaseBrowserClient } from './client';
import type { SavedComponent, DesignTokens } from '@/types';

/**
 * Database row type (snake_case from Supabase)
 */
interface ComponentRow {
  id: string;
  name: string;
  code: string;
  tags: string[];
  design_tokens: DesignTokens | null;
  created_at: string;
  updated_at: string;
}

/**
 * Input for creating a new component
 */
interface CreateComponentInput {
  name: string;
  code: string;
  tags?: string[];
  designTokens?: DesignTokens;
}

/**
 * Input for updating an existing component
 */
interface UpdateComponentInput {
  name?: string;
  code?: string;
  tags?: string[];
  designTokens?: DesignTokens;
}

/**
 * Transform database row to SavedComponent
 */
function toSavedComponent(row: ComponentRow): SavedComponent {
  return {
    id: row.id,
    name: row.name,
    code: row.code,
    tags: row.tags || [],
    designTokens: row.design_tokens || undefined,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

/**
 * Fetch all saved components, ordered by created_at DESC
 */
export async function getComponents(): Promise<SavedComponent[]> {
  const supabase = getSupabaseBrowserClient();

  const { data, error } = await supabase
    .from('components')
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to fetch components:', error);
    throw new Error(`Failed to fetch components: ${error.message}`);
  }

  return (data || []).map(toSavedComponent);
}

/**
 * Fetch a single component by ID
 */
export async function getComponentById(id: string): Promise<SavedComponent | null> {
  const supabase = getSupabaseBrowserClient();

  const { data, error } = await supabase
    .from('components')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    if (error.code === 'PGRST116') {
      return null; // Not found
    }
    console.error('Failed to fetch component:', error);
    throw new Error(`Failed to fetch component: ${error.message}`);
  }

  return toSavedComponent(data);
}

/**
 * Create a new saved component
 */
export async function createComponent(input: CreateComponentInput): Promise<SavedComponent> {
  const supabase = getSupabaseBrowserClient();

  const { data, error } = await supabase
    .from('components')
    .insert({
      name: input.name,
      code: input.code,
      tags: input.tags || [],
      design_tokens: input.designTokens || null,
    })
    .select()
    .single();

  if (error) {
    console.error('Failed to create component:', error);
    throw new Error(`Failed to create component: ${error.message}`);
  }

  return toSavedComponent(data);
}

/**
 * Update an existing component
 */
export async function updateComponent(
  id: string,
  input: UpdateComponentInput
): Promise<SavedComponent> {
  const supabase = getSupabaseBrowserClient();

  const updateData: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (input.name !== undefined) updateData.name = input.name;
  if (input.code !== undefined) updateData.code = input.code;
  if (input.tags !== undefined) updateData.tags = input.tags;
  if (input.designTokens !== undefined) updateData.design_tokens = input.designTokens;

  const { data, error } = await supabase
    .from('components')
    .update(updateData)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('Failed to update component:', error);
    throw new Error(`Failed to update component: ${error.message}`);
  }

  return toSavedComponent(data);
}

/**
 * Delete a component by ID
 */
export async function deleteComponent(id: string): Promise<void> {
  const supabase = getSupabaseBrowserClient();

  const { error } = await supabase
    .from('components')
    .delete()
    .eq('id', id);

  if (error) {
    console.error('Failed to delete component:', error);
    throw new Error(`Failed to delete component: ${error.message}`);
  }
}

/**
 * Search components by name (case-insensitive)
 */
export async function searchComponents(query: string): Promise<SavedComponent[]> {
  const supabase = getSupabaseBrowserClient();

  const { data, error } = await supabase
    .from('components')
    .select('*')
    .ilike('name', `%${query}%`)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Failed to search components:', error);
    throw new Error(`Failed to search components: ${error.message}`);
  }

  return (data || []).map(toSavedComponent);
}

/**
 * SQL Migration for Supabase (run in SQL Editor):
 *
 * CREATE TABLE IF NOT EXISTS components (
 *   id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 *   name TEXT NOT NULL,
 *   code TEXT NOT NULL,
 *   tags TEXT[] DEFAULT '{}',
 *   design_tokens JSONB,
 *   created_at TIMESTAMPTZ DEFAULT NOW(),
 *   updated_at TIMESTAMPTZ DEFAULT NOW()
 * );
 *
 * CREATE INDEX IF NOT EXISTS idx_components_name ON components (name);
 * CREATE INDEX IF NOT EXISTS idx_components_created_at ON components (created_at DESC);
 */
