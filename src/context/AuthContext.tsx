// src/context/AuthContext.tsx
import React, { createContext, useContext, useEffect, useState, useRef } from "react";
import { supabase } from "../lib/supabaseClient"; // adjust path
import type { Session, User } from "@supabase/supabase-js";
import { signup as signupApi, logout, login as loginApi, getUserProfile } from "../api/authApi";

type AuthState = {
  session: Session | null;
  user: User | null;
  profile: any | null; // shape of public.users row
  isAdmin: boolean;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  signup: (email: string, password: string, fullName: string, termsData?: { accepted_terms: boolean; accepted_terms_at: string; accepted_version: string; }) => Promise<void>;
  signOut: () => Promise<void>;
  logout: () => Promise<void>; // Alias for signOut
};

export const AuthContext = createContext<AuthState | undefined>(undefined);

const PROFILE_CACHE_KEY = 'neonflow_user_profile';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any | null>(() => {
    // Optimistic init from cache
    const cached = localStorage.getItem(PROFILE_CACHE_KEY);
    return cached ? JSON.parse(cached) : null;
  });
  const [isAdmin, setIsAdmin] = useState(() => {
    const cached = localStorage.getItem(PROFILE_CACHE_KEY);
    return cached ? JSON.parse(cached).role === 'admin' : false;
  });
  const [loading, setLoading] = useState(true);

  // Ref to track if we are currently performing an explicit login action
  const isLoggingIn = useRef(false);

  useEffect(() => {
    const init = async () => {
      try {
        // Fast session check
        const { data } = await supabase.auth.getSession();
        const s = data.session ?? null;

        setSession(s);
        setUser(s?.user ?? null);

        if (s?.user) {
          // If we have a cached profile and it matches the current user, use it first
          // This makes the UI instant
          const cachedProfile = localStorage.getItem(PROFILE_CACHE_KEY);
          let currentProfile = cachedProfile ? JSON.parse(cachedProfile) : null;

          if (currentProfile && currentProfile.id === s.user.id) {
            setProfile(currentProfile);
            setIsAdmin(currentProfile.role === 'admin');
            setLoading(false); // Unblock UI immediately
          }

          // Fetch fresh profile in background
          getUserProfile(s.user.id).then(p => {
            if (p) {
              // Only update state if it changed to avoid re-renders
              if (JSON.stringify(p) !== JSON.stringify(currentProfile)) {
                setProfile(p);
                setIsAdmin(p.role === "admin");
                localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(p));
              }
            } else {
              // Profile missing or error
              if (!currentProfile) {
                setProfile(null);
                setIsAdmin(false);
              }
            }
            // Ensure loading is false if we were waiting
            setLoading(false);
          });
        } else {
          // No session
          setProfile(null);
          setIsAdmin(false);
          localStorage.removeItem(PROFILE_CACHE_KEY);
          setLoading(false);
        }
      } catch (error) {
        console.error("Auth init error:", error);
        setLoading(false);
      }
    };
    init();

    const { data: listener } = supabase.auth.onAuthStateChange(async (event, newSession) => {
      if (isLoggingIn.current) return;

      if (event === 'SIGNED_OUT') {
        setSession(null);
        setUser(null);
        setProfile(null);
        setIsAdmin(false);
        localStorage.removeItem(PROFILE_CACHE_KEY);
        setLoading(false);
        return;
      }

      // For other events, update session but don't block UI for profile unless necessary
      setSession(newSession ?? null);
      setUser(newSession?.user ?? null);

      if (newSession?.user) {
        // Background refresh
        getUserProfile(newSession.user.id).then(p => {
          if (p) {
            setProfile(p);
            setIsAdmin(p.role === "admin");
            localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(p));
          }
        });
      }
    });

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  const login = async (email: string, password: string) => {
    isLoggingIn.current = true;
    setLoading(true);
    try {
      const profile = await loginApi(email, password);

      const { data } = await supabase.auth.getSession();
      const s = data.session ?? null;
      setSession(s);
      setUser(s?.user ?? null);

      setProfile(profile);
      setIsAdmin(profile?.role === "admin");
      localStorage.setItem(PROFILE_CACHE_KEY, JSON.stringify(profile));
    } finally {
      setLoading(false);
      setTimeout(() => { isLoggingIn.current = false; }, 100);
    }
  };

  const signup = async (email: string, password: string, fullName: string, termsData?: { accepted_terms: boolean; accepted_terms_at: string; accepted_version: string; }) => {
    setLoading(true);
    try {
      await signupApi(email, password, fullName, termsData);
    } finally {
      setLoading(false);
    }
  };

  const signOut = async () => {
    try {
      await logout();
      localStorage.removeItem(PROFILE_CACHE_KEY);
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  return (
    <AuthContext.Provider value={{ session, user, profile, isAdmin, isAuthenticated: !!user, loading, login, signup, signOut, logout: signOut }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
