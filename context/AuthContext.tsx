import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { User, UserRole } from '../types';
import * as authApi from '../api/authApi';

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isAdmin: boolean;
  isAuthor: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, name: string, role?: UserRole) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let mounted = true;

    const initializeAuth = async () => {
      try {
        // 1. Get current session from Supabase
        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          // 2. Fetch the rich profile from 'users' table to get the Role
          const profile = await authApi.getUserProfile(session.user.id);
          
          if (mounted) {
            if (profile) {
              setUser(profile);
            } else {
              // Valid auth session but no DB profile? This shouldn't happen.
              await supabase.auth.signOut();
              setUser(null);
            }
          }
        }
      } catch (error) {
        console.error("Auth initialization error:", error);
      } finally {
        if (mounted) setIsLoading(false);
      }
    };

    initializeAuth();

    // 3. Listen for Supabase Auth Events
    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      if (event === 'SIGNED_IN' && session?.user) {
        // Only fetch if we don't have the user or if it's a different user
        if (!user || user.id !== session.user.id) {
            setIsLoading(true);
            const profile = await authApi.getUserProfile(session.user.id);
            if (mounted) {
              setUser(profile);
              setIsLoading(false);
            }
        }
      } else if (event === 'SIGNED_OUT') {
        if (mounted) {
          setUser(null);
          setIsLoading(false);
        }
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    // API call triggers onAuthStateChange, which updates state
    await authApi.login(email, password);
  };

  const signup = async (email: string, password: string, name: string, role: UserRole = 'author') => {
    await authApi.signup(email, password, name, role);
  };

  const logout = async () => {
    await authApi.logout();
  };

  // RBAC Helpers
  const isAdmin = user?.role === 'admin';
  const isAuthor = user?.role === 'author' || isAdmin;

  return (
    <AuthContext.Provider value={{ 
      user, 
      isAuthenticated: !!user, 
      isLoading, 
      isAdmin, 
      isAuthor, 
      login, 
      signup, 
      logout 
    }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};