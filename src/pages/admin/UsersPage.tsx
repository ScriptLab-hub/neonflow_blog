import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabaseClient';
import { User, UserRole } from '../../types';
import { Spinner } from '../../components/ui/Spinner';
import { Button } from '../../components/ui/Button';
import { Trash2, Shield } from 'lucide-react';
import { usePermissions } from '../../hooks/usePermissions';

export const UsersPage: React.FC = () => {
    const [users, setUsers] = useState<User[]>([]);
    const [loading, setLoading] = useState(true);
    const { canManageUsers } = usePermissions();

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const { data, error } = await supabase
                .from('users')
                .select('*')
                .order('created_at', { ascending: false });

            if (error) throw error;
            setUsers(data as User[]);
        } catch (error) {
            console.error('Failed to fetch users:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRoleChange = async (userId: string, newRole: UserRole) => {
        if (!confirm(`Are you sure you want to change this user's role to ${newRole}?`)) return;

        try {
            const { error } = await supabase
                .from('users')
                .update({ role: newRole })
                .eq('id', userId);

            if (error) throw error;

            // Optimistic update
            setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
        } catch (error: any) {
            console.error('Failed to update role:', error);
            alert('Failed to update role: ' + error.message);
        }
    };

    const handleDeleteUser = async (userId: string) => {
        if (!confirm('Are you sure you want to delete this user? This action cannot be undone.')) return;

        try {
            // Note: This only deletes from public.users. 
            // To delete from auth.users, you need a server-side function (Edge Function) or use the Supabase Dashboard.
            // For now, we'll just delete the profile which effectively disables them in the app.
            const { error } = await supabase
                .from('users')
                .delete()
                .eq('id', userId);

            if (error) throw error;

            setUsers(users.filter(u => u.id !== userId));
        } catch (error: any) {
            console.error('Failed to delete user:', error);
            alert('Failed to delete user: ' + error.message);
        }
    };

    const handleToggleDisable = async (user: User) => {
        const action = user.is_disabled ? 'enable' : 'disable';
        if (!confirm(`Are you sure you want to ${action} this user?`)) return;

        try {
            const { error } = await supabase
                .from('users')
                .update({ is_disabled: !user.is_disabled })
                .eq('id', user.id);

            if (error) throw error;

            setUsers(users.map(u => u.id === user.id ? { ...u, is_disabled: !u.is_disabled } : u));
        } catch (error: any) {
            console.error(`Failed to ${action} user:`, error);
            alert(`Failed to ${action} user: ${error.message}`);
        }
    };

    if (!canManageUsers()) {
        return <div className="p-12 text-center text-red-400">You do not have permission to view this page.</div>;
    }

    if (loading) return <div className="p-12 flex justify-center"><Spinner /></div>;

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-white">User Management</h1>
                <span className="bg-primary/10 text-primary px-3 py-1 rounded-full text-sm font-medium border border-primary/20">
                    {users.length} Users
                </span>
            </div>

            <div className="bg-accent/10 rounded-xl border border-white/5 overflow-hidden">
                <table className="w-full text-left">
                    <thead className="bg-black/20 text-gray-400 text-sm uppercase">
                        <tr>
                            <th className="p-4">User</th>
                            <th className="p-4">Role</th>
                            <th className="p-4">Status</th>
                            <th className="p-4">Joined</th>
                            <th className="p-4 text-right">Actions</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                        {users.map((user) => (
                            <tr key={user.id} className={`hover:bg-white/5 transition-colors ${user.is_disabled ? 'opacity-50' : ''}`}>
                                <td className="p-4">
                                    <div className="flex items-center space-x-3">
                                        <img
                                            src={user.avatar_url || `https://ui-avatars.com/api/?name=${user.full_name}`}
                                            alt=""
                                            className="w-8 h-8 rounded-full"
                                        />
                                        <div>
                                            <div className="font-medium text-white">{user.full_name}</div>
                                            <div className="text-xs text-gray-500">{user.email}</div>
                                        </div>
                                    </div>
                                </td>
                                <td className="p-4">
                                    <select
                                        value={user.role}
                                        onChange={(e) => handleRoleChange(user.id, e.target.value as UserRole)}
                                        className="bg-black/40 border border-white/10 rounded px-2 py-1 text-sm text-white focus:ring-1 focus:ring-primary"
                                    >
                                        <option value="admin">Admin</option>
                                        <option value="editor">Editor</option>
                                        <option value="author">Author</option>
                                        <option value="reader">Reader</option>
                                    </select>
                                </td>
                                <td className="p-4">
                                    <span className={`px-2 py-1 rounded text-xs font-medium ${user.is_disabled ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                                        {user.is_disabled ? 'Disabled' : 'Active'}
                                    </span>
                                </td>
                                <td className="p-4 text-sm text-gray-400">
                                    {user.created_at ? new Date(user.created_at).toLocaleDateString() : '-'}
                                </td>
                                <td className="p-4 text-right space-x-2">
                                    <Button
                                        variant={user.is_disabled ? "default" : "secondary"}
                                        size="sm"
                                        onClick={() => handleToggleDisable(user)}
                                        className="h-8 text-xs"
                                    >
                                        {user.is_disabled ? 'Enable' : 'Disable'}
                                    </Button>
                                    <Button
                                        variant="destructive"
                                        size="sm"
                                        onClick={() => handleDeleteUser(user.id)}
                                        className="h-8 w-8 p-0"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </Button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};
