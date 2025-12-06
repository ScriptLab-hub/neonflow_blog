-- Migration: Admin Role System & Content Moderation

-- 1. Update User Roles
-- Note: If you have a check constraint on 'role', you need to drop and recreate it.
-- Assuming standard text column for now, but let's add a constraint for safety.
ALTER TABLE public.users DROP CONSTRAINT IF EXISTS users_role_check;
ALTER TABLE public.users ADD CONSTRAINT users_role_check 
  CHECK (role IN ('admin', 'editor', 'author', 'reader'));

-- 2. Update Post Statuses & Add Columns
ALTER TABLE public.posts DROP CONSTRAINT IF EXISTS posts_status_check;
ALTER TABLE public.posts ADD CONSTRAINT posts_status_check 
  CHECK (status IN ('draft', 'pending', 'published', 'rejected', 'archived'));

ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS rejection_reason TEXT;
ALTER TABLE public.posts ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMP WITH TIME ZONE;

-- 3. Row Level Security (RLS) Policies

-- Enable RLS
ALTER TABLE public.posts ENABLE ROW LEVEL SECURITY;

-- Policy: Readers (Public) can only view published, non-deleted posts
DROP POLICY IF EXISTS "Public view published posts" ON public.posts;
CREATE POLICY "Public view published posts" ON public.posts
  FOR SELECT
  USING (status = 'published' AND deleted_at IS NULL);

-- Policy: Authors can view their own posts (any status)
DROP POLICY IF EXISTS "Authors view own posts" ON public.posts;
CREATE POLICY "Authors view own posts" ON public.posts
  FOR SELECT
  USING (auth.uid() = author_id);

-- Policy: Authors can insert posts
DROP POLICY IF EXISTS "Authors insert posts" ON public.posts;
CREATE POLICY "Authors insert posts" ON public.posts
  FOR INSERT
  WITH CHECK (auth.uid() = author_id);

-- Policy: Authors can update their own posts (only if not deleted)
-- Restriction: Authors cannot update status to 'published' directly (handled by app logic, but good to enforce if possible)
DROP POLICY IF EXISTS "Authors update own posts" ON public.posts;
CREATE POLICY "Authors update own posts" ON public.posts
  FOR UPDATE
  USING (auth.uid() = author_id AND deleted_at IS NULL);

-- Policy: Admins and Editors can view ALL posts
DROP POLICY IF EXISTS "Admins/Editors view all posts" ON public.posts;
CREATE POLICY "Admins/Editors view all posts" ON public.posts
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role IN ('admin', 'editor')
    )
  );

-- Policy: Admins and Editors can update ALL posts
DROP POLICY IF EXISTS "Admins/Editors update all posts" ON public.posts;
CREATE POLICY "Admins/Editors update all posts" ON public.posts
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role IN ('admin', 'editor')
    )
  );

-- Policy: Admins can delete posts (Soft delete usually done via Update, but allow Hard Delete too)
DROP POLICY IF EXISTS "Admins delete posts" ON public.posts;
CREATE POLICY "Admins delete posts" ON public.posts
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- 4. User Management Policies (Only Admins can manage users)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Everyone can read basic user info (for author details)
DROP POLICY IF EXISTS "Public read users" ON public.users;
CREATE POLICY "Public read users" ON public.users
  FOR SELECT
  USING (true);

-- Only Admins can update users (roles, etc.)
DROP POLICY IF EXISTS "Admins update users" ON public.users;
CREATE POLICY "Admins update users" ON public.users
  FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );

-- Only Admins can delete users
DROP POLICY IF EXISTS "Admins delete users" ON public.users;
CREATE POLICY "Admins delete users" ON public.users
  FOR DELETE
  USING (
    EXISTS (
      SELECT 1 FROM public.users 
      WHERE id = auth.uid() AND role = 'admin'
    )
  );
