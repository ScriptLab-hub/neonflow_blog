/**
 * Quick Supabase diagnostic script
 * Run with: node test-supabase.js
 */

import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = 'https://bfoyqmlvbsvpfzrjdlfa.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImJmb3lxbWx2YnN2cGZ6cmpkbGZhIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ4MjY2NDksImV4cCI6MjA4MDQwMjY0OX0.ZyGSzQO6KGCea08L9KppqrVThIM8OOCYgQjkBX_A0HY';

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

async function test() {
  try {
    console.log('1. Testing Supabase connection...');
    const { data: { session }, error: sessionError } = await supabase.auth.getSession();
    if (sessionError) {
      console.log('   ❌ Auth session error:', sessionError.message);
    } else {
      console.log('   ✓ Auth connection OK. Session:', session ? 'exists' : 'none (expected)');
    }

    console.log('\n2. Testing "users" table read access...');
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .limit(1);

    if (error) {
      console.log('   ❌ Error reading users table:', error.message);
      console.log('   Error code:', error.code);
      console.log('   This suggests: RLS policy issue OR table does not exist');
    } else {
      console.log('   ✓ "users" table is readable');
      if (data && data.length > 0) {
        console.log('   Sample row columns:', Object.keys(data[0]));
      } else {
        console.log('   Table is empty (no rows yet)');
      }
    }

    console.log('\n3. Testing INSERT into users table (simulating what signup does)...');
    const testEmail3 = `test-${Date.now()}-insert@example.com`;
    const testUserId = '12345678-1234-1234-1234-123456789012'; // fake UUID
    
    const { data: insertData, error: insertError } = await supabase
      .from('users')
      .insert([{
        id: testUserId,
        email: testEmail3,
        full_name: 'Test Insert User',
        role: 'author',
        avatar_url: 'https://example.com/avatar.png',
        created_at: new Date().toISOString()
      }]);

    if (insertError) {
      console.log('   ❌ INSERT error:', insertError.message);
      console.log('   Error code:', insertError.code);
      if (insertError.code === 'PGRST301') {
        console.log('   ⚠️  RLS Policy Issue: Anonymous user cannot INSERT into "users" table.');
        console.log('   Solution: Disable RLS on "users" table OR create a permissive RLS policy.');
      }
    } else {
      console.log('   ✓ INSERT succeeded (RLS allows anonymous inserts)');
    }

    console.log('\n4. Testing signup and profile creation...');
    const testEmail = `test-${Date.now()}@example.com`;
    const testPassword = 'TestPassword123!';
    const { data: signupData, error: signupError } = await supabase.auth.signUp({
      email: testEmail,
      password: testPassword,
      options: { data: { full_name: 'Test User' } }
    });

    if (signupError) {
      console.log('   ❌ Signup error:', signupError.message);
    } else {
      console.log('   ✓ Signup succeeded for:', testEmail);
      console.log('   User ID:', signupData.user?.id);

      // Wait a bit for the profile to be inserted
      console.log('\n5. Checking if profile row was inserted...');
      await new Promise(resolve => setTimeout(resolve, 1000));

      const userId = signupData.user?.id;
      const { data: profileData, error: profileError } = await supabase
        .from('users')
        .select('id, full_name, email, role, avatar_url')
        .eq('id', userId)
        .maybeSingle();

      if (profileError) {
        console.log('   ❌ Profile fetch error:', profileError.message);
      } else if (!profileData) {
        console.log('   ❌ No profile row found for user:', userId);
        console.log('   ⚠️  The signup created an Auth user but no profile row.');
        console.log('   This is the RLS INSERT issue - anonymous users cannot insert into "users" table.');
      } else {
        console.log('   ✓ Profile exists:', profileData);
      }

      // Now test login
      console.log('\n6. Testing login with the new account...');
      const { data: loginData, error: loginError } = await supabase.auth.signInWithPassword({
        email: testEmail,
        password: testPassword
      });

      if (loginError) {
        console.log('   ❌ Login error:', loginError.message);
      } else {
        console.log('   ✓ Login succeeded');
        console.log('   User:', loginData.user?.email);
      }
    }

  } catch (err) {
    console.error('Fatal error:', err);
  }
}

test();
