import { supabase } from '../lib/supabaseClient';
import { Post } from '../types';

export const getPosts = async (status: 'published' | 'draft' | 'all' = 'published') => {
  let query = supabase
    .from('posts')
    .select(`
      *,
      author:users(id, full_name, avatar_url),
      category:categories(id, name, slug),
      post_tags(
        tag:tags(id, name, slug)
      )
    `)
    .order('created_at', { ascending: false });

  if (status !== 'all') {
    query = query.eq('status', status);
  }

  const { data, error } = await query;
  if (error) throw error;

  // Flatten tags structure from the join
  return data.map((post: any) => ({
    ...post,
    tags: post.post_tags?.map((pt: any) => pt.tag) || []
  })) as Post[];
};

export const getPostBySlug = async (slug: string) => {
  const { data, error } = await supabase
    .from('posts')
    .select(`
      *,
      author:users(id, full_name, avatar_url),
      category:categories(id, name, slug),
      post_tags(
        tag:tags(id, name, slug)
      )
    `)
    .eq('slug', slug)
    .single();

  if (error) throw error;
  
  return {
    ...data,
    tags: data.post_tags?.map((pt: any) => pt.tag) || []
  } as Post;
};

export const createPost = async (post: Partial<Post>, tagIds: number[]) => {
  // 1. Create Post
  const { data, error } = await supabase
    .from('posts')
    .insert([post])
    .select()
    .single();

  if (error) throw error;

  // 2. Insert Tags
  if (tagIds.length > 0) {
    const postTags = tagIds.map(tagId => ({
      post_id: data.id,
      tag_id: tagId
    }));
    
    const { error: tagError } = await supabase
      .from('post_tags')
      .insert(postTags);
      
    if (tagError) throw tagError;
  }

  return data;
};

export const updatePost = async (id: string, updates: Partial<Post>, tagIds?: number[]) => {
  const { data, error } = await supabase
    .from('posts')
    .update(updates)
    .eq('id', id)
    .select()
    .single();

  if (error) throw error;

  if (tagIds) {
    // Delete existing tags
    await supabase.from('post_tags').delete().eq('post_id', id);
    
    // Insert new tags
    const postTags = tagIds.map(tagId => ({
      post_id: id,
      tag_id: tagId
    }));
    
    await supabase.from('post_tags').insert(postTags);
  }

  return data;
};

export const deletePost = async (id: string) => {
  const { error } = await supabase
    .from('posts')
    .delete()
    .eq('id', id);

  if (error) throw error;
};