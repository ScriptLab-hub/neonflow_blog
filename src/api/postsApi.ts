import { supabase } from '../lib/supabaseClient';
import { Post } from '../types';

// --- Helpers ---

// Helper to fetch joined data
const getPostQuery = () => {
  return supabase
    .from('posts')
    .select(`
      *,
      author:users(id, full_name, avatar_url),
      category:categories(id, name, slug),
      post_tags(
        tag:tags(id, name, slug)
      )
    `);
};

// Flatten tags for frontend consumption
const formatPost = (post: any): Post => ({
  ...post,
  tags: post.post_tags?.map((pt: any) => pt.tag) || []
});

// --- Public API ---

export const getAllPosts = async () => {
  const { data, error } = await getPostQuery()
    .eq('status', 'published')
    .order('created_at', { ascending: false });

  if (error) throw error;
  return data.map(formatPost);
};

export const getPosts = async (
  status: 'published' | 'draft' | 'pending' | 'rejected' | 'archived' | 'all' = 'published',
  options?: { authorId?: string; search?: string; categoryId?: number; includeDeleted?: boolean }
) => {
  let query = getPostQuery().order('created_at', { ascending: false });

  if (status !== 'all') {
    query = query.eq('status', status);
  }

  if (options?.authorId) {
    query = query.eq('author_id', options.authorId);
  }

  if (options?.categoryId) {
    query = query.eq('category_id', options.categoryId);
  }

  if (options?.search) {
    query = query.ilike('title', `%${options.search}%`);
  }

  // Filter out deleted posts unless explicitly requested
  if (!options?.includeDeleted) {
    query = query.is('deleted_at', null);
  }

  const { data, error } = await query;
  if (error) throw error;
  return data.map(formatPost);
};

export const getPostById = async (id: string) => {
  const { data, error } = await getPostQuery()
    .eq('id', id)
    .single();

  if (error) throw error;
  return formatPost(data);
};

export const getPostBySlug = async (slug: string) => {
  const { data, error } = await getPostQuery()
    .eq('slug', slug)
    .single();

  if (error) throw error;
  return formatPost(data);
};

export const checkSlugAvailability = async (slug: string): Promise<boolean> => {
  const { data, error } = await supabase
    .from('posts')
    .select('slug')
    .eq('slug', slug)
    .maybeSingle();

  if (error) {
    console.error("Error checking slug:", error);
    return false; // Assume unavailable on error to be safe
  }

  return !data; // If data is null, slug is available
};

export const getPostsByCategory = async (categoryId: number) => {
  return getPosts('published', { categoryId });
};

export const searchPosts = async (keyword: string) => {
  return getPosts('published', { search: keyword });
};

// --- Write Operations ---

export const createPost = async (post: Partial<Post>, tagIds: number[]) => {
  // 1. Clean Payload for Supabase
  const payload: any = { ...post };

  // STRICT CLEANING: Ensure Foreign Keys are NULL if invalid/empty/0
  if (!payload.category_id || Number(payload.category_id) === 0) {
    payload.category_id = null;
  } else {
    payload.category_id = Number(payload.category_id);
  }

  // Remove Join Data objects to prevent "column not found" errors
  delete payload.author;
  delete payload.category;
  delete payload.tags;
  delete payload.post_tags;

  // 2. Create Post
  const { data, error } = await supabase
    .from('posts')
    .insert([payload])
    .select()
    .single();

  if (error) {
    console.error("Supabase Insert Error:", error);
    throw error;
  }

  // 3. Insert Tags (Pivot Table)
  if (tagIds.length > 0) {
    const postTags = tagIds.map(tagId => ({
      post_id: data.id,
      tag_id: tagId
    }));

    const { error: tagError } = await supabase
      .from('post_tags')
      .insert(postTags);

    if (tagError) {
      console.error("Error linking tags:", tagError);
      // We don't throw here to avoid failing the whole post creation if tags fail
    }
  }

  return data;
};

export const updatePost = async (id: string, updates: Partial<Post>, tagIds?: number[]) => {
  const payload: any = { ...updates };

  // STRICT CLEANING
  if (!payload.category_id || Number(payload.category_id) === 0) {
    payload.category_id = null;
  } else {
    payload.category_id = Number(payload.category_id);
  }

  delete payload.author;
  delete payload.category;
  delete payload.tags;
  delete payload.id;
  delete payload.created_at;
  delete payload.post_tags;

  const { data, error } = await supabase
    .from('posts')
    .update(payload)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;

  if (tagIds) {
    // Sync Tags: Delete old, Insert new
    await supabase.from('post_tags').delete().eq('post_id', id);

    if (tagIds.length > 0) {
      const postTags = tagIds.map(tagId => ({
        post_id: id,
        tag_id: tagId
      }));

      const { error: tagError } = await supabase.from('post_tags').insert(postTags);
      if (tagError) console.error("Error updating tags:", tagError);
    }
  }

  return data;
};

export const deletePost = async (id: string) => {
  // Soft Delete: Update deleted_at timestamp
  const { error } = await supabase
    .from('posts')
    .update({ deleted_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw error;
};