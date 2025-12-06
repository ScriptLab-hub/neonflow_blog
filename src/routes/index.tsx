import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { RootLayout } from '../components/layout/RootLayout';
import { ProtectedRoute } from '../components/ProtectedRoute';
import { AdminRoute } from '../components/AdminRoute';

import { HomePage } from '../pages/HomePage';
import { PostsPage } from '../pages/PostsPage';
import { PostDetailPage } from '../pages/PostDetailPage';
import { AboutPage } from '../pages/AboutPage';
import { ContactPage } from '../pages/ContactPage';
import { TermsPage } from '../pages/TermsPage';

// Admin Pages
import { AdminLayout } from '../pages/admin/AdminLayout';
import { LoginPage } from '../pages/admin/LoginPage';
import { SignupPage } from '../pages/admin/SignupPage';
import { DashboardPage } from '../pages/admin/DashboardPage';
import { PostsManagerPage } from '../pages/admin/PostsManagerPage';
import { CreatePostPage } from '../pages/admin/CreatePostPage';
import { EditPostPage } from '../pages/admin/EditPostPage';
import { ModerationQueuePage } from '../pages/admin/ModerationQueuePage';
import { UsersPage } from '../pages/admin/UsersPage';
import { SettingsPage } from '../pages/admin/SettingsPage';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        {/* Public Routes */}
        <Route index element={<HomePage />} />
        <Route path="posts" element={<PostsPage />} />
        <Route path="posts/:id" element={<PostDetailPage />} />
        <Route path="about" element={<AboutPage />} />
        <Route path="contact" element={<ContactPage />} />

        {/* Auth Routes */}
        <Route path="admin/login" element={<LoginPage />} />
        <Route path="admin/signup" element={<SignupPage />} />
        <Route path="terms" element={<TermsPage />} />
      </Route>

      {/* Protected Routes Wrapper - Renders AdminLayout with SideNav */}
      <Route path="/admin" element={
        <ProtectedRoute>
          <AdminLayout />
        </ProtectedRoute>
      }>
        {/* Dashboard accessible by both Admin and Author */}
        <Route index element={<DashboardPage />} />

        {/* Post Management */}
        <Route path="posts" element={<PostsManagerPage />} />
        <Route path="posts/create" element={<CreatePostPage />} />
        <Route path="posts/:id/edit" element={<EditPostPage />} />

        {/* Moderation & Users */}
        <Route path="moderation" element={<ModerationQueuePage />} />
        <Route path="users" element={<UsersPage />} />
        <Route path="settings" element={<SettingsPage />} />
      </Route>

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
};