import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Post } from '../../types';
import { Badge } from '../ui/Badge';
import { Calendar, Eye } from 'lucide-react';

interface PostCardProps {
    post: Post;
    index?: number;
}

export const PostCard: React.FC<PostCardProps> = ({ post, index = 0 }) => {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: index * 0.1 }}
            className="group relative bg-accent/20 rounded-xl overflow-hidden border border-white/5 hover:border-primary/50 transition-colors h-full flex flex-col"
        >
            <div className="aspect-video overflow-hidden bg-gray-900 relative">
                {post.featured_image ? (
                    <motion.img 
                        whileHover={{ scale: 1.1 }}
                        transition={{ duration: 0.5 }}
                        src={post.featured_image} 
                        alt={post.title} 
                        className="w-full h-full object-cover"
                    />
                ) : (
                    <div className="w-full h-full flex items-center justify-center bg-white/5 text-gray-500">
                        No Image
                    </div>
                )}
                {post.category && (
                    <div className="absolute top-3 left-3">
                         <Badge variant="secondary" className="shadow-lg">{post.category.name}</Badge>
                    </div>
                )}
            </div>
            
            <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-center space-x-4 text-xs text-gray-400 mb-3">
                    <span className="flex items-center"><Calendar className="w-3 h-3 mr-1" /> {new Date(post.created_at).toLocaleDateString()}</span>
                    <span className="flex items-center"><Eye className="w-3 h-3 mr-1" /> {post.views} views</span>
                </div>
                
                <Link to={`/posts/${post.slug}`}>
                    <h3 className="text-xl font-bold mb-3 group-hover:text-primary transition-colors line-clamp-2">
                        {post.title}
                    </h3>
                </Link>
                
                <p className="text-gray-400 text-sm mb-4 line-clamp-3 flex-1">
                    {post.excerpt}
                </p>
                
                <div className="flex flex-wrap gap-2 mt-auto">
                    {post.tags?.slice(0, 3).map(tag => (
                        <Badge key={tag.id} variant="outline" className="text-xs py-0 h-6">#{tag.name}</Badge>
                    ))}
                </div>
            </div>
        </motion.div>
    );
};
