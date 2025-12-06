
import { createClient } from '@supabase/supabase-js';

// Retrieve environment variables from Vite.
// These are loaded from a .env file in your project root.
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!url || !key) {
  throw new Error('Supabase URL and Key are required. Make sure to create a .env file with VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
}

export const supabase = createClient(url, key);
