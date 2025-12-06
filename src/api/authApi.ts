import { supabase } from '../lib/supabaseClient';
import { User, UserRole } from '../types';

// Helper: Fetch user profile from public.users table
export const getUserProfile = async (userId: string, retries = 5): Promise<User | null> => {
  for (let i = 0; i < retries; i++) {
    try {
      // Create a promise that rejects after 25 seconds
      const timeoutPromise = new Promise((_, reject) =>
        setTimeout(() => reject(new Error('Profile fetch timed out')), 25000)
      );

      // Race the fetch against the timeout
      const fetchPromise = supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .maybeSingle();

      const { data, error } = await Promise.race([fetchPromise, timeoutPromise]) as any;

      if (error) {
        console.warn('Supabase DB Error fetching profile (attempt ' + (i + 1) + '):', error.message);
        if (i === retries - 1) return null;
        continue; // Retry on error
      }

      return data as User;
    } catch (err) {
      console.error('Unexpected error in getUserProfile (attempt ' + (i + 1) + '):', err);
      if (i === retries - 1) return null;
      // Wait before retrying (exponential backoff: 1s, 2s, 4s)
      await new Promise(resolve => setTimeout(resolve, 1000 * Math.pow(2, i)));
    }
  }
  return null;
};

// Real Supabase Login
export const login = async (email: string, password: string): Promise<User> => {
  // 1. Authenticate with Supabase Auth
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  console.debug('Supabase signInWithPassword result:', { data, error });

  if (error) {
    console.error('Supabase login error:', error);
    throw error;
  }
  if (!data.user) {
    console.error('Supabase login: no user returned', data);
    throw new Error('No user returned from Supabase Auth');
  }

  // 2. Fetch role and details from 'users' table
  const profile = await getUserProfile(data.user.id);

  if (!profile) {
    console.error("Auth successful but Profile missing for ID:", data.user.id);
    // Optional: Attempt to self-heal or throw specific error
    throw new Error('User authenticated, but user profile is missing in database.');
  }

  return profile;
};

// Real Supabase Signup + Profile Creation
export const signup = async (
  email: string,
  password: string,
  full_name: string,
  termsData?: {
    accepted_terms: boolean;
    accepted_terms_at: string;
    accepted_version: string;
  }
): Promise<void> => {
  // 1. Create Supabase Auth User
  const { data: authData, error: authError } = await supabase.auth.signUp({ email, password, options: { data: { full_name } } });
  console.debug('Supabase signUp result:', { authData, authError });

  if (authError) {
    console.error('Supabase signup error:', authError);
    throw authError;
  }
  if (!authData.user) {
    console.error('Supabase signup: no user returned', authData);
    throw new Error('Signup failed: No user returned');
  }

  // 2. Insert/Upsert Profile into 'users' table
  // We use upsert to handle cases where a Supabase Trigger might have already created the row
  const { error: dbError } = await supabase
    .from('users')
    .upsert([{
      id: authData.user.id,
      email: email,
      full_name: full_name,
      role: 'author', // Default role
      avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(full_name)}&background=random`,
      created_at: new Date().toISOString(),
      accepted_terms: termsData?.accepted_terms || false,
      accepted_terms_at: termsData?.accepted_terms_at || null,
      accepted_version: termsData?.accepted_version || null
    }], { onConflict: 'id' });

  if (dbError) {
    console.error('Error creating user profile in DB:', dbError);
    // Throw the error so the UI knows signup failed
    // This is likely an RLS policy issue — check Supabase RLS settings
    throw new Error(`Failed to create user profile: ${dbError.message}`);
  }

  console.debug('Profile created successfully for user:', authData.user.id);
};

// Real Logout
export const logout = async (): Promise<void> => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};