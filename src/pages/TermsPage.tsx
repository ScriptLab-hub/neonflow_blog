import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { Button } from '../components/ui/Button';
import { motion } from 'framer-motion';
import { Shield, FileText, Users, AlertTriangle, CheckCircle } from 'lucide-react';
import { getSettings } from '../api/settingsApi';
import { useToast } from '../context/ToastContext';

export const TermsPage: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { signup } = useAuth();
    const { addToast } = useToast();

    // Get signup data from navigation state
    const signupData = location.state as { email: string; password: string; name: string } | null;

    const [agreed, setAgreed] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [termsVersion, setTermsVersion] = useState('v1.0');

    // Redirect if no signup data (direct access protection)
    useEffect(() => {
        if (!signupData) {
            navigate('/admin/signup');
        }
        // Fetch current terms version
        getSettings().then(settings => {
            if (settings.terms_version) {
                setTermsVersion(settings.terms_version);
            }
        });
    }, [signupData, navigate]);

    const handleAgree = async () => {
        if (!agreed || !signupData) return;

        setLoading(true);
        setError(null);

        try {
            await signup(signupData.email, signupData.password, signupData.name, {
                accepted_terms: true,
                accepted_terms_at: new Date().toISOString(),
                accepted_version: termsVersion
            });

            addToast('User successfully created! Welcome to NeonFlow.', 'success');

            // Success! Redirect to dashboard (or login if email verification is needed)
            // Assuming direct login for now based on previous flow
            setTimeout(() => navigate('/admin'), 1500);
        } catch (err: any) {
            console.error(err);
            setError(err.message || 'Failed to create account.');
            setLoading(false);
        }
    };

    const handleDecline = () => {
        if (window.confirm('If you decline, you cannot create an account. Are you sure?')) {
            navigate('/');
        }
    };

    if (!signupData) return null;

    return (
        <div className="min-h-screen bg-black text-white py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="max-w-4xl w-full space-y-8 bg-accent/10 backdrop-blur-xl border border-white/10 rounded-2xl p-8 shadow-2xl"
            >
                <div className="text-center">
                    <Shield className="mx-auto h-12 w-12 text-primary" />
                    <h2 className="mt-6 text-3xl font-extrabold text-white">Terms & Conditions</h2>
                    <p className="mt-2 text-sm text-gray-400">
                        Please review and accept our community rules to continue.
                    </p>
                </div>

                {error && (
                    <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-lg text-center">
                        {error}
                    </div>
                )}

                <div className="h-[60vh] overflow-y-auto pr-4 space-y-8 custom-scrollbar border border-white/5 rounded-xl p-6 bg-black/20">

                    {/* Section 1: Code of Ethics */}
                    <section className="space-y-4">
                        <div className="flex items-center space-x-2 text-xl font-semibold text-primary">
                            <Users className="w-6 h-6" />
                            <h3>1. Code of Ethics</h3>
                        </div>
                        <div className="pl-8 space-y-3 text-gray-300 leading-relaxed">
                            <p>By joining NeonFlow, you agree to uphold the highest standards of conduct:</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li><strong className="text-white">No Hate Speech:</strong> Zero tolerance for discrimination based on race, religion, gender, or orientation.</li>
                                <li><strong className="text-white">No Political Propaganda:</strong> This platform is for creative and technical sharing, not political campaigning.</li>
                                <li><strong className="text-white">No Violent or Adult Content:</strong> Content promoting violence, self-harm, or explicit material is strictly prohibited.</li>
                                <li><strong className="text-white">Respectful Communication:</strong> Treat all members with respect. Harassment or bullying will result in an immediate ban.</li>
                                <li><strong className="text-white">No Misinformation:</strong> Do not knowingly spread false or misleading information.</li>
                            </ul>
                        </div>
                    </section>

                    {/* Section 2: Posting Guidelines */}
                    <section className="space-y-4">
                        <div className="flex items-center space-x-2 text-xl font-semibold text-primary">
                            <FileText className="w-6 h-6" />
                            <h3>2. Posting Guidelines</h3>
                        </div>
                        <div className="pl-8 space-y-3 text-gray-300 leading-relaxed">
                            <ul className="list-disc pl-5 space-y-2">
                                <li>All posts are subject to <strong className="text-white">Admin Approval</strong> before going live.</li>
                                <li>Admins reserve the right to edit, reject, or delete any content that violates these terms.</li>
                                <li>Spam, repetitive content, or low-effort posts will be rejected.</li>
                                <li>You must own the rights to any content you post. Plagiarism is not allowed.</li>
                            </ul>
                        </div>
                    </section>

                    {/* Section 3: Privacy Policy */}
                    <section className="space-y-4">
                        <div className="flex items-center space-x-2 text-xl font-semibold text-primary">
                            <Shield className="w-6 h-6" />
                            <h3>3. Privacy Policy Summary</h3>
                        </div>
                        <div className="pl-8 space-y-3 text-gray-300 leading-relaxed">
                            <p>We value your privacy:</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>Your email address is stored securely and will never be shared publicly.</li>
                                <li>We use cookies only for essential session management.</li>
                                <li>Admins may contact you via email regarding your account or posts.</li>
                            </ul>
                        </div>
                    </section>

                    {/* Section 4: Violations */}
                    <section className="space-y-4">
                        <div className="flex items-center space-x-2 text-xl font-semibold text-red-400">
                            <AlertTriangle className="w-6 h-6" />
                            <h3>4. Violations & Penalties</h3>
                        </div>
                        <div className="pl-8 space-y-3 text-gray-300 leading-relaxed">
                            <p>Failure to comply with these terms may result in:</p>
                            <ul className="list-disc pl-5 space-y-2">
                                <li>Rejection of posts.</li>
                                <li>Temporary suspension of your account.</li>
                                <li>Permanent ban from the platform.</li>
                            </ul>
                        </div>
                    </section>
                </div>

                <div className="border-t border-white/10 pt-6 space-y-6">
                    <label className="flex items-start space-x-3 cursor-pointer group">
                        <div className="relative flex items-center">
                            <input
                                type="checkbox"
                                checked={agreed}
                                onChange={(e) => setAgreed(e.target.checked)}
                                className="peer h-5 w-5 cursor-pointer appearance-none rounded-md border border-white/20 bg-black/40 transition-all checked:border-primary checked:bg-primary"
                            />
                            <CheckCircle className="pointer-events-none absolute h-3.5 w-3.5 left-0.5 text-black opacity-0 peer-checked:opacity-100 transition-opacity" />
                        </div>
                        <span className="text-sm text-gray-300 group-hover:text-white transition-colors select-none">
                            I have read, understood, and agree to the <strong className="text-white">Terms & Conditions</strong> and <strong className="text-white">Code of Ethics</strong>.
                        </span>
                    </label>

                    <div className="flex flex-col sm:flex-row gap-4 pt-2">
                        <Button
                            onClick={handleAgree}
                            disabled={!agreed || loading}
                            className="flex-1 h-12 text-base bg-primary hover:bg-primary/90 text-black font-bold"
                        >
                            {loading ? 'Creating Account...' : 'Agree & Continue'}
                        </Button>
                        <Button
                            onClick={handleDecline}
                            variant="ghost"
                            className="flex-1 h-12 text-base text-gray-400 hover:text-white hover:bg-white/5"
                            disabled={loading}
                        >
                            Decline
                        </Button>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
