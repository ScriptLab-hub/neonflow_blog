-- Migration V4: Performance Indexes

-- 1. Posts Indexes
-- Speed up filtering by status (used in PostsManagerPage)
CREATE INDEX IF NOT EXISTS idx_posts_status ON public.posts(status);

-- Speed up filtering by author (used for Authors/Editors)
CREATE INDEX IF NOT EXISTS idx_posts_author_id ON public.posts(author_id);

-- Speed up sorting by creation date (used in Dashboard/Feeds)
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON public.posts(created_at DESC);

-- Composite index for common query: "My posts with status X"
CREATE INDEX IF NOT EXISTS idx_posts_author_status ON public.posts(author_id, status);

-- 2. Users Indexes
-- Speed up role checks (used in RLS and UI)
CREATE INDEX IF NOT EXISTS idx_users_role ON public.users(role);

-- Speed up auth checks by ID (usually primary key is indexed, but good to ensure)
-- Note: Primary keys are automatically indexed in Postgres.
