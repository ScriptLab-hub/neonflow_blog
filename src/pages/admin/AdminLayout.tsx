import React from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { cn } from '../../lib/utils';
import { LayoutDashboard, FileText, PlusCircle, Settings, LogOut, ShieldAlert } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { usePermissions } from '../../hooks/usePermissions';
import { Button } from '../../components/ui/Button';

export const AdminLayout: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { logout } = useAuth();
    const { canViewModerationQueue } = usePermissions();

    const links = [
        { name: 'Dashboard', path: '/admin', icon: LayoutDashboard },
        { name: 'Manage Posts', path: '/admin/posts', icon: FileText },
        { name: 'Create Post', path: '/admin/posts/create', icon: PlusCircle },
    ];

    if (canViewModerationQueue()) {
        links.splice(1, 0, { name: 'Moderation Queue', path: '/admin/moderation', icon: ShieldAlert });
    }

    const { canManageUsers, isAdmin } = usePermissions();
    if (canManageUsers()) {
        links.push({ name: 'Users', path: '/admin/users', icon: Settings });
    }

    if (isAdmin) {
        links.push({ name: 'Settings', path: '/admin/settings', icon: Settings });
    }

    const handleLogout = async () => {
        await logout();
        navigate('/');
    };

    const isActive = (path: string) => location.pathname === path;

    return (
        <div className="flex min-h-screen pt-16">
            <aside className="w-64 fixed left-0 top-16 bottom-0 bg-black/40 border-r border-white/10 p-4 hidden md:flex flex-col">
                <div className="mb-8 px-2">
                    <h2 className="text-xs uppercase tracking-wider text-gray-500 font-bold">Admin Panel</h2>
                </div>

                <nav className="space-y-2 flex-1">
                    {links.map((link) => (
                        <Link
                            key={link.path}
                            to={link.path}
                            className={cn(
                                "flex items-center space-x-3 px-3 py-2 rounded-lg transition-colors text-sm font-medium",
                                isActive(link.path)
                                    ? "bg-primary/10 text-primary border border-primary/20"
                                    : "text-gray-400 hover:text-white hover:bg-white/5"
                            )}
                        >
                            <link.icon className="w-4 h-4" />
                            <span>{link.name}</span>
                        </Link>
                    ))}
                </nav>

                <div className="pt-4 border-t border-white/10">
                    <Button
                        variant="ghost"
                        className="w-full justify-start text-red-400 hover:text-red-300 hover:bg-red-900/20"
                        onClick={handleLogout}
                    >
                        <LogOut className="w-4 h-4 mr-2" />
                        Logout
                    </Button>
                </div>
            </aside>

            <main className="flex-1 md:ml-64 p-6 overflow-y-auto">
                <div className="max-w-5xl mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};
