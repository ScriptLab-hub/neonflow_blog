import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { RootLayout } from '../components/layout/RootLayout';
import { ProtectedRoute } from '../components/ProtectedRoute';

import { HomePage } from '../pages/HomePage';
import { LoginPage } from '../pages/admin/LoginPage';
import { SignupPage } from '../pages/admin/SignupPage';
import { DashboardPage } from '../pages/admin/DashboardPage';

// Placeholder components
const PlaceholderPage = ({ title }: { title: string }) => (
  <div className="container mx-auto px-4 py-20 text-center">
    <h1 className="text-4xl font-bold mb-4">{title}</h1>
    <p className="text-gray-400">This page is under construction.</p>
  </div>
);

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        {/* Public Routes */}
        <Route index element={<HomePage />} />
        <Route path="posts" element={<PlaceholderPage title="All Posts" />} />
        <Route path="posts/:id" element={<PlaceholderPage title="Post Detail" />} />
        <Route path="about" element={<PlaceholderPage title="About Us" />} />
        
        {/* Auth Routes */}
        <Route path="admin/login" element={<LoginPage />} />
        <Route path="admin/signup" element={<SignupPage />} />

        {/* Protected Routes */}
        <Route path="admin" element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        } />
        
        {/* Catch all */}
        <Route path="*" element={<PlaceholderPage title="404 Not Found" />} />
      </Route>
    </Routes>
  );
};