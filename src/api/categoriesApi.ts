import { supabase } from '../lib/supabaseClient';
import { Category } from '../types';

export const getCategories = async () => {
  console.log('[CATEGORIES_API] 🚀 Starting getCategories request at', new Date().toISOString());

  try {
    const { data, error } = await supabase
      .from('categories')
      .select('*')
      .order('name');

    if (error) {
      console.error('[CATEGORIES_API] ❌ Error fetching categories:', error);
      console.error('[CATEGORIES_API] Error details:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      });
      throw error;
    }

    console.log('[CATEGORIES_API] ✅ Successfully fetched categories:', {
      count: data?.length || 0,
      categories: data
    });

    return data as Category[];
  } catch (err) {
    console.error('[CATEGORIES_API] 💥 Unexpected error in getCategories:', err);
    throw err;
  }
};

export const createCategory = async (name: string, slug: string) => {
  console.log('[CATEGORIES_API] 🚀 Starting createCategory request at', new Date().toISOString());
  console.log('[CATEGORIES_API] Request data:', { name, slug });

  try {
    const { data, error } = await supabase
      .from('categories')
      .insert([{ name, slug }])
      .select()
      .single();

    if (error) {
      console.error('[CATEGORIES_API] ❌ Error creating category:', error);
      console.error('[CATEGORIES_API] Error details:', {
        message: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      });
      throw error;
    }

    console.log('[CATEGORIES_API] ✅ Successfully created category:', data);

    return data as Category;
  } catch (err) {
    console.error('[CATEGORIES_API] 💥 Unexpected error in createCategory:', err);
    throw err;
  }
};
