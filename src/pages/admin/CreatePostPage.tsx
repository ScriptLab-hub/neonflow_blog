import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { createPost } from '../../api/postsApi';
import { Post } from '../../types';
import { PostForm } from '../../components/admin/PostForm';
import { ArrowLeft } from 'lucide-react';

export const CreatePostPage: React.FC = () => {
    const navigate = useNavigate();
    const { user } = useAuth();
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (data: Partial<Post>, tagIds: number[]) => {
        if (!user || !user.id) {
            alert("Error: You must be logged in to create a post.");
            return;
        }

        setSubmitting(true);
        try {
            // Ensure author_id is set to current user
            const payload = {
                ...data,
                author_id: user.id,
                views: 0
            };
            
            await createPost(payload, tagIds);
            navigate('/admin/posts');
        } catch (error: any) {
            console.error("Create post error:", error);
            // Display specific error for debugging
            alert(`Failed to create post. \nError: ${error.message || JSON.stringify(error)}`);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
            <Link to="/admin/posts" className="inline-flex items-center text-sm text-gray-400 hover:text-white mb-6 transition-colors">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Posts
            </Link>
            
            <h1 className="text-3xl font-bold mb-8">Create New Post</h1>
            <PostForm onSubmit={handleSubmit} isSubmitting={submitting} />
        </div>
    );
};