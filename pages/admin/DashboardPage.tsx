import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { motion } from 'framer-motion';
import { BarChart, Users, FileText, Settings } from 'lucide-react';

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
  const { user } = useAuth();

  return (
    <div className="container mx-auto px-4 py-8">
        <header className="mb-8">
            <h1 className="text-3xl font-bold">Dashboard</h1>
            <p className="text-gray-400">Welcome back, {user?.full_name}</p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
            <StatCard icon={FileText} title="Total Posts" value="124" color="bg-blue-500" />
            <StatCard icon={Users} title="Total Views" value="45.2k" color="bg-purple-500" />
            <StatCard icon={Users} title="Subscribers" value="1,204" color="bg-pink-500" />
            <StatCard icon={BarChart} title="Avg. Read Time" value="4m 12s" color="bg-green-500" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="bg-accent/20 border border-white/5 rounded-xl p-6">
                <h2 className="text-xl font-bold mb-4">Recent Activity</h2>
                <div className="space-y-4">
                    {[1, 2, 3].map((i) => (
                        <div key={i} className="flex items-center justify-between p-3 hover:bg-white/5 rounded-lg transition-colors">
                            <div className="flex items-center space-x-3">
                                <div className="w-2 h-2 rounded-full bg-primary" />
                                <div>
                                    <p className="font-medium text-sm">New post published</p>
                                    <p className="text-xs text-gray-500">2 hours ago</p>
                                </div>
                            </div>
                            <span className="text-xs text-gray-400">View</span>
                        </div>
                    ))}
                </div>
            </div>

            <div className="bg-accent/20 border border-white/5 rounded-xl p-6">
                <h2 className="text-xl font-bold mb-4">Quick Actions</h2>
                 <div className="grid grid-cols-2 gap-4">
                     <button className="p-4 bg-white/5 hover:bg-white/10 rounded-lg text-left transition-colors border border-white/5">
                         <FileText className="w-5 h-5 mb-2 text-primary" />
                         <span className="font-medium">Create New Post</span>
                     </button>
                     <button className="p-4 bg-white/5 hover:bg-white/10 rounded-lg text-left transition-colors border border-white/5">
                         <Settings className="w-5 h-5 mb-2 text-secondary" />
                         <span className="font-medium">Site Settings</span>
                     </button>
                 </div>
            </div>
        </div>
    </div>
  );
};