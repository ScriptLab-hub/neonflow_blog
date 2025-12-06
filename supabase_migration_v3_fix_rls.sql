-- Migration V3: Fix RLS Recursion & Performance

-- 1. Create a SECURITY DEFINER function to check admin status
-- This bypasses RLS on the users table to prevent recursion
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.users
    WHERE id = auth.uid()
    AND role = 'admin'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 2. Create a SECURITY DEFINER function to check editor status
CREATE OR REPLACE FUNCTION public.is_editor()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1
    FROM public.users
    WHERE id = auth.uid()
    AND role = 'editor'
  );
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 3. Update Policies to use these functions

-- Update Posts Policies
DROP POLICY IF EXISTS "Admins/Editors view all posts" ON public.posts;
CREATE POLICY "Admins/Editors view all posts" ON public.posts
  FOR SELECT
  USING (public.is_admin() OR public.is_editor());

DROP POLICY IF EXISTS "Admins/Editors update all posts" ON public.posts;
CREATE POLICY "Admins/Editors update all posts" ON public.posts
  FOR UPDATE
  USING (public.is_admin() OR public.is_editor());

DROP POLICY IF EXISTS "Admins delete posts" ON public.posts;
CREATE POLICY "Admins delete posts" ON public.posts
  FOR DELETE
  USING (public.is_admin());

-- Update Users Policies
DROP POLICY IF EXISTS "Admins update users" ON public.users;
CREATE POLICY "Admins update users" ON public.users
  FOR UPDATE
  USING (public.is_admin());

DROP POLICY IF EXISTS "Admins delete users" ON public.users;
CREATE POLICY "Admins delete users" ON public.users
  FOR DELETE
  USING (public.is_admin());

-- Update Settings Policies
DROP POLICY IF EXISTS "Admins update settings" ON public.settings;
CREATE POLICY "Admins update settings" ON public.settings
    FOR ALL
    USING (public.is_admin());

-- Update Activity Logs Policies
DROP POLICY IF EXISTS "Admins/Editors view logs" ON public.activity_logs;
CREATE POLICY "Admins/Editors view logs" ON public.activity_logs
    FOR SELECT
    USING (public.is_admin() OR public.is_editor());
