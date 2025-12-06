import { supabase } from '../lib/supabaseClient';
import { User, UserRole } from '../types';

// Helper: Fetch user profile from public.users table
export const getUserProfile = async (userId: string): Promise<User | null> => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', userId)
    .single();

  if (error) {
    console.warn('Error fetching user profile:', error.message);
    return null;
  }

  return data as User;
};

// Real Supabase Login
export const login = async (email: string, password: string): Promise<User> => {
  // 1. Authenticate with Supabase Auth
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (error) throw error;
  if (!data.user) throw new Error('No user returned from Supabase Auth');

  // 2. Fetch role and details from 'users' table
  const profile = await getUserProfile(data.user.id);
  
  if (!profile) {
    throw new Error('User authenticated, but no profile found in "users" table.');
  }

  return profile;
};

// Real Supabase Signup + Profile Creation
export const signup = async (
  email: string, 
  password: string, 
  full_name: string, 
  role: UserRole = 'author'
): Promise<void> => {
  // 1. Create Supabase Auth User
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password,
  });

  if (authError) throw authError;
  if (!authData.user) throw new Error('Signup failed: No user returned');

  // 2. Insert Profile into 'users' table to store the Role
  const { error: dbError } = await supabase
    .from('users')
    .insert([{
      id: authData.user.id,
      email: email,
      full_name: full_name,
      role: role,
      avatar_url: `https://ui-avatars.com/api/?name=${encodeURIComponent(full_name)}&background=random`,
      created_at: new Date().toISOString()
    }]);

  if (dbError) {
    console.error('Error creating user profile in DB:', dbError);
    throw new Error('Account created, but profile setup failed.');
  }
};

// Real Logout
export const logout = async (): Promise<void> => {
  const { error } = await supabase.auth.signOut();
  if (error) throw error;
};