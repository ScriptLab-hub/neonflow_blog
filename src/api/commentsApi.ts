import { supabase } from '../lib/supabaseClient';
import { Comment } from '../types';

export const getCommentsByPostId = async (postId: string) => {
  const { data, error } = await supabase
    .from('comments')
    .select(`
      *,
      user:users(id, full_name, avatar_url)
    `)
    .eq('post_id', postId)
    .order('created_at', { ascending: true });
    
  if (error) throw error;
  return data as Comment[];
};

export const createComment = async (comment: Partial<Comment>) => {
  const { data, error } = await supabase
    .from('comments')
    .insert([comment])
    .select(`
      *,
      user:users(id, full_name, avatar_url)
    `)
    .single();
    
  if (error) throw error;
  return data as Comment;
};
