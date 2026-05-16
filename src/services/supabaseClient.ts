import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  console.warn(
    '🚀 Supabase environment variables are missing! \n' +
    '1. Open Settings -> Secrets\n' +
    '2. Add VITE_SUPABASE_URL (e.g., https://xyz.supabase.co)\n' +
    '3. Add VITE_SUPABASE_ANON_KEY (your public anon key)'
  );
}

// Using a valid-looking but non-existent domain as absolute fallback to prevent crash, 
// but the console warning above guides the user.
export const supabase = createClient(
  supabaseUrl || 'https://missing-keys.supabase.co', 
  supabaseAnonKey || 'missing-key'
);
