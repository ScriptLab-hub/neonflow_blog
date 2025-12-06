import React, { useEffect, useState } from 'react';
import { getPosts } from '../api/postsApi';
import { getCategories } from '../api/categoriesApi';
import { Post, Category } from '../types';
import { PostCard } from '../components/common/PostCard';
import { Spinner } from '../components/ui/Spinner';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { AnimatedSection } from '../components/common/AnimatedSection';
import { Search, X } from 'lucide-react';

export const PostsPage: React.FC = () => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    const [search, setSearch] = useState('');
    const [selectedCategory, setSelectedCategory] = useState<number | undefined>();

    useEffect(() => {
        console.log('[POSTS_PAGE] 🔄 Loading categories...');
        getCategories()
            .then(data => {
                console.log('[POSTS_PAGE] ✅ Categories loaded successfully:', data);
                setCategories(data);
            })
            .catch(err => {
                console.error('[POSTS_PAGE] ❌ Failed to load categories:', err);
            });
    }, []);

    useEffect(() => {
        const fetch = async () => {
            setLoading(true);
            try {
                // Using the unified getPosts API
                const data = await getPosts('published', {
                    search: search || undefined,
                    categoryId: selectedCategory
                });
                setPosts(data);
            } catch (e) {
                console.error("Failed to load posts", e);
            } finally {
                setLoading(false);
            }
        };

        const timer = setTimeout(() => fetch(), 500); // Debounce search
        return () => clearTimeout(timer);
    }, [search, selectedCategory]);

    return (
        <div className="container mx-auto px-4 py-16">
            <AnimatedSection className="text-center mb-12">
                <h1 className="text-4xl md:text-5xl font-bold mb-6">All Articles</h1>
                <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-8">
                    Explore our collection of thoughts, tutorials, and insights.
                </p>

                {/* Filters */}
                <div className="max-w-xl mx-auto flex flex-col gap-4">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
                        <Input
                            placeholder="Search articles..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="pl-10 h-12 bg-accent/20 border-white/10 focus:bg-accent/40"
                        />
                        {search && (
                            <button
                                onClick={() => setSearch('')}
                                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>
            </AnimatedSection>

            <AnimatedSection delay={0.1} className="mb-12">
                <div className="flex flex-wrap justify-center gap-2">
                    <Button
                        variant={selectedCategory === undefined ? 'default' : 'outline'}
                        size="sm"
                        onClick={() => setSelectedCategory(undefined)}
                        className="rounded-full"
                    >
                        All
                    </Button>
                    {categories.map(cat => (
                        <Button
                            key={cat.id}
                            variant={selectedCategory === cat.id ? 'default' : 'outline'}
                            size="sm"
                            onClick={() => setSelectedCategory(cat.id)}
                            className="rounded-full"
                        >
                            {cat.name}
                        </Button>
                    ))}
                </div>
            </AnimatedSection>

            {loading ? (
                <div className="flex justify-center min-h-[40vh]"><Spinner size="lg" /></div>
            ) : (
                <>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                        {posts.map((post, index) => (
                            <PostCard key={post.id} post={post} index={index} />
                        ))}
                    </div>
                    {posts.length === 0 && (
                        <div className="text-center text-gray-500 py-20 bg-accent/10 rounded-xl border border-white/5">
                            <p className="text-lg">No articles found matching your criteria.</p>
                            <Button
                                variant="link"
                                onClick={() => { setSearch(''); setSelectedCategory(undefined); }}
                            >
                                Clear filters
                            </Button>
                        </div>
                    )}
                </>
            )}
        </div>
    );
};