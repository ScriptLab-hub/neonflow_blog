import React, { useState, useEffect } from 'react';
import { getCategories } from '../../api/categoriesApi';
import { getTags } from '../../api/tagsApi';
import { uploadImage } from '../../api/storageApi';
import { Category, Tag, Post } from '../../types';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Spinner } from '../ui/Spinner';
import { Upload, Save, X, Image as ImageIcon, Send } from 'lucide-react';
import { usePermissions } from '../../hooks/usePermissions';
import { ModerationControls } from './ModerationControls';

interface PostFormProps {
    initialData?: Post;
    onSubmit: (data: Partial<Post>, tagIds: number[]) => Promise<void>;
    isSubmitting: boolean;
}

export const PostForm: React.FC<PostFormProps> = ({ initialData, onSubmit, isSubmitting }) => {
    const { canPublishPost } = usePermissions();
    const canPublish = canPublishPost();

    const [title, setTitle] = useState(initialData?.title || '');
    const [slug, setSlug] = useState(initialData?.slug || '');
    const [excerpt, setExcerpt] = useState(initialData?.excerpt || '');
    const [content, setContent] = useState(initialData?.content || '');

    // Default status logic:
    // If editing existing post, keep its status.
    // If new post:
    //   - If user can publish, default to 'draft' (user can choose 'published')
    //   - If user CANNOT publish, default to 'draft' (user can choose 'pending' to submit)
    const [status, setStatus] = useState<'draft' | 'pending' | 'published' | 'rejected' | 'archived'>(
        initialData?.status || 'draft'
    );

    // Initialize undefined if it's 0 or missing
    const [categoryId, setCategoryId] = useState<number | undefined>(
        initialData?.category_id ? initialData.category_id : undefined
    );
    const [selectedTags, setSelectedTags] = useState<number[]>(initialData?.tags?.map(t => t.id) || []);
    const [currentImage, setCurrentImage] = useState(initialData?.featured_image || '');
    const [imageFile, setImageFile] = useState<File | null>(null);
    const [uploadingImage, setUploadingImage] = useState(false);

    const [categories, setCategories] = useState<Category[]>([]);
    const [availableTags, setAvailableTags] = useState<Tag[]>([]);
    const [loadingResources, setLoadingResources] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                // Fetch resources in parallel
                const [cats, tags] = await Promise.all([
                    getCategories().catch(e => {
                        console.error('[POST_FORM] ❌ Error fetching categories:', e);
                        return [];
                    }),
                    getTags().catch(e => {
                        console.error('[POST_FORM] ❌ Error fetching tags:', e);
                        return [];
                    })
                ]);
                setCategories(cats || []);
                setAvailableTags(tags || []);
            } catch (e) {
                console.error('[POST_FORM] ❌ Failed to load resources:', e);
                setCategories([]);
                setAvailableTags([]);
            } finally {
                setLoadingResources(false);
            }
        };
        fetchData();
    }, []);

    const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        setTitle(val);
        // Only auto-generate slug if it's a new post and slug hasn't been manually touched (simple heuristic)
        if (!initialData) {
            setSlug(val.toLowerCase()
                .trim()
                .replace(/[^\w\s-]/g, '')
                .replace(/[\s_-]+/g, '-')
                .replace(/^-+|-+$/g, '')
            );
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setImageFile(e.target.files[0]);
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        let featured_image = currentImage;

        if (imageFile) {
            setUploadingImage(true);
            try {
                // Ensure upload finishes BEFORE submitting post data
                featured_image = await uploadImage(imageFile);
            } catch (error: any) {
                console.error("Image upload failed", error);
                alert(`Image upload failed: ${error.message}`);
                setUploadingImage(false);
                return; // Stop submission
            }
            setUploadingImage(false);
        }

        // --- Slug Uniqueness Check ---
        let finalSlug = slug;
        // Only check if it's a new post OR if the slug changed for an existing post
        if (!initialData || initialData.slug !== slug) {
            const { checkSlugAvailability } = await import('../../api/postsApi');
            let isAvailable = await checkSlugAvailability(finalSlug);
            let counter = 1;

            while (!isAvailable) {
                finalSlug = `${slug}-${counter}`;
                isAvailable = await checkSlugAvailability(finalSlug);
                counter++;
            }

            if (finalSlug !== slug) {
                console.log(`[PostForm] Slug '${slug}' was taken. Auto-resolved to '${finalSlug}'`);
                setSlug(finalSlug); // Update UI
            }
        }

        await onSubmit({
            title,
            slug: finalSlug,
            excerpt,
            content,
            status,
            category_id: categoryId, // Parent handles null conversion logic, but here we pass undefined/number
            featured_image,
        }, selectedTags);
    };

    const toggleTag = (id: number) => {
        if (selectedTags.includes(id)) {
            setSelectedTags(selectedTags.filter(t => t !== id));
        } else {
            setSelectedTags([...selectedTags, id]);
        }
    };

    const { canApproveRejectPost } = usePermissions();
    const showModerationControls = initialData && initialData.status === 'pending' && canApproveRejectPost();

    if (loadingResources) return <div className="p-12 flex justify-center"><Spinner /></div>;

    return (
        <div className="space-y-8">


            {showModerationControls && (
                <div className="mb-8">
                    <ModerationControls
                        post={initialData}
                        onUpdate={(updated: Post) => {
                            setStatus(updated.status);
                            if (updated.status === 'published') {
                                alert('Post approved and published!');
                            } else if (updated.status === 'rejected') {
                                alert('Post rejected.');
                            }
                        }}
                    />
                </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Title</label>
                            <Input
                                id="title"
                                name="title"
                                required
                                value={title}
                                onChange={handleTitleChange}
                                placeholder="Enter post title"
                                className="text-lg py-6 bg-black/40 border-white/10"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Slug</label>
                            <Input
                                id="slug"
                                name="slug"
                                required
                                value={slug}
                                onChange={(e) => setSlug(e.target.value)}
                                className="font-mono text-sm text-gray-400 bg-black/40 border-white/10"
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Excerpt</label>
                            <textarea
                                id="excerpt"
                                name="excerpt"
                                required
                                value={excerpt}
                                onChange={(e) => setExcerpt(e.target.value)}
                                className="w-full h-24 rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary transition-all resize-none"
                                placeholder="Short summary for preview cards..."
                            />
                        </div>

                        <div className="space-y-2">
                            <label className="text-sm font-medium text-gray-300">Content (Markdown)</label>
                            <textarea
                                id="content"
                                name="content"
                                required
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                className="w-full h-[500px] rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white font-mono focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                                placeholder="# Write your story..."
                            />
                        </div>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <div className="bg-accent/20 p-6 rounded-xl border border-white/5 space-y-5">
                            <h3 className="font-semibold text-white">Publishing</h3>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-400">Status</label>
                                <select
                                    id="status"
                                    name="status"
                                    value={status}
                                    onChange={(e) => setStatus(e.target.value as any)}
                                    className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary"
                                >
                                    <option value="draft">Draft</option>
                                    {canPublish ? (
                                        <option value="published">Published</option>
                                    ) : (
                                        <option value="pending">Submit for Review</option>
                                    )}
                                    {/* Show other statuses only if they are already set (e.g. rejected) */}
                                    {status === 'rejected' && <option value="rejected" disabled>Rejected</option>}
                                    {status === 'archived' && <option value="archived">Archived</option>}
                                </select>
                                {status === 'pending' && !canPublish && (
                                    <p className="text-xs text-yellow-400">
                                        Your post will be reviewed by an editor before going live.
                                    </p>
                                )}
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-400">Category</label>
                                <select
                                    id="category"
                                    name="category"
                                    value={categoryId || ''}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        setCategoryId(val ? Number(val) : undefined);
                                    }}
                                    className="w-full rounded-md border border-white/10 bg-black/40 px-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-primary"
                                >
                                    <option value="">Select Category...</option>
                                    {categories.map(c => (
                                        <option key={c.id} value={c.id}>{c.name}</option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-medium text-gray-400">Featured Image</label>

                                {(currentImage || imageFile) && (
                                    <div className="mb-2 relative group rounded-lg overflow-hidden border border-white/10 aspect-video bg-black/50 flex items-center justify-center">
                                        {imageFile ? (
                                            <div className="text-xs text-primary">New file selected</div>
                                        ) : (
                                            <img src={currentImage} alt="Featured" className="w-full h-full object-cover" />
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => { setCurrentImage(''); setImageFile(null); }}
                                            className="absolute top-2 right-2 p-1 bg-red-500 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X className="w-4 h-4" />
                                        </button>
                                    </div>
                                )}

                                <div className="border-2 border-dashed border-white/10 rounded-lg p-4 text-center hover:bg-white/5 transition-colors cursor-pointer relative group">
                                    <input
                                        id="featured-image"
                                        name="featured-image"
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="absolute inset-0 opacity-0 cursor-pointer w-full h-full z-10"
                                    />
                                    <div className="flex flex-col items-center">
                                        <ImageIcon className="h-8 w-8 text-gray-500 mb-2 group-hover:text-primary transition-colors" />
                                        <p className="text-xs text-gray-500 group-hover:text-gray-300">
                                            {imageFile ? imageFile.name : "Upload Image"}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="bg-accent/20 p-6 rounded-xl border border-white/5">
                            <label className="text-sm font-medium text-gray-300 mb-3 block">Tags</label>
                            <div className="flex flex-wrap gap-2">
                                {availableTags.map(tag => (
                                    <button
                                        key={tag.id}
                                        type="button"
                                        onClick={() => toggleTag(tag.id)}
                                        className={`text-xs px-2 py-1 rounded-full border transition-colors ${selectedTags.includes(tag.id)
                                            ? 'bg-primary border-primary text-white'
                                            : 'border-white/20 text-gray-400 hover:border-white/50 hover:bg-white/5'
                                            }`}
                                    >
                                        {tag.name}
                                    </button>
                                ))}
                                {availableTags.length === 0 && <span className="text-xs text-gray-500">No tags found</span>}
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full h-12 text-base shadow-xl shadow-primary/10"
                            disabled={isSubmitting || uploadingImage}
                        >
                            {(isSubmitting || uploadingImage) ? (
                                <Spinner size="sm" className="mr-2" />
                            ) : status === 'pending' ? (
                                <Send className="w-4 h-4 mr-2" />
                            ) : (
                                <Save className="w-4 h-4 mr-2" />
                            )}
                            {loadingResources ? 'Loading...' :
                                status === 'pending' ? 'Submit for Review' :
                                    initialData ? 'Update Post' : 'Save Post'}
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    );
};