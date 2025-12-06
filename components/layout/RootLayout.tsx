import React from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';

export const RootLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-white selection:bg-primary selection:text-white overflow-x-hidden">
      <Header />
      <main className="pt-16">
        <Outlet />
      </main>
      <footer className="border-t border-white/10 py-8 mt-20">
        <div className="container mx-auto px-4 text-center text-gray-500 text-sm">
          &copy; {new Date().getFullYear()} NeonFlow. Built with React & Tailwind.
        </div>
      </footer>
    </div>
  );
};