import React, { useEffect, useState } from 'react';
import { getPosts } from '../../api/postsApi';
import { Post } from '../../types';
import { Spinner } from '../../components/ui/Spinner';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import { Edit, Eye } from 'lucide-react';
import { usePermissions } from '../../hooks/usePermissions';

export const ModerationQueuePage: React.FC = () => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const { canViewModerationQueue } = usePermissions();

    useEffect(() => {
        fetchQueue();
    }, []);

    const fetchQueue = async () => {
        if (!canViewModerationQueue()) return;

        setLoading(true);
        try {
            const data = await getPosts('pending');
            setPosts(data);
        } catch (error) {
            console.error('Failed to fetch moderation queue:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-12 flex justify-center"><Spinner /></div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-white">Moderation Queue</h1>
                <span className="bg-yellow-500/20 text-yellow-400 px-3 py-1 rounded-full text-sm font-medium border border-yellow-500/30">
                    {posts.length} Pending
                </span>
            </div>

            {posts.length === 0 ? (
                <div className="text-center py-12 bg-accent/10 rounded-xl border border-white/5">
                    <p className="text-gray-400">No posts waiting for review. Good job! 🎉</p>
                </div>
            ) : (
                <div className="bg-accent/10 rounded-xl border border-white/5 overflow-hidden">
                    <table className="w-full text-left">
                        <thead className="bg-black/20 text-gray-400 text-sm uppercase">
                            <tr>
                                <th className="p-4">Title</th>
                                <th className="p-4">Author</th>
                                <th className="p-4">Submitted</th>
                                <th className="p-4 text-right">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-white/5">
                            {posts.map((post) => (
                                <tr key={post.id} className="hover:bg-white/5 transition-colors">
                                    <td className="p-4">
                                        <div className="font-medium text-white">{post.title}</div>
                                        <div className="text-xs text-gray-500">{post.slug}</div>
                                    </td>
                                    <td className="p-4">
                                        <div className="flex items-center space-x-2">
                                            {post.author?.avatar_url && (
                                                <img src={post.author.avatar_url} alt="" className="w-6 h-6 rounded-full" />
                                            )}
                                            <span className="text-sm text-gray-300">{post.author?.full_name || 'Unknown'}</span>
                                        </div>
                                    </td>
                                    <td className="p-4 text-sm text-gray-400">
                                        {format(new Date(post.created_at), 'MMM d, yyyy')}
                                    </td>
                                    <td className="p-4 text-right space-x-2">
                                        <Link
                                            to={`/admin/posts/${post.id}/edit`}
                                            className="inline-flex items-center px-3 py-1.5 rounded-md bg-primary/10 text-primary hover:bg-primary/20 transition-colors text-sm font-medium"
                                        >
                                            <Eye className="w-4 h-4 mr-1.5" />
                                            Review
                                        </Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};
