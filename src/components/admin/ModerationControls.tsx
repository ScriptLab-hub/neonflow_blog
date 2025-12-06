import React, { useState } from 'react';
import { Post } from '../../types';
import { updatePost } from '../../api/postsApi';
import { Button } from '../ui/Button';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';
import { Spinner } from '../ui/Spinner';

interface ModerationControlsProps {
    post: Post;
    onUpdate: (updatedPost: Post) => void;
}

export const ModerationControls: React.FC<ModerationControlsProps> = ({ post, onUpdate }) => {
    const [loading, setLoading] = useState(false);
    const [showRejectInput, setShowRejectInput] = useState(false);
    const [rejectionReason, setRejectionReason] = useState('');

    const handleApprove = async () => {
        if (!confirm('Are you sure you want to approve and publish this post?')) return;

        setLoading(true);
        try {
            const updated = await updatePost(post.id, {
                status: 'published',
                published_at: new Date().toISOString(),
                rejection_reason: null // Clear any previous rejection reason
            });
            onUpdate(updated);
        } catch (error) {
            console.error('Failed to approve post:', error);
            alert('Failed to approve post');
        } finally {
            setLoading(false);
        }
    };

    const handleReject = async () => {
        if (!rejectionReason.trim()) {
            alert('Please provide a reason for rejection.');
            return;
        }

        setLoading(true);
        try {
            const updated = await updatePost(post.id, {
                status: 'rejected',
                rejection_reason: rejectionReason
            });
            onUpdate(updated);
            setShowRejectInput(false);
        } catch (error) {
            console.error('Failed to reject post:', error);
            alert('Failed to reject post');
        } finally {
            setLoading(false);
        }
    };

    if (post.status === 'published') return null;

    return (
        <div className="bg-accent/20 border border-yellow-500/30 p-4 rounded-lg mb-6">
            <h3 className="text-yellow-400 font-semibold flex items-center mb-3">
                <AlertTriangle className="w-5 h-5 mr-2" />
                Moderation Actions
            </h3>

            <div className="flex flex-wrap gap-3">
                {!showRejectInput ? (
                    <>
                        <Button
                            onClick={handleApprove}
                            disabled={loading}
                            className="bg-green-600 hover:bg-green-700 text-white"
                        >
                            {loading ? <Spinner size="sm" className="mr-2" /> : <CheckCircle className="w-4 h-4 mr-2" />}
                            Approve & Publish
                        </Button>

                        <Button
                            onClick={() => setShowRejectInput(true)}
                            disabled={loading}
                            variant="destructive"
                        >
                            <XCircle className="w-4 h-4 mr-2" />
                            Reject
                        </Button>
                    </>
                ) : (
                    <div className="w-full space-y-3">
                        <textarea
                            value={rejectionReason}
                            onChange={(e) => setRejectionReason(e.target.value)}
                            placeholder="Reason for rejection (will be visible to author)..."
                            className="w-full p-2 rounded bg-black/40 border border-white/10 text-sm text-white focus:ring-2 focus:ring-red-500"
                            rows={3}
                        />
                        <div className="flex gap-2">
                            <Button
                                onClick={handleReject}
                                disabled={loading}
                                variant="destructive"
                                size="sm"
                            >
                                {loading ? <Spinner size="sm" className="mr-2" /> : null}
                                Confirm Rejection
                            </Button>
                            <Button
                                onClick={() => setShowRejectInput(false)}
                                variant="ghost"
                                size="sm"
                            >
                                Cancel
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};
