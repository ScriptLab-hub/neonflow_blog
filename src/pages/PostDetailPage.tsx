import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getPostBySlug } from '../api/postsApi';
import { Post } from '../types';
import { Spinner } from '../components/ui/Spinner';
import { Badge } from '../components/ui/Badge';
import { AnimatedSection } from '../components/common/AnimatedSection';
import { ArrowLeft, Calendar, User } from 'lucide-react';
import { ParallaxSection } from '../components/common/ParallaxSection';

export const PostDetailPage: React.FC = () => {
    const { id: slug } = useParams<{ id: string }>(); // route is /posts/:id, but we use it as slug
    const [post, setPost] = useState<Post | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (!slug) return;
        const fetch = async () => {
            try {
                const data = await getPostBySlug(slug);
                setPost(data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetch();
    }, [slug]);

    if (loading) return <div className="h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
    if (!post) return <div className="h-screen flex items-center justify-center">Post not found</div>;

    return (
        <article className="min-h-screen pb-20">
            {/* Hero Image */}
            <div className="h-[50vh] relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-t from-background to-transparent z-10" />
                {post.featured_image && (
                     <ParallaxSection offset={-50} className="w-full h-full">
                         <img src={post.featured_image} alt={post.title} className="w-full h-full object-cover" />
                     </ParallaxSection>
                )}
            </div>

            <div className="container mx-auto px-4 -mt-32 relative z-20">
                <AnimatedSection className="max-w-3xl mx-auto bg-background/80 backdrop-blur-xl border border-white/10 p-8 md:p-12 rounded-2xl shadow-2xl">
                    <Link to="/posts" className="inline-flex items-center text-primary mb-6 hover:underline">
                        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Articles
                    </Link>
                    
                    <div className="flex gap-2 mb-4">
                        {post.category && <Badge>{post.category.name}</Badge>}
                        {post.tags?.map(t => <Badge key={t.id} variant="outline">#{t.name}</Badge>)}
                    </div>

                    <h1 className="text-3xl md:text-5xl font-bold mb-6 leading-tight">{post.title}</h1>
                    
                    <div className="flex items-center justify-between border-t border-white/10 pt-6 mt-8">
                        <div className="flex items-center space-x-4">
                            {post.author?.avatar_url && (
                                <img src={post.author.avatar_url} alt="Author" className="w-10 h-10 rounded-full" />
                            )}
                            <div>
                                <p className="font-medium text-white">{post.author?.full_name}</p>
                                <p className="text-xs text-gray-400 flex items-center">
                                    <Calendar className="w-3 h-3 mr-1" />
                                    {new Date(post.created_at).toLocaleDateString()}
                                </p>
                            </div>
                        </div>
                    </div>
                </AnimatedSection>

                <AnimatedSection delay={0.2} className="max-w-3xl mx-auto mt-12 prose prose-invert prose-lg">
                    {/* Render content plainly for now, in real app use react-markdown */}
                    <div className="whitespace-pre-wrap text-gray-300">
                        {post.content}
                    </div>
                </AnimatedSection>
            </div>
        </article>
    );
};