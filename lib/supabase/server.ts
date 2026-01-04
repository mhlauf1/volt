import { createClient } from '@supabase/supabase-js';
import { getEnv } from '@/lib/security/env';

/**
 * Supabase client for server-side usage
 * Uses service role key - never expose to client
 */
export function createServerClient() {
  const env = getEnv();

  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

/**
 * Get a server client instance
 * Creates a new client for each request to avoid shared state
 */
export function getSupabaseServerClient() {
  return createServerClient();
}
