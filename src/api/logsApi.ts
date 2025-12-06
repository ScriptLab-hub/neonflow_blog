import { supabase } from '../lib/supabaseClient';

export interface ActivityLog {
    id: number;
    user_id: string;
    action: string;
    details: string;
    created_at: string;
    user?: {
        full_name: string;
        avatar_url: string;
    };
}

export const logActivity = async (action: string, details: string) => {
    try {
        await supabase.from('activity_logs').insert([{ action, details }]);
    } catch (error) {
        console.error('Failed to log activity:', error);
    }
};

export const getRecentActivity = async (limit = 10) => {
    const { data, error } = await supabase
        .from('activity_logs')
        .select(`
            *,
            user:users(full_name, avatar_url)
        `)
        .order('created_at', { ascending: false })
        .limit(limit);

    if (error) throw error;
    return data as ActivityLog[];
};
