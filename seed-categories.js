import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

// Load environment variables
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
dotenv.config({ path: join(__dirname, '.env') });

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseAnonKey = process.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
    console.error('❌ [SEED] Missing Supabase Environment Variables:', {
        hasUrl: !!supabaseUrl,
        hasKey: !!supabaseAnonKey
    });
    console.error('❌ [SEED] Please check your .env file');
    process.exit(1);
}

console.log('✅ [SEED] Environment variables loaded');
console.log('✅ [SEED] Supabase URL:', supabaseUrl);

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

async function seedCategories() {
    console.log('🌱 [SEED] Starting category seeding process...');
    console.log('🌱 [SEED] Timestamp:', new Date().toISOString());

    // Check Supabase connection first
    console.log('🔌 [SEED] Verifying Supabase connection...');
    try {
        const { data: testData, error: testError } = await supabase
            .from('categories')
            .select('count')
            .limit(0);

        if (testError) {
            console.error('❌ [SEED] Supabase connection failed:', testError);
            throw testError;
        }
        console.log('✅ [SEED] Supabase connection verified');
    } catch (err) {
        console.error('💥 [SEED] Failed to connect to Supabase:', err);
        process.exit(1);
    }

    const categories = [
        { name: 'Technology', slug: 'technology' },
        { name: 'Design', slug: 'design' },
        { name: 'Business', slug: 'business' },
        { name: 'Lifestyle', slug: 'lifestyle' },
        { name: 'Travel', slug: 'travel' },
    ];

    console.log('📋 [SEED] Categories to seed:', categories);

    try {
        // Check if categories already exist
        console.log('🔍 [SEED] Checking for existing categories...');
        const { data: existing, error: fetchError } = await supabase
            .from('categories')
            .select('*');

        if (fetchError) {
            console.error('❌ [SEED] Error fetching existing categories:', fetchError);
            console.error('❌ [SEED] Error details:', {
                message: fetchError.message,
                details: fetchError.details,
                hint: fetchError.hint,
                code: fetchError.code
            });
            throw fetchError;
        }

        console.log(`📊 [SEED] Found ${existing?.length || 0} existing categories`);
        if (existing && existing.length > 0) {
            console.log('📊 [SEED] Existing categories:', existing);
        }

        if (existing && existing.length > 0) {
            console.log('✅ [SEED] Categories already exist, skipping seed');
            console.log('✅ [SEED] Seeding process completed successfully');
            return;
        }

        // Insert categories
        console.log('➕ [SEED] Inserting new categories...');
        const { data, error } = await supabase
            .from('categories')
            .insert(categories)
            .select();

        if (error) {
            console.error('❌ [SEED] Error inserting categories:', error);
            console.error('❌ [SEED] Error details:', {
                message: error.message,
                details: error.details,
                hint: error.hint,
                code: error.code
            });
            throw error;
        }

        console.log('✅ [SEED] Successfully seeded categories!');
        console.log('✅ [SEED] Inserted data:', data);
        console.log('✅ [SEED] Total categories inserted:', data?.length || 0);
    } catch (error) {
        console.error('❌ [SEED] Seed failed with error:', error);
        console.error('💥 [SEED] Stack trace:', error.stack);
        process.exit(1);
    }
}

console.log('='.repeat(60));
console.log('🚀 [SEED] Category Seed Script Starting');
console.log('='.repeat(60));
seedCategories().then(() => {
    console.log('='.repeat(60));
    console.log('🎉 [SEED] Category Seed Script Finished Successfully');
    console.log('='.repeat(60));
    process.exit(0);
}).catch((err) => {
    console.error('='.repeat(60));
    console.error('💥 [SEED] Category Seed Script Failed');
    console.error('💥 [SEED] Error:', err);
    console.error('='.repeat(60));
    process.exit(1);
});
