import { useState, useEffect, useCallback } from 'react';
import { getPosts } from '../api/postsApi';
import { Post } from '../types';

interface UsePostsOptions {
    status?: 'all' | 'published' | 'draft' | 'pending' | 'rejected';
    search?: string;
    authorId?: string;
    enabled?: boolean;
}

// Simple in-memory cache
const cache: Record<string, { data: Post[], timestamp: number }> = {};
const CACHE_DURATION = 60 * 1000; // 1 minute

export const usePosts = ({ status = 'all', search, authorId, enabled = true }: UsePostsOptions = {}) => {
    const [posts, setPosts] = useState<Post[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<Error | null>(null);

    const cacheKey = JSON.stringify({ status, search, authorId });

    const fetchPosts = useCallback(async (force = false) => {
        if (!enabled) return;

        // Check cache first
        const cached = cache[cacheKey];
        const isStale = !cached || (Date.now() - cached.timestamp > CACHE_DURATION);

        if (cached && !force) {
            setPosts(cached.data);
            setLoading(false);
            // If not stale, we are done
            if (!isStale) return;
        } else {
            setLoading(true);
        }

        try {
            const data = await getPosts(status, { search, authorId });
            setPosts(data);

            // Update cache
            cache[cacheKey] = { data, timestamp: Date.now() };
            setError(null);
        } catch (err: any) {
            setError(err);
            console.error("Failed to fetch posts:", err);
        } finally {
            setLoading(false);
        }
    }, [status, search, authorId, enabled, cacheKey]);

    useEffect(() => {
        fetchPosts();
    }, [fetchPosts]);

    const invalidateCache = () => {
        delete cache[cacheKey];
        fetchPosts(true);
    };

    return { posts, loading, error, refetch: invalidateCache };
};
