import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { getPostById, updatePost } from '../../api/postsApi';
import { useAuth } from '../../context/AuthContext';
import { Post } from '../../types';
import { PostForm } from '../../components/admin/PostForm';
import { Spinner } from '../../components/ui/Spinner';
import { ArrowLeft } from 'lucide-react';

export const EditPostPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { user, isAdmin } = useAuth();
    
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        if (!id) return;
        const fetchPost = async () => {
            try {
                const data = await getPostById(id);
                
                // Security Check: Only Admin or Author can edit
                if (user && data.author_id !== user.id && !isAdmin) {
                    alert("You do not have permission to edit this post.");
                    navigate('/admin/posts');
                    return;
                }
                
                setPost(data);
            } catch (error) {
                console.error("Failed to fetch post", error);
                navigate('/admin/posts');
            } finally {
                setLoading(false);
            }
        };
        fetchPost();
    }, [id, navigate, user, isAdmin]);

    const handleSubmit = async (data: Partial<Post>, tagIds: number[]) => {
        if (!id) return;
        setSubmitting(true);
        try {
            await updatePost(id, data, tagIds);
            navigate('/admin/posts');
        } catch (error: any) {
            console.error(error);
            alert(`Failed to update post: ${error.message}`);
        } finally {
            setSubmitting(false);
        }
    };

    if (loading) return <div className="p-12 flex justify-center"><Spinner /></div>;
    if (!post) return <div className="p-12 text-center text-gray-500">Post not found</div>;

    return (
        <div className="max-w-6xl mx-auto">
            <Link to="/admin/posts" className="inline-flex items-center text-sm text-gray-400 hover:text-white mb-6 transition-colors">
                <ArrowLeft className="w-4 h-4 mr-2" /> Back to Posts
            </Link>
            
            <h1 className="text-3xl font-bold mb-8">Edit Post</h1>
            <PostForm initialData={post} onSubmit={handleSubmit} isSubmitting={submitting} />
        </div>
    );
};