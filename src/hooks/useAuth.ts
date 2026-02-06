import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import type { User, Session } from '@supabase/supabase-js';

export interface Profile {
  id: string;
  user_id: string;
  name: string | null;
  email: string | null;
  avatar_url: string | null;
}

// Admin dev account constants
const ADMIN_USERNAME = 'admin';
const ADMIN_PASSWORD = '1234';

export function useAuth() {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [isAdminSession, setIsAdminSession] = useState(false);

  // Fetch profile for a user
  const fetchProfile = useCallback(async (userId: string) => {
    const { data, error } = await supabase
      .from('profiles')
      .select('*')
      .eq('user_id', userId)
      .maybeSingle();

    if (data) {
      setProfile(data as Profile);
    } else if (!error || error.code === 'PGRST116') {
      const { data: userData } = await supabase.auth.getUser();
      const newProfile = {
        user_id: userId,
        name: userData?.user?.user_metadata?.full_name || userData?.user?.email?.split('@')[0] || 'User',
        email: userData?.user?.email || null,
        avatar_url: userData?.user?.user_metadata?.avatar_url || null,
      };
      const { data: created } = await supabase
        .from('profiles')
        .insert(newProfile)
        .select()
        .single();
      if (created) setProfile(created as Profile);
    }
  }, []);

  useEffect(() => {
    // Check for persisted admin session
    const adminSession = localStorage.getItem('studyfront_admin_session');
    if (adminSession === 'true') {
      setIsAdminSession(true);
      setUser({ id: 'admin-dev', email: 'admin@studyfront.dev' } as any);
      setProfile({
        id: 'admin-dev',
        user_id: 'admin-dev',
        name: 'Admin (Dev)',
        email: 'admin@studyfront.dev',
        avatar_url: null,
      });
      setLoading(false);
      return;
    }

    // Set up auth state listener FIRST
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, newSession) => {
        setSession(newSession);
        setUser(newSession?.user ?? null);
        
        if (newSession?.user) {
          setTimeout(() => fetchProfile(newSession.user.id), 0);
        } else {
          setProfile(null);
        }
        setLoading(false);
      }
    );

    // THEN check existing session
    supabase.auth.getSession().then(({ data: { session: existingSession } }) => {
      setSession(existingSession);
      setUser(existingSession?.user ?? null);
      if (existingSession?.user) {
        fetchProfile(existingSession.user.id);
      }
      setLoading(false);
    });

    return () => subscription.unsubscribe();
  }, [fetchProfile]);

  const signUp = useCallback(async (email: string, password: string, name?: string) => {
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: window.location.origin,
        data: { full_name: name },
      },
    });
    return { data, error };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    return { data, error };
  }, []);

  // Admin dev login — bypasses real auth
  const adminSignIn = useCallback(async (username: string, password: string): Promise<{ error: any }> => {
    if (username === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
      localStorage.setItem('studyfront_admin_session', 'true');
      setIsAdminSession(true);
      setUser({ id: 'admin-dev', email: 'admin@studyfront.dev' } as any);
      setProfile({
        id: 'admin-dev',
        user_id: 'admin-dev',
        name: 'Admin (Dev)',
        email: 'admin@studyfront.dev',
        avatar_url: null,
      });
      return { error: null };
    }
    return { error: { message: 'Invalid admin credentials' } };
  }, []);

  const signOut = useCallback(async () => {
    if (isAdminSession) {
      localStorage.removeItem('studyfront_admin_session');
      setIsAdminSession(false);
    } else {
      await supabase.auth.signOut();
    }
    setUser(null);
    setSession(null);
    setProfile(null);
  }, [isAdminSession]);

  return {
    user,
    session,
    profile,
    loading,
    signUp,
    signIn,
    adminSignIn,
    signOut,
    isAuthenticated: !!session || isAdminSession,
  };
}
