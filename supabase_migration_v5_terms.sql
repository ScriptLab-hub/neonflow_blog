-- Add terms acceptance tracking to users table
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS accepted_terms boolean DEFAULT false;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS accepted_terms_at timestamptz;
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS accepted_version text;

-- Initialize default terms settings
INSERT INTO public.settings (key, value, updated_at) VALUES
('terms_version', 'v1.0', NOW()),
('terms_ethics', 'No hate speech, political propaganda, violent content, or harassment. Respectful communication is required.', NOW()),
('terms_guidelines', 'All posts are subject to admin approval. Spam and low-quality content will be rejected.', NOW()),
('terms_privacy', 'We store your basic information securely and do not share email addresses publicly.', NOW())
ON CONFLICT (key) DO NOTHING;
