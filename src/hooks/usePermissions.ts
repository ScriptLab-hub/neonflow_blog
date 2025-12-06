import { useAuth } from '../context/AuthContext';
import { Post, UserRole } from '../types';

export const usePermissions = () => {
    const { user, profile } = useAuth();

    const role = profile?.role as UserRole | undefined;

    const isAdmin = role === 'admin';
    const isEditor = role === 'editor';
    const isAuthor = role === 'author';

    // --- Post Permissions ---

    const canCreatePost = () => {
        return isAdmin || isEditor || isAuthor;
    };

    const canPublishPost = () => {
        return isAdmin || isEditor;
    };

    const canEditPost = (post: Post) => {
        if (isAdmin || isEditor) return true;
        if (isAuthor && post.author_id === user?.id) return true;
        return false;
    };

    const canDeletePost = (post: Post) => {
        if (isAdmin) return true;
        // Editors cannot delete posts, only Admins
        return false;
    };

    const canViewModerationQueue = () => {
        return isAdmin || isEditor;
    };

    const canApproveRejectPost = () => {
        return isAdmin || isEditor;
    };

    // --- User Permissions ---

    const canManageUsers = () => {
        return isAdmin;
    };

    return {
        role,
        isAdmin,
        isEditor,
        isAuthor,
        canCreatePost,
        canPublishPost,
        canEditPost,
        canDeletePost,
        canViewModerationQueue,
        canApproveRejectPost,
        canManageUsers,
    };
};
