import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { BarChart, Users, FileText, Settings, Activity, TrendingUp, ShieldCheck, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { getRecentActivity, ActivityLog } from '../../api/logsApi';
import { Link } from 'react-router-dom';
import { formatDistanceToNow } from 'date-fns';
import { useToast } from '../../context/ToastContext';

const StatCard = ({ icon: Icon, title, value, color }: any) => (
    <motion.div
        whileHover={{ y: -5 }}
        className="bg-accent/30 border border-white/5 p-6 rounded-xl"
    >
        <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${color}`}>
            <Icon className="w-6 h-6 text-white" />
        </div>
        <h3 className="text-gray-400 text-sm font-medium">{title}</h3>
        <p className="text-2xl font-bold mt-1">{value}</p>
    </motion.div>
);

export const DashboardPage: React.FC = () => {
    const { user, profile } = useAuth();
    const { addToast } = useToast();
    const [stats, setStats] = useState({
        posts: 0,
        users: 0,
        views: 0,
        avgReadTime: '0m'
    });
    const [logs, setLogs] = useState<ActivityLog[]>([]);
    const [topPosts, setTopPosts] = useState<any[]>([]);
    const [systemHealth, setSystemHealth] = useState('Healthy');

    useEffect(() => {
        fetchStats();
        fetchLogs();
        fetchTopPosts();
    }, []);

    const fetchStats = async () => {
        try {
            // Parallel fetching for performance
            const [postsRes, usersRes, viewsRes] = await Promise.all([
                supabase.from('posts').select('id', { count: 'exact', head: true }).is('deleted_at', null),
                supabase.from('users').select('id', { count: 'exact', head: true }),
                supabase.from('posts').select('views').is('deleted_at', null)
            ]);

            const totalViews = viewsRes.data?.reduce((acc, curr) => acc + (curr.views || 0), 0) || 0;

            setStats({
                posts: postsRes.count || 0,
                users: usersRes.count || 0,
                views: totalViews,
                avgReadTime: '4m 12s' // Placeholder until we track read time
            });
        } catch (error) {
            console.error('Failed to fetch stats:', error);
            addToast('Failed to load stats', 'error');
        }
    };

    const fetchLogs = async () => {
        try {
            const data = await getRecentActivity(5);
            setLogs(data);
        } catch (error) {
            console.error('Failed to fetch logs:', error);
        }
    };

    const fetchTopPosts = async () => {
        try {
            const { data } = await supabase
                .from('posts')
                .select('id, title, views, slug')
                .is('deleted_at', null)
                .order('views', { ascending: false })
                .limit(5);

            if (data) setTopPosts(data);
        } catch (error) {
            console.error('Failed to fetch top posts:', error);
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <header className="mb-8 flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold">Dashboard</h1>
                    <p className="text-gray-400">Welcome back, {profile?.full_name || user?.email}</p>
                </div>
                <div className="flex items-center space-x-2 bg-green-900/20 border border-green-900/50 px-4 py-2 rounded-full">
                    <ShieldCheck className="w-4 h-4 text-green-400" />
                    <span className="text-sm font-medium text-green-400">System: {systemHealth}</span>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <StatCard icon={FileText} title="Total Posts" value={stats.posts} color="bg-blue-500" />
                <StatCard icon={Users} title="Total Users" value={stats.users} color="bg-purple-500" />
                <StatCard icon={Activity} title="Total Views" value={stats.views.toLocaleString()} color="bg-pink-500" />
                <StatCard icon={BarChart} title="Avg. Read Time" value={stats.avgReadTime} color="bg-green-500" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
                {/* Top Posts */}
                <div className="bg-accent/20 border border-white/5 rounded-xl p-6">
                    <h2 className="text-xl font-bold mb-4 flex items-center">
                        <TrendingUp className="w-5 h-5 mr-2 text-yellow-400" /> Top Performing Posts
                    </h2>
                    <div className="space-y-4">
                        {topPosts.map((post, index) => (
                            <div key={post.id} className="flex items-center justify-between p-3 hover:bg-white/5 rounded-lg transition-colors">
                                <div className="flex items-center space-x-3 overflow-hidden">
                                    <span className="text-xl font-bold text-white/20">#{index + 1}</span>
                                    <Link to={`/posts/${post.slug}`} className="truncate font-medium text-white hover:text-primary transition-colors">
                                        {post.title}
                                    </Link>
                                </div>
                                <span className="text-sm font-bold text-gray-400">{post.views.toLocaleString()} views</span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-accent/20 border border-white/5 rounded-xl p-6">
                    <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
                    <div className="space-y-4">
                        {logs.length === 0 ? (
                            <p className="text-gray-500 text-sm">No recent activity.</p>
                        ) : (
                            logs.map((log) => (
                                <div key={log.id} className="flex items-center justify-between p-3 hover:bg-white/5 rounded-lg transition-colors">
                                    <div className="flex items-center space-x-3">
                                        <div className="w-2 h-2 rounded-full bg-primary" />
                                        <div>
                                            <p className="font-medium text-sm text-white">
                                                <span className="font-bold text-primary">{log.user?.full_name}</span> {log.details}
                                            </p>
                                            <p className="text-xs text-gray-500">
                                                {formatDistanceToNow(new Date(log.created_at), { addSuffix: true })}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </div>
            </div>

            <div className="bg-accent/20 border border-white/5 rounded-xl p-6">
                <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Link to="/admin/posts/create" className="block">
                        <button className="w-full p-4 bg-white/5 hover:bg-white/10 rounded-lg text-left transition-colors border border-white/5">
                            <FileText className="w-5 h-5 mb-2 text-primary" />
                            <span className="font-medium text-white">Create New Post</span>
                        </button>
                    </Link>
                    <Link to="/admin/settings" className="block">
                        <button className="w-full p-4 bg-white/5 hover:bg-white/10 rounded-lg text-left transition-colors border border-white/5">
                            <Settings className="w-5 h-5 mb-2 text-secondary" />
                            <span className="font-medium text-white">Site Settings</span>
                        </button>
                    </Link>
                    <Link to="/admin/users" className="block">
                        <button className="w-full p-4 bg-white/5 hover:bg-white/10 rounded-lg text-left transition-colors border border-white/5">
                            <Users className="w-5 h-5 mb-2 text-purple-400" />
                            <span className="font-medium text-white">Manage Users</span>
                        </button>
                    </Link>
                </div>
            </div>
        </div>
    );
};