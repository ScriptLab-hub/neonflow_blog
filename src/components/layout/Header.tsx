import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Button } from '../ui/Button';
import { motion } from 'framer-motion';
import { Menu, X, Shield, User as UserIcon, LogOut } from 'lucide-react';
import { cn } from '../../lib/utils';

export const Header: React.FC = () => {
  const { user, profile, isAuthenticated, logout, loading } = useAuth();
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  const navItems = [
    { name: 'Home', path: '/' },
    { name: 'Posts', path: '/posts' },
    { name: 'About', path: '/about' },
  ];

  const adminItems = [
    { name: 'Dashboard', path: '/admin' },
  ];

  const activeLink = (path: string) => location.pathname === path;

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header className="fixed top-0 left-0 right-0 z-50 transition-all duration-300">
      <div className="absolute inset-0 bg-background/70 backdrop-blur-md border-b border-white/5" />
      <div className="container mx-auto px-4 relative">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2 z-10">
            <motion.div
              initial={{ rotate: -10 }}
              animate={{ rotate: 0 }}
              className="w-8 h-8 bg-gradient-to-tr from-primary to-secondary rounded-lg relative"
            />
            <span className="font-bold text-xl tracking-tight text-white">
              Neon<span className="text-primary">Flow</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-6 z-10">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-primary",
                  activeLink(item.path) ? "text-primary" : "text-gray-300"
                )}
              >
                {item.name}
              </Link>
            ))}
            {isAuthenticated && profile?.role === 'admin' && adminItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                className={cn(
                  "text-sm font-medium transition-colors hover:text-secondary",
                  activeLink(item.path) ? "text-secondary" : "text-gray-300"
                )}
              >
                {item.name}
              </Link>
            ))}
          </nav>

          {/* Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4 z-10">
            {isAuthenticated && profile ? (
              <div className="flex items-center space-x-3">
                <span className="text-sm text-gray-400">Hi, {profile.full_name}</span>
                <div className="w-8 h-8 rounded-full overflow-hidden border border-white/10">
                  <img src={profile.avatar_url} alt={profile.full_name} className="w-full h-full object-cover" />
                </div>
                <Button variant="ghost" size="icon" onClick={handleLogout} title="Logout" disabled={loading}>
                  <LogOut className="w-4 h-4" />
                </Button>
              </div>
            ) : (
              <Link to="/admin/login">
                <Button variant="glass" size="sm">
                  Login
                </Button>
              </Link>
            )}
          </div>

          {/* Mobile Toggle */}
          <div className="md:hidden z-10">
            <Button variant="ghost" size="icon" onClick={() => setIsMenuOpen(!isMenuOpen)}>
              {isMenuOpen ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="md:hidden absolute top-16 left-0 right-0 bg-background border-b border-white/10 p-4 shadow-2xl relative"
        >
          <nav className="flex flex-col space-y-4">
            {navItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMenuOpen(false)}
                className="text-base font-medium text-gray-300 hover:text-white"
              >
                {item.name}
              </Link>
            ))}
            {isAuthenticated && profile?.role === 'admin' && adminItems.map((item) => (
              <Link
                key={item.path}
                to={item.path}
                onClick={() => setIsMenuOpen(false)}
                className="text-base font-medium text-secondary"
              >
                {item.name}
              </Link>
            ))}
            <div className="pt-4 border-t border-white/10">
              {isAuthenticated ? (
                <Button onClick={handleLogout} variant="outline" className="w-full justify-start" disabled={loading}>
                  <LogOut className="mr-2 h-4 w-4" /> Logout
                </Button>
              ) : (
                <Link to="/admin/login" onClick={() => setIsMenuOpen(false)}>
                  <Button variant="default" className="w-full">Login</Button>
                </Link>
              )}
            </div>
          </nav>
        </motion.div>
      )}
    </header>
  );
};