import { supabase } from '../lib/supabaseClient';
import { Tag } from '../types';

export const getTags = async () => {
  const { data, error } = await supabase
    .from('tags')
    .select('*')
    .order('name');
    
  if (error) throw error;
  return data as Tag[];
};

export const createTag = async (name: string, slug: string) => {
  const { data, error } = await supabase
    .from('tags')
    .insert([{ name, slug }])
    .select()
    .single();
    
  if (error) throw error;
  return data as Tag;
};
