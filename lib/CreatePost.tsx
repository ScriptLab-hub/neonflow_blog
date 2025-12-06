import React, { useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { useNavigate } from 'react-router-dom';

export const CreatePost: React.FC = () => {
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState(''); // Simple comma-separated tags
  const [image, setImage] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setImage(e.target.files[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !content || !image) {
      setError('Title, content, and an image are required.');
      return;
    }
    setIsSubmitting(true);
    setError(null);

    try {
      // Step 1: Upload the image to Supabase Storage
      const fileExt = image.name.split('.').pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `post-images/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('posts') // Your storage bucket name
        .upload(filePath, image);

      if (uploadError) {
        throw uploadError;
      }

      // Step 2: Get the public URL for the uploaded image
      const { data: urlData } = supabase.storage
        .from('posts')
        .getPublicUrl(filePath);

      if (!urlData) {
        throw new Error('Could not get public URL for the image.');
      }
      const imageUrl = urlData.publicUrl;

      // Step 3: Call the database function to create the post and tags
      const tagArray = tags.split(',').map(tag => tag.trim()).filter(Boolean);

      const { data: newPostId, error: rpcError } = await supabase.rpc('create_post_with_tags', {
        title,
        content,
        image_url: imageUrl,
        tag_names: tagArray,
      });

      if (rpcError) {
        throw rpcError;
      }

      // Step 4: Handle success
      setIsSubmitting(false);
      // Navigate to the newly created post (assuming you have a route for it)
      navigate(`/posts/${newPostId}`);

    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred.');
      setIsSubmitting(false);
      // Optional: Clean up the uploaded image if the post creation failed
      // This is an advanced topic involving another RPC call.
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <h2>Create a New Post</h2>
      <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Post Title" required />
      <textarea value={content} onChange={(e) => setContent(e.target.value)} placeholder="Post Content" required />
      <input type="text" value={tags} onChange={(e) => setTags(e.target.value)} placeholder="Tags (comma-separated)" />
      <input type="file" accept="image/*" onChange={handleImageChange} required />
      
      <button type="submit" disabled={isSubmitting}>
        {isSubmitting ? 'Creating Post...' : 'Create Post'}
      </button>

      {error && <p style={{ color: 'red' }}>{error}</p>}
    </form>
  );
};