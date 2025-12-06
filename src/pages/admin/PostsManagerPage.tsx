import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getPosts, deletePost } from '../../api/postsApi';
import { Post } from '../../types';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Spinner } from '../../components/ui/Spinner';
import { Badge } from '../../components/ui/Badge';
import { Edit, Trash2, Eye, Plus, Search } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

import { usePosts } from '../../hooks/usePosts';

export const PostsManagerPage: React.FC = () => {
    const { user, isAdmin } = useAuth();
    const [activeTab, setActiveTab] = useState<'all' | 'published' | 'draft' | 'pending' | 'rejected'>('all');
    const [search, setSearch] = useState('');

    // Debounce search
    const [debouncedSearch, setDebouncedSearch] = useState(search);
    useEffect(() => {
        const timer = setTimeout(() => setDebouncedSearch(search), 500);
        return () => clearTimeout(timer);
    }, [search]);

    const authorId = isAdmin ? undefined : user?.id;
    const statusArg = activeTab === 'all' ? 'all' : activeTab;

    const { posts, loading, refetch } = usePosts({
        status: statusArg,
        search: debouncedSearch || undefined,
        authorId
    });

    const handleDelete = async (id: string) => {
        if (confirm('Are you sure you want to delete this post? This action cannot be undone.')) {
            try {
                await deletePost(id);
                refetch(); // Refresh list
            } catch (error: any) {
                console.error("Failed to delete", error);
                alert(`Failed to delete post: ${error.message}`);
            }
        }
    };

    const tabs = [
        { id: 'all', label: 'All Posts' },
        { id: 'published', label: 'Published' },
        { id: 'draft', label: 'Drafts' },
        { id: 'pending', label: 'Pending Review' },
        { id: 'rejected', label: 'Rejected' },
    ];

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-2xl font-bold">Manage Posts</h1>
                    <p className="text-gray-400 text-sm mt-1">
                        {isAdmin ? 'Manage all content on the platform' : 'Manage your articles'}
                    </p>
                </div>

                <div className="flex items-center space-x-3 w-full md:w-auto">
                    <div className="relative flex-1 md:w-64">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <Input
                            placeholder="Search posts..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-9 bg-black/20 border-white/10"
                        />
                    </div>
                    <Link to="/admin/posts/create">
                        <Button className="whitespace-nowrap shadow-lg shadow-primary/20">
                            <Plus className="w-4 h-4 mr-2" /> Create New
                        </Button>
                    </Link>
                </div>
            </div>

            {/* Tabs */}
            <div className="flex space-x-1 mb-6 overflow-x-auto pb-2">
                {tabs.map((tab) => (
                    <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id as any)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activeTab === tab.id
                            ? 'bg-primary/20 text-primary border border-primary/20'
                            : 'text-gray-400 hover:text-white hover:bg-white/5'
                            }`}
                    >
                        {tab.label}
                    </button>
                ))}
            </div>

            <div className="bg-accent/20 border border-white/5 rounded-xl overflow-hidden backdrop-blur-sm">
                <div className="overflow-x-auto">
                    {loading ? (
                        <div className="p-12 flex justify-center"><Spinner /></div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead className="bg-white/5 text-gray-400 uppercase text-xs">
                                <tr>
                                    <th className="p-4">Title</th>
                                    <th className="p-4">Status</th>
                                    <th className="p-4">Author</th>
                                    <th className="p-4">Category</th>
                                    <th className="p-4">Created</th>
                                    <th className="p-4 text-right">Actions</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-white/5">
                                {posts.map((post) => (
                                    <tr key={post.id} className="hover:bg-white/5 transition-colors">
                                        <td className="p-4">
                                            <p className="font-medium text-white truncate max-w-xs">{post.title}</p>
                                            <p className="text-gray-500 text-xs truncate max-w-xs">{post.slug}</p>
                                            {post.status === 'rejected' && post.rejection_reason && (
                                                <p className="text-red-400 text-xs mt-1">Reason: {post.rejection_reason}</p>
                                            )}
                                        </td>
                                        <td className="p-4">
                                            <Badge variant={
                                                post.status === 'published' ? 'default' :
                                                    post.status === 'rejected' ? 'destructive' :
                                                        post.status === 'pending' ? 'secondary' : 'outline'
                                            }>
                                                {post.status}
                                            </Badge>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex items-center space-x-2">
                                                {post.author?.avatar_url && (
                                                    <img src={post.author.avatar_url} className="w-6 h-6 rounded-full" alt="" />
                                                )}
                                                <span className="text-gray-300">{post.author?.full_name || 'Unknown'}</span>
                                            </div>
                                        </td>
                                        <td className="p-4">
                                            {post.category ? <Badge variant="outline">{post.category.name}</Badge> : <span className="text-gray-600">-</span>}
                                        </td>
                                        <td className="p-4 text-gray-400">
                                            {new Date(post.created_at).toLocaleDateString()}
                                        </td>
                                        <td className="p-4 text-right">
                                            <div className="flex justify-end space-x-2">
                                                <Link to={`/posts/${post.slug}`} target="_blank">
                                                    <Button size="icon" variant="ghost" title="View">
                                                        <Eye className="w-4 h-4" />
                                                    </Button>
                                                </Link>
                                                <Link to={`/admin/posts/${post.id}/edit`}>
                                                    <Button size="icon" variant="ghost" title="Edit">
                                                        <Edit className="w-4 h-4 text-blue-400" />
                                                    </Button>
                                                </Link>
                                                <Button
                                                    size="icon"
                                                    variant="ghost"
                                                    title="Delete"
                                                    onClick={() => handleDelete(post.id)}
                                                    className="hover:bg-red-900/20 hover:text-red-400"
                                                >
                                                    <Trash2 className="w-4 h-4 text-red-500" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>
                {!loading && posts.length === 0 && (
                    <div className="p-12 text-center">
                        <p className="text-gray-400 mb-4">No posts found.</p>
                        <Link to="/admin/posts/create">
                            <Button variant="outline">Create your first post</Button>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    );
};