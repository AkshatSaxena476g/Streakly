import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// Public configuration values, injected by Vite at build time from .env.
// See .env.example. The anon key is safe for the browser; never use the
// service_role key in frontend code.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

if (
  !supabaseUrl ||
  !supabaseAnonKey ||
  supabaseUrl.includes('your-project-ref') ||
  supabaseAnonKey.includes('your-anon-key')
) {
  throw new Error(
    'Supabase is not configured. Copy .env.example to .env and set ' +
      'VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY from your Supabase ' +
      'project (Project Settings -> API).',
  )
}

export const supabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey)
