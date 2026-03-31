import { createClient } from '@supabase/supabase-js';

let supabaseClient;

export function isCloudConfigured() {
  return Boolean(
    import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_ANON_KEY
  );
}

export function getSupabaseClient() {
  if (!isCloudConfigured()) {
    return null;
  }

  if (!supabaseClient) {
    supabaseClient = createClient(
      import.meta.env.VITE_SUPABASE_URL,
      import.meta.env.VITE_SUPABASE_ANON_KEY,
      {
        auth: {
          autoRefreshToken: true,
          persistSession: true,
          detectSessionInUrl: true,
        },
      }
    );
  }

  return supabaseClient;
}

export async function uploadCloudState(userId, appState) {
  const client = getSupabaseClient();

  if (!client) {
    throw new Error('Cloud sync is not configured.');
  }

  const { data, error } = await client
    .from('user_workout_state')
    .upsert(
      {
        user_id: userId,
        app_state: appState,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id' }
    )
    .select('updated_at')
    .single();

  if (error) {
    throw error;
  }

  return data;
}

export async function downloadCloudState(userId) {
  const client = getSupabaseClient();

  if (!client) {
    throw new Error('Cloud sync is not configured.');
  }

  const { data, error } = await client
    .from('user_workout_state')
    .select('app_state, updated_at')
    .eq('user_id', userId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data;
}
