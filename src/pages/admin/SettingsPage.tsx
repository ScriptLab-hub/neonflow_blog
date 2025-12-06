import React, { useEffect, useState } from 'react';
import { getSettings, updateSettings, SiteSettings } from '../../api/settingsApi';
import { logActivity } from '../../api/logsApi';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Input';
import { Spinner } from '../../components/ui/Spinner';
import { Save } from 'lucide-react';
import { usePermissions } from '../../hooks/usePermissions';
import { useToast } from '../../context/ToastContext';

export const SettingsPage: React.FC = () => {
    const { isAdmin } = usePermissions();
    const { addToast } = useToast();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [settings, setSettings] = useState<SiteSettings>({
        site_title: '',
        site_description: '',
        logo_url: '',
        favicon_url: '',
        seo_keywords: '',
        allowed_content_rules: ''
    });

    useEffect(() => {
        fetchSettings();
    }, []);

    const fetchSettings = async () => {
        try {
            const data = await getSettings();
            setSettings(prev => ({ ...prev, ...data }));
        } catch (error) {
            console.error('Failed to fetch settings:', error);
            addToast('Failed to load settings', 'error');
        } finally {
            setLoading(false);
        }
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setSaving(true);
        try {
            await updateSettings(settings);
            await logActivity('update_settings', 'Updated site settings');
            addToast('Settings saved successfully!', 'success');
        } catch (error) {
            console.error('Failed to save settings:', error);
            addToast('Failed to save settings', 'error');
        } finally {
            setSaving(false);
        }
    };

    if (!isAdmin) return <div className="p-12 text-center text-red-400">Access Denied</div>;
    if (loading) return <div className="p-12 flex justify-center"><Spinner /></div>;

    return (
        <div className="max-w-2xl mx-auto">
            <h1 className="text-3xl font-bold mb-8">Site Settings</h1>

            <form onSubmit={handleSubmit} className="space-y-6 bg-accent/10 p-8 rounded-xl border border-white/5">
                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Site Title</label>
                    <Input
                        name="site_title"
                        value={settings.site_title}
                        onChange={handleChange}
                        placeholder="My Awesome Blog"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Description</label>
                    <textarea
                        name="site_description"
                        value={settings.site_description}
                        onChange={handleChange}
                        className="w-full p-3 rounded-lg bg-black/20 border border-white/10 focus:ring-2 focus:ring-primary focus:border-transparent text-white min-h-[100px]"
                        placeholder="A brief description of your site..."
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Logo URL</label>
                        <Input
                            name="logo_url"
                            value={settings.logo_url}
                            onChange={handleChange}
                            placeholder="https://..."
                        />
                    </div>
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Favicon URL</label>
                        <Input
                            name="favicon_url"
                            value={settings.favicon_url}
                            onChange={handleChange}
                            placeholder="https://..."
                        />
                    </div>
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">SEO Keywords</label>
                    <Input
                        name="seo_keywords"
                        value={settings.seo_keywords}
                        onChange={handleChange}
                        placeholder="tech, design, future, ai"
                    />
                </div>

                <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-300">Allowed Content Rules</label>
                    <textarea
                        name="allowed_content_rules"
                        value={settings.allowed_content_rules || ''}
                        onChange={handleChange}
                        className="w-full p-3 rounded-lg bg-black/20 border border-white/10 focus:ring-2 focus:ring-primary focus:border-transparent text-white min-h-[100px]"
                        placeholder="Define rules for content creation (e.g., No hate speech, minimum 500 words)..."
                    />
                </div>

                <div className="border-t border-white/10 pt-6 space-y-6">
                    <h2 className="text-xl font-semibold text-white">Terms & Conditions Management</h2>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Current Terms Version</label>
                        <Input
                            name="terms_version"
                            value={settings.terms_version || 'v1.0'}
                            onChange={handleChange}
                            placeholder="e.g., v1.2"
                            className="font-mono"
                        />
                        <p className="text-xs text-gray-500">Updating this will track which version users have accepted.</p>
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Code of Ethics</label>
                        <textarea
                            name="terms_ethics"
                            value={settings.terms_ethics || ''}
                            onChange={handleChange}
                            className="w-full p-3 rounded-lg bg-black/20 border border-white/10 focus:ring-2 focus:ring-primary focus:border-transparent text-white min-h-[100px]"
                            placeholder="No hate speech, political propaganda..."
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Posting Guidelines</label>
                        <textarea
                            name="terms_guidelines"
                            value={settings.terms_guidelines || ''}
                            onChange={handleChange}
                            className="w-full p-3 rounded-lg bg-black/20 border border-white/10 focus:ring-2 focus:ring-primary focus:border-transparent text-white min-h-[100px]"
                            placeholder="All posts subject to admin approval..."
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-gray-300">Privacy Policy Summary</label>
                        <textarea
                            name="terms_privacy"
                            value={settings.terms_privacy || ''}
                            onChange={handleChange}
                            className="w-full p-3 rounded-lg bg-black/20 border border-white/10 focus:ring-2 focus:ring-primary focus:border-transparent text-white min-h-[100px]"
                            placeholder="We store data securely..."
                        />
                    </div>
                </div>

                <div className="pt-4">
                    <Button type="submit" disabled={saving} className="w-full md:w-auto">
                        {saving ? <Spinner size="sm" className="mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                        Save Changes
                    </Button>
                </div>
            </form>
        </div>
    );
};
