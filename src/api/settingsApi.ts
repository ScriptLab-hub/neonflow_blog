import { supabase } from '../lib/supabaseClient';

export interface SiteSettings {
    site_title: string;
    site_description: string;
    logo_url: string;
    favicon_url: string;
    seo_keywords: string;
    allowed_content_rules?: string;
    terms_version?: string;
    terms_ethics?: string;
    terms_guidelines?: string;
    terms_privacy?: string;
}

export const getSettings = async (): Promise<SiteSettings> => {
    const { data, error } = await supabase
        .from('settings')
        .select('*');

    if (error) throw error;

    // Convert array of key-value pairs to object
    const settings: any = {};
    data.forEach((item: any) => {
        settings[item.key] = item.value;
    });

    return settings as SiteSettings;
};

export const updateSettings = async (settings: Partial<SiteSettings>) => {
    const updates = Object.entries(settings).map(([key, value]) => ({
        key,
        value,
        updated_at: new Date().toISOString()
    }));

    const { error } = await supabase
        .from('settings')
        .upsert(updates);

    if (error) throw error;
};
