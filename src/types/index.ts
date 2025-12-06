export type UserRole = 'admin' | 'editor' | 'author' | 'reader';

export interface User {
  id: string;
  email: string;
  full_name: string;
  role: UserRole;
  avatar_url?: string;
  is_disabled?: boolean;
  created_at?: string;
}

export interface Category {
  id: number;
  name: string;
  slug: string;
}

export interface Tag {
  id: number;
  name: string;
  slug: string;
}

export interface Post {
  id: string;
  author_id: string;
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  featured_image?: string;
  category_id?: number;
  status: 'draft' | 'pending' | 'published' | 'rejected' | 'archived';
  rejection_reason?: string;
  views: number;
  created_at: string;
  updated_at?: string;
  published_at?: string;
  deleted_at?: string;

  // Joins
  author?: User;
  category?: Category;
  tags?: Tag[];
}

export interface Comment {
  id: string;
  post_id: string;
  user_id: string;
  content: string;
  created_at: string;
  user?: User;
}
